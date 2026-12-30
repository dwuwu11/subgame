const DAY_MS = 24 * 60 * 60 * 1000;

export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatDateISO(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function parseDateISO(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function todayISO(): string {
  return formatDateISO(new Date());
}

export function addDaysISO(iso: string, days: number): string {
  const d = parseDateISO(iso);
  d.setDate(d.getDate() + days);
  return formatDateISO(d);
}

export function diffDaysISO(fromISO: string, toISO: string): number {
  const a = parseDateISO(fromISO);
  const b = parseDateISO(toISO);
  const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((utcB - utcA) / DAY_MS);
}

export function durationDaysISO(startISO: string, endISO: string): number {
  return Math.max(1, diffDaysISO(startISO, endISO) + 1);
}

export function minISO(a: string, b: string): string {
  return a <= b ? a : b;
}

export function maxISO(a: string, b: string): string {
  return a >= b ? a : b;
}

export function formatMonthTitle(year: number, month: number): string {
  return `${year}년 ${month + 1}월`;
}

export function formatShortDateKR(iso: string): string {
  const d = parseDateISO(iso);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

export function formatFullDateKR(iso: string): string {
  const d = parseDateISO(iso);
  const weekday = ['일', '월', '화', '수', '목', '금', '토'][d.getDay()];
  return `${d.getFullYear()}.${pad2(d.getMonth() + 1)}.${pad2(d.getDate())} (${weekday})`;
}

export function formatRangeKR(startISO: string, endISO: string): string {
  if (startISO === endISO) {
    return formatFullDateKR(startISO);
  }
  const s = parseDateISO(startISO);
  const e = parseDateISO(endISO);
  const sW = ['일', '월', '화', '수', '목', '금', '토'][s.getDay()];
  const eW = ['일', '월', '화', '수', '목', '금', '토'][e.getDay()];
  if (s.getFullYear() === e.getFullYear()) {
    return `${s.getMonth() + 1}.${pad2(s.getDate())}(${sW}) – ${e.getMonth() + 1}.${pad2(e.getDate())}(${eW})`;
  }
  return `${s.getFullYear()}.${pad2(s.getMonth() + 1)}.${pad2(s.getDate())} – ${e.getFullYear()}.${pad2(e.getMonth() + 1)}.${pad2(e.getDate())}`;
}

/**
 * Generates weeks (array of 7 ISO dates each) covering the given month (Sunday-first or Monday-first).
 */
export function getMonthWeeks(year: number, month: number, weekStartsOn: 0 | 1 = 0): string[][] {
  const firstOfMonth = new Date(year, month, 1);
  const lastOfMonth = new Date(year, month + 1, 0);

  const firstDay = firstOfMonth.getDay();
  const offsetStart = (firstDay - weekStartsOn + 7) % 7;
  const startDate = new Date(year, month, 1 - offsetStart);

  const lastDay = lastOfMonth.getDay();
  const offsetEnd = (6 - ((lastDay - weekStartsOn + 7) % 7));
  const endDate = new Date(year, month, lastOfMonth.getDate() + offsetEnd);

  const weeks: string[][] = [];
  const cursor = new Date(startDate);
  while (cursor <= endDate) {
    const week: string[] = [];
    for (let i = 0; i < 7; i++) {
      week.push(formatDateISO(cursor));
      cursor.setDate(cursor.getDate() + 1);
    }
    weeks.push(week);
  }
  return weeks;
}

export function getMonthDays(year: number, month: number): string[] {
  const last = new Date(year, month + 1, 0).getDate();
  const days: string[] = [];
  for (let d = 1; d <= last; d++) {
    days.push(formatDateISO(new Date(year, month, d)));
  }
  return days;
}

export function getEventStatus(
  startDate: string,
  endDate: string,
  today: string = todayISO()
): {
  kind: 'ongoing' | 'ending-soon' | 'upcoming' | 'ended';
  badge: string;
  progress: number; // 0..100
  daysLeft: number;
} {
  const total = durationDaysISO(startDate, endDate);
  if (today < startDate) {
    const until = diffDaysISO(today, startDate);
    return {
      kind: 'upcoming',
      badge: `D-${until}`,
      progress: 0,
      daysLeft: until,
    };
  }
  if (today > endDate) {
    const ago = diffDaysISO(endDate, today);
    return {
      kind: 'ended',
      badge: `종료 (+${ago}일)`,
      progress: 100,
      daysLeft: -ago,
    };
  }
  const elapsed = diffDaysISO(startDate, today) + 1;
  const remaining = diffDaysISO(today, endDate);
  const progress = Math.min(100, Math.max(4, Math.round((elapsed / total) * 100)));
  if (remaining === 0) {
    return {
      kind: 'ending-soon',
      badge: '오늘 마감',
      progress: 100,
      daysLeft: 0,
    };
  }
  if (remaining <= 5) {
    return {
      kind: 'ending-soon',
      badge: `${remaining}일 남음`,
      progress,
      daysLeft: remaining,
    };
  }
  return {
    kind: 'ongoing',
    badge: `진행 중 · ${remaining}일 남음`,
    progress,
    daysLeft: remaining,
  };
}

export function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return `rgba(56, 189, 248, ${alpha})`;
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function uid(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}
