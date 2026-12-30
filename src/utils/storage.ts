import type { AppData, Game, GameEvent } from '../types';
import { addDaysISO } from './date';

export const STORAGE_KEY = 'playcal_game_schedule_v5';
export const PREFS_KEY = 'playcal_prefs_v1';
export const CURRENT_VERSION = 5;

export interface UserPrefs {
  weekStartsOn: 0 | 1;
  showEndedInMonth: boolean;
}

export const DEFAULT_PREFS: UserPrefs = {
  weekStartsOn: 0,
  showEndedInMonth: true,
};

/**
 * Verified real-world schedules as of 2026-12-29 for:
 * 원신 · 붕괴: 스타레일(붕스) · 젠레스 존 제로(젠존제) · 명조: 워더링 웨이브(명조) · 실버팰리스
 * Categories strictly limited to: 버전 업데이트(update) · 픽업 일정(banner) · 공식 방송(stream)
 */
export function createSampleData(): AppData {
  const now = new Date().toISOString();

  const games: Game[] = [
    {
      id: 'g_genshin',
      name: '원신',
      shortName: '원신',
      color: '#ef4444', // 빨 (Red)
      emoji: '🌌',
      visible: true,
      platform: 'PC / 모바일 / PS5',
    },
    {
      id: 'g_hsr',
      name: '붕괴: 스타레일',
      shortName: '붕스',
      color: '#f97316', // 주 (Orange)
      emoji: '🚀',
      visible: true,
      platform: 'PC / 모바일 / PS5',
    },
    {
      id: 'g_zzz',
      name: '젠레스 존 제로',
      shortName: '젠존제',
      color: '#22c55e', // 초 (Green)
      emoji: '📺',
      visible: true,
      platform: 'PC / 모바일 / PS5',
    },
    {
      id: 'g_wuwa',
      name: '명조: 워더링 웨이브',
      shortName: '명조',
      color: '#3b82f6', // 파 (Blue)
      emoji: '⚔️',
      visible: true,
      platform: 'PC / 모바일',
    },
    {
      id: 'g_silver',
      name: '실버팰리스',
      shortName: '실팰',
      color: '#a855f7', // 보 (Purple)
      emoji: '🏰',
      visible: true,
      platform: 'PC / 모바일 / PS5',
    },
  ];

  const ev = (
    id: string,
    gameId: string,
    category: GameEvent['category'],
    version: string,
    title: string,
    startDate: string,
    endDate: string,
    extra: Partial<GameEvent> = {}
  ): GameEvent => ({
    id,
    gameId,
    category,
    version,
    title,
    startDate,
    endDate,
    createdAt: now,
    updatedAt: now,
    ...extra,
  });

  const events: GameEvent[] = [
    // ================= 원신 =================
    ev('gi_u_73', 'g_genshin', 'update', 'v7.3', 'v7.3 업데이트 「그녀가 사랑한 세상」', '2026-12-16', '2026-12-16', {
      starred: true,
      memo: '버전 7.3 정식 오픈',
    }),
    ev('gi_b_73p1', 'g_genshin', 'banner', 'v7.3', 'v7.3 전반 · 아나스타샤 / 다니카', '2026-12-16', '2027-01-05', {
      characters: ['아나스타샤', '다니카'],
      starred: true,
      memo: '5★ 아나스타샤(얼음·활) · 다니카(번개·양손검) / 무기: 은빛 백야, 봄의 파도',
    }),
    ev('gi_b_73p2', 'g_genshin', 'banner', 'v7.3', 'v7.3 후반 · 니콜 / 바르카', '2027-01-05', '2027-01-26', {
      characters: ['니콜', '바르카'],
      memo: '5★ 니콜(복각) · 바르카(복각)',
    }),
    ev('gi_s_74', 'g_genshin', 'stream', 'v7.4', 'v7.4 공식 방송 (예상)', '2027-01-15', '2027-01-15', {
      isEstimated: true,
      starred: true,
      startTime: '21:00',
      memo: '업데이트 약 2주 전 금요일 주기 예상 (공식 공지 확인 필요)',
    }),
    ev('gi_u_74', 'g_genshin', 'update', 'v7.4', 'v7.4 업데이트 (예상)', '2027-01-27', '2027-01-27', {
      isEstimated: true,
      memo: '6주 주기 기준 예상일 (해등절 시즌)',
    }),

    // ================= 붕괴: 스타레일 (붕스) =================
    ev('hsr_u_48', 'g_hsr', 'update', 'v4.8', 'v4.8 업데이트 「필름에서 온 여행객」', '2026-12-23', '2026-12-23', {
      starred: true,
      memo: '젠레스 존 제로 콜라보 버전 업데이트',
    }),
    ev('hsr_b_48p1', 'g_hsr', 'banner', 'v4.8', 'v4.8 전반 · 엘렌 / 아스트라 야오 / 로빈', '2026-12-23', '2027-01-13', {
      characters: ['엘렌', '아스트라 야오', '로빈'],
      starred: true,
      memo: '5★ 엘렌(얼음·파멸) · 아스트라 야오(양자·화합, 배포 포함) · 로빈(복각)',
    }),
    ev('hsr_b_48p2', 'g_hsr', 'banner', 'v4.8', 'v4.8 후반 · 엘렌 / 아스트라 야오 / 어벤츄린', '2027-01-13', '2027-02-01', {
      characters: ['엘렌', '아스트라 야오', '어벤츄린'],
      memo: '엘렌·아스트라 야오 계속 진행 + 5★ 어벤츄린(복각)',
    }),
    ev('hsr_s_50', 'g_hsr', 'stream', 'v5.0', 'v5.0 공식 방송 (예상)', '2027-01-22', '2027-01-22', {
      isEstimated: true,
      starred: true,
      memo: '6주 주기 기준 1월 중순~말 금요일 예상 (공식 공지 확인 필요)',
    }),
    ev('hsr_u_50', 'g_hsr', 'update', 'v5.0', 'v5.0 업데이트 (예상)', '2027-02-03', '2027-02-03', {
      isEstimated: true,
      memo: '4.8 종료(2/1~2/2) 직후 예상 업데이트일',
    }),

    // ================= 젠레스 존 제로 (젠존제) =================
    ev('zzz_u_34', 'g_zzz', 'update', 'v3.4', 'v3.4 업데이트 「하루의 종말」', '2026-12-02', '2026-12-02', {
      memo: '버전 3.4 정식 오픈',
    }),
    ev('zzz_b_34p1', 'g_zzz', 'banner', 'v3.4', 'v3.4 전반 · 선브링어 / 로빈', '2026-12-02', '2027-01-12', {
      characters: ['선브링어', '로빈'],
      memo: 'S급 선브링어(신규) · 로빈(무료 배포 이벤트 포함)',
    }),
    ev('zzz_s_35', 'g_zzz', 'stream', 'v3.5', 'v3.5 공식 방송 「우리들의 시대에」', '2026-12-30', '2026-12-30', {
      starred: true,
      startTime: '20:30',
      memo: '공식 유튜브(@ZZZ_KO) 확정 · 세실리아/휴기 허먼드 등 픽업 및 리딤코드 공개',
    }),
    ev('zzz_b_34p2', 'g_zzz', 'banner', 'v3.4', 'v3.4 후반 · 카프카 / 앨리스', '2027-01-01', '2027-01-21', {
      characters: ['카프카', '앨리스'],
      starred: true,
      memo: 'S급 카프카(콜라보·연장 기간) · 앨리스(복각)',
    }),
    ev('zzz_u_35', 'g_zzz', 'update', 'v3.5', 'v3.5 업데이트 「우리들의 시대에」', '2027-01-13', '2027-01-13', {
      starred: true,
      memo: '신규 예고 에이전트: 세실리아(바람·지원), 휴기 허먼드(얼음·명파)',
    }),

    // ================= 명조: 워더링 웨이브 (명조) =================
    ev('ww_u_40', 'g_wuwa', 'update', 'v4.0', 'v4.0 업데이트', '2026-12-22', '2026-12-22', {
      starred: true,
      memo: '대형 4.0 버전 업데이트',
    }),
    ev('ww_b_40p1', 'g_wuwa', 'banner', 'v4.0', 'v4.0 전반 · 안나 / 에이메스 / 모니에', '2026-12-22', '2027-01-14', {
      characters: ['안나', '에이메스', '모니에'],
      starred: true,
      endTime: '10:59',
      memo: '5★ 안나(용융·증폭기 신규) · 에이메스 / 모니에(복각)',
    }),
    ev('ww_b_40cp', 'g_wuwa', 'banner', 'v4.0', 'v4.0 콜라보 · 루시 / 레베카', '2026-12-22', '2027-02-01', {
      characters: ['루시', '레베카'],
      memo: '사이버펑크: 엣지러너 콜라보 복각 (버전 전체 기간)',
    }),
    ev('ww_b_40p2', 'g_wuwa', 'banner', 'v4.0', 'v4.0 후반 · 루시엘 / 청초 / 데니아', '2027-01-14', '2027-02-01', {
      characters: ['루시엘', '청초', '데니아'],
      startTime: '11:00',
      endTime: '12:59',
      memo: '5★ 루시엘(회절·권총 신규) · 청초 / 데니아(복각)',
    }),
    ev('ww_s_41', 'g_wuwa', 'stream', 'v4.1', 'v4.1 공식 방송 (예상)', '2027-01-22', '2027-01-22', {
      isEstimated: true,
      starred: true,
      memo: '업데이트 약 2주 전 금요일 주기 예상 (공식 공지 확인 필요)',
    }),
    ev('ww_u_41', 'g_wuwa', 'update', 'v4.1', 'v4.1 업데이트 (예상)', '2027-02-02', '2027-02-02', {
      isEstimated: true,
      memo: '예상 공명자: Amethyst / Cairn',
    }),

    // ================= 실버팰리스 =================
    ev('sp_s_10', 'g_silver', 'stream', 'v1.0', 'v1.0 출시 프리뷰 공식 방송', '2026-12-05', '2026-12-05', {
      memo: '공식 유튜브 글로벌 프리뷰 특별 방송',
    }),
    ev('sp_u_10', 'g_silver', 'update', 'v1.0', 'v1.0 정식 출시 업데이트', '2026-12-14', '2026-12-14', {
      starred: true,
      startTime: '12:00',
      memo: '글로벌 정식 오픈 · Burned to Cinders',
    }),
    ev('sp_b_10p1', 'g_silver', 'banner', 'v1.0', 'v1.0 전반 · 신데렐라', '2026-12-14', '2027-01-04', {
      characters: ['신데렐라'],
      starred: true,
      startTime: '12:00',
      endTime: '11:59',
      memo: '5★ 한정 신데렐라(이그니스) · 기간 한정 공연 「개미의 복수」',
    }),
    ev('sp_b_10p2', 'g_silver', 'banner', 'v1.0', 'v1.0 후반 · 붉은 장미', '2027-01-04', '2027-01-25', {
      characters: ['붉은 장미'],
      starred: true,
      memo: '5★ 한정 붉은 장미(이그니스 서포터) · 「핏빛 성상에 피어난 장미」',
    }),
    ev('sp_u_11', 'g_silver', 'update', 'v1.1', 'v1.1 업데이트', '2027-01-25', '2027-01-25', {
      starred: true,
      memo: 'Of Bygone Dreams and First Snow',
    }),
    ev('sp_b_11p1', 'g_silver', 'banner', 'v1.1', 'v1.1 전반 · 번젠', '2027-01-25', '2027-02-15', {
      characters: ['번젠'],
      isEstimated: true,
      memo: '5★ 신규 번젠 · 「황혼의 샛별」 (시작일 확정, 종료일은 3주 주기 추정)',
    }),
  ];

  return {
    version: CURRENT_VERSION,
    feedUpdatedAt: '2026-12-30T00:00:00+09:00',
    games,
    events,
  };
}

export interface OfficialFeed {
  version?: number;
  updatedAt: string;
  games: Game[];
  events: Omit<GameEvent, 'createdAt' | 'updatedAt'>[];
}

const OFFICIAL_ID_PREFIXES = ['gi_', 'hsr_', 'zzz_', 'ww_', 'sp_'];

export function isOfficialEventId(id: string): boolean {
  return OFFICIAL_ID_PREFIXES.some((p) => id.startsWith(p));
}

export async function fetchOfficialFeed(): Promise<OfficialFeed | null> {
  try {
    const res = await fetch(`./schedule.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return null;
    const json = (await res.json()) as Partial<OfficialFeed>;
    if (!json || !Array.isArray(json.games) || !Array.isArray(json.events) || typeof json.updatedAt !== 'string') {
      return null;
    }
    return json as OfficialFeed;
  } catch {
    return null;
  }
}

export function mergeOfficialFeed(current: AppData, feed: OfficialFeed): { next: AppData; changed: boolean } {
  if (current.feedUpdatedAt && current.feedUpdatedAt >= feed.updatedAt) {
    return { next: current, changed: false };
  }

  const now = new Date().toISOString();
  const prevGameMap = new Map(current.games.map((g) => [g.id, g]));
  const feedGameIds = new Set(feed.games.map((g) => g.id));

  // Keep official games in feed order (preserving user's visible toggle), then append any user-added games
  const mergedGames: Game[] = [
    ...feed.games.map((g) => ({
      ...g,
      visible: prevGameMap.get(g.id)?.visible ?? g.visible,
    })),
    ...current.games.filter((g) => !feedGameIds.has(g.id)),
  ];

  // Keep user-created custom events (not starting with official prefixes)
  const customEvents = current.events.filter((e) => !isOfficialEventId(e.id));
  const prevEventMap = new Map(current.events.map((e) => [e.id, e]));

  const officialEvents: GameEvent[] = feed.events.map((e) => {
    const prev = prevEventMap.get(e.id);
    return {
      ...e,
      starred: prev ? prev.starred : e.starred,
      createdAt: prev?.createdAt ?? now,
      updatedAt: now,
    };
  });

  return {
    next: {
      version: CURRENT_VERSION,
      feedUpdatedAt: feed.updatedAt,
      games: mergedGames,
      events: [...officialEvents, ...customEvents],
    },
    changed: true,
  };
}

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const sample = createSampleData();
      saveData(sample);
      return sample;
    }
    const parsed = JSON.parse(raw) as Partial<AppData>;
    if (
      parsed.version !== CURRENT_VERSION ||
      !Array.isArray(parsed.games) ||
      !Array.isArray(parsed.events)
    ) {
      const sample = createSampleData();
      saveData(sample);
      return sample;
    }
    const allowedCats = new Set(['update', 'banner', 'stream']);
    const cleanEvents = parsed.events.map((e) => ({
      ...e,
      category: allowedCats.has(e.category) ? e.category : 'update',
    })) as GameEvent[];
    return {
      version: CURRENT_VERSION,
      games: parsed.games,
      events: cleanEvents,
    };
  } catch {
    const sample = createSampleData();
    saveData(sample);
    return sample;
  }
}

export function saveData(data: AppData): void {
  try {
    // Guard against HMR writing stale pre-migration state into a new versioned key
    if (data.version !== CURRENT_VERSION) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...data, version: CURRENT_VERSION }));
  } catch (e) {
    console.error('Failed to save PlayCal data:', e);
  }
}

export function loadPrefs(): UserPrefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<UserPrefs>;
    return {
      weekStartsOn: parsed.weekStartsOn === 1 ? 1 : 0,
      showEndedInMonth: parsed.showEndedInMonth !== false,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function savePrefs(prefs: UserPrefs): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch (e) {
    console.error('Failed to save prefs:', e);
  }
}

export function exportJSON(data: AppData): string {
  return JSON.stringify(
    {
      app: 'PlayCal',
      exportedAt: new Date().toISOString(),
      version: CURRENT_VERSION,
      games: data.games,
      events: data.events,
    },
    null,
    2
  );
}

export function parseImportJSON(raw: string): { data?: AppData; error?: string } {
  try {
    const obj = JSON.parse(raw);
    if (!obj || typeof obj !== 'object') {
      return { error: '유효한 JSON 형식이 아닙니다.' };
    }
    if (!Array.isArray(obj.games) || !Array.isArray(obj.events)) {
      return { error: 'games 또는 events 배열이 누락되었습니다.' };
    }
    const validGames: Game[] = obj.games
      .filter((g: unknown): g is Game => {
        if (!g || typeof g !== 'object') return false;
        const rec = g as Record<string, unknown>;
        return typeof rec.id === 'string' && typeof rec.name === 'string' && typeof rec.color === 'string';
      })
      .map((g: Game) => ({
        id: g.id,
        name: g.name.slice(0, 40),
        shortName: (g.shortName || g.name).slice(0, 14),
        color: g.color,
        emoji: g.emoji || '🎮',
        visible: g.visible !== false,
        platform: g.platform,
      }));

    const gameIdSet = new Set(validGames.map((g) => g.id));
    const isoRe = /^\d{4}-\d{2}-\d{2}$/;
    const allowedCats = new Set(['update', 'banner', 'stream']);

    const validEvents: GameEvent[] = obj.events
      .filter((e: unknown): e is GameEvent => {
        if (!e || typeof e !== 'object') return false;
        const rec = e as Record<string, unknown>;
        return (
          typeof rec.id === 'string' &&
          typeof rec.gameId === 'string' &&
          gameIdSet.has(rec.gameId) &&
          typeof rec.title === 'string' &&
          typeof rec.startDate === 'string' &&
          isoRe.test(rec.startDate) &&
          typeof rec.endDate === 'string' &&
          isoRe.test(rec.endDate)
        );
      })
      .map((e: GameEvent) => ({
        id: e.id,
        gameId: e.gameId,
        title: e.title.slice(0, 100),
        category: allowedCats.has(e.category) ? e.category : 'update',
        version: typeof e.version === 'string' ? e.version : undefined,
        characters: Array.isArray(e.characters)
          ? e.characters.filter((c): c is string => typeof c === 'string')
          : undefined,
        isEstimated: Boolean(e.isEstimated),
        startDate: e.startDate <= e.endDate ? e.startDate : e.endDate,
        endDate: e.startDate <= e.endDate ? e.endDate : e.startDate,
        startTime: e.startTime,
        endTime: e.endTime,
        memo: e.memo,
        url: e.url,
        starred: Boolean(e.starred),
        createdAt: e.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }));

    return {
      data: {
        version: CURRENT_VERSION,
        games: validGames,
        events: validEvents,
      },
    };
  } catch {
    return { error: 'JSON 파일을 읽는 중 오류가 발생했습니다.' };
  }
}

function escapeICS(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
}

function toICSDate(iso: string): string {
  return iso.replace(/-/g, '');
}

export function exportICS(data: AppData): string {
  const gameMap = new Map(data.games.map((g) => [g.id, g]));
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//PlayCal//Game Schedule Calendar//KO',
    'CALSCALE:GREGORIAN',
    'X-WR-CALNAME:PlayCal 게임 일정',
  ];

  const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  for (const ev of data.events) {
    const game = gameMap.get(ev.gameId);
    const summary = game ? `[${game.shortName || game.name}] ${ev.title}` : ev.title;
    const dtEndExclusive = addDaysISO(ev.endDate, 1);
    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${ev.id}@playcal.local`);
    lines.push(`DTSTAMP:${stamp}`);
    lines.push(`DTSTART;VALUE=DATE:${toICSDate(ev.startDate)}`);
    lines.push(`DTEND;VALUE=DATE:${toICSDate(dtEndExclusive)}`);
    lines.push(`SUMMARY:${escapeICS(summary)}`);
    const descParts = [
      ev.characters?.length ? `픽업: ${ev.characters.join(', ')}` : '',
      ev.memo ?? '',
      ev.url ?? '',
    ].filter(Boolean);
    if (descParts.length) {
      lines.push(`DESCRIPTION:${escapeICS(descParts.join('\n'))}`);
    }
    lines.push('END:VEVENT');
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

export function downloadTextFile(filename: string, content: string, mime = 'application/json;charset=utf-8'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
