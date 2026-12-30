import fs from 'node:fs/promises';
import path from 'node:path';

const SCHEDULE_PATH = path.resolve('public/schedule.json');
const API_KEY = process.env.GEMINI_API_KEY;

if (!API_KEY) {
  console.log('GEMINI_API_KEY secret is not set. Skipping cloud schedule check.');
  process.exit(0);
}

const currentRaw = await fs.readFile(SCHEDULE_PATH, 'utf8');
const current = JSON.parse(currentRaw);

const todayKST = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Seoul',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
}).format(new Date());

const prompt = `
오늘은 ${todayKST} (한국 시간 KST)입니다.
아래 5개 게임의 최신 공식 일정을 Google Search로 확인해 JSON으로 갱신해 주세요.

대상 게임 (id, 이름, 색상, 순서 절대 변경 금지):
1. g_genshin: 원신
2. g_hsr: 붕괴: 스타레일 (붕스)
3. g_zzz: 젠레스 존 제로 (젠존제)
4. g_wuwa: 명조: 워더링 웨이브 (명조)
5. g_silver: 실버팰리스 (실팰)

포함할 카테고리 (딱 3개만 허용):
- "update": 몇 버전 업데이트 날짜
- "banner": 누구를 픽업하는지 캐릭터명을 포함한 전/후반 픽업 일정 (characters 배열 필수)
- "stream": 몇 버전 공식 방송 날짜

규칙:
1. 기존에 진행 중이거나 가까운 과거(최근 30일 이내) + 앞으로 예정된 공식 확정/예상 일정만 유지하세요.
2. 공식 확정되지 않은 차기 주기 예상 날짜는 isEstimated: true 로 표시하고 title 끝에 " (예상)"을 붙이세요. 확정 발표가 났으면 isEstimated: false 로 바꾸고 정확한 날짜/시간/캐릭터명으로 갱신하세요.
3. 기존 공식 이벤트 ID 규칙(gi_*, hsr_*, zzz_*, ww_*, sp_*)을 가급적 유지하세요.
4. 날짜는 반드시 YYYY-MM-DD 형식이어야 합니다.
5. 아래 기존 JSON의 events 배열만 최신화해서 순수 JSON 객체 { "events": [...] } 만 응답하세요. 마크다운 코드블록이나 설명을 붙이지 마세요.

현재 events:
${JSON.stringify(current.events, null, 2)}
`;

const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(API_KEY)}`;

const res = await fetch(url, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    tools: [{ google_search: {} }],
    generationConfig: {
      temperature: 0.1,
      responseMimeType: 'application/json',
    },
  }),
});

if (!res.ok) {
  const errText = await res.text();
  console.error(`Gemini API error (${res.status}):`, errText);
  process.exit(1);
}

const data = await res.json();
const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('').trim();
if (!text) {
  console.error('Empty response from Gemini API');
  process.exit(1);
}

const cleaned = text.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
const parsed = JSON.parse(cleaned);
if (!parsed || !Array.isArray(parsed.events) || parsed.events.length === 0) {
  console.error('Invalid events payload from Gemini API');
  process.exit(1);
}

const validGameIds = new Set(current.games.map((g) => g.id));
const validCats = new Set(['update', 'banner', 'stream']);
const isoRe = /^\d{4}-\d{2}-\d{2}$/;

const validatedEvents = parsed.events.filter(
  (ev) =>
    ev &&
    typeof ev.id === 'string' &&
    validGameIds.has(ev.gameId) &&
    validCats.has(ev.category) &&
    typeof ev.title === 'string' &&
    isoRe.test(ev.startDate) &&
    isoRe.test(ev.endDate) &&
    ev.startDate <= ev.endDate
);

if (validatedEvents.length < 5) {
  console.error('Too few valid events returned; aborting write to protect schedule.json');
  process.exit(1);
}

const prevEventsJson = JSON.stringify(current.events);
const nextEventsJson = JSON.stringify(validatedEvents);

if (prevEventsJson === nextEventsJson) {
  console.log('Schedule unchanged.');
  process.exit(0);
}

const nextSchedule = {
  version: current.version || 5,
  updatedAt: new Date().toISOString(),
  games: current.games,
  events: validatedEvents,
};

await fs.writeFile(SCHEDULE_PATH, JSON.stringify(nextSchedule, null, 2) + '\n', 'utf8');
console.log(`Updated public/schedule.json with ${validatedEvents.length} events.`);
