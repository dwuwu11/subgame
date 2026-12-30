export type EventCategory = 'update' | 'banner' | 'stream';

export interface Game {
  id: string;
  name: string;
  shortName: string;
  color: string;
  emoji: string;
  visible: boolean;
  platform?: string;
}

export interface GameEvent {
  id: string;
  gameId: string;
  title: string;
  category: EventCategory;
  version?: string;       // e.g. 'v7.3', 'v4.8'
  characters?: string[];  // e.g. ['아나스타샤', '다니카']
  isEstimated?: boolean;  // true if projected cycle date rather than confirmed notice
  startDate: string;      // YYYY-MM-DD
  endDate: string;        // YYYY-MM-DD (inclusive)
  startTime?: string;     // optional HH:mm
  endTime?: string;       // optional HH:mm
  memo?: string;
  url?: string;
  starred?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type CalendarView = 'month' | 'timeline' | 'list';

export interface AppData {
  version: number;
  feedUpdatedAt?: string;
  games: Game[];
  events: GameEvent[];
}

export interface CategoryMeta {
  id: EventCategory;
  label: string;
  shortLabel: string;
  iconName: 'wrench' | 'star' | 'radio';
  accent: string;
}

export const CATEGORIES: CategoryMeta[] = [
  { id: 'update', label: '버전 업데이트', shortLabel: '업데이트', iconName: 'wrench', accent: '#a78bfa' },
  { id: 'banner', label: '픽업 일정', shortLabel: '픽업', iconName: 'star', accent: '#fbbf24' },
  { id: 'stream', label: '공식 방송', shortLabel: '공식방송', iconName: 'radio', accent: '#fb7185' },
];

export const CATEGORY_MAP: Record<EventCategory, CategoryMeta> = CATEGORIES.reduce(
  (acc, c) => {
    acc[c.id] = c;
    return acc;
  },
  {} as Record<EventCategory, CategoryMeta>
);

export const NEON_PALETTE: { name: string; hex: string }[] = [
  { name: '시안', hex: '#22d3ee' },
  { name: '스카이', hex: '#38bdf8' },
  { name: '인디고', hex: '#818cf8' },
  { name: '바이올렛', hex: '#a78bfa' },
  { name: '푸시아', hex: '#e879f9' },
  { name: '로즈', hex: '#fb7185' },
  { name: '코랄', hex: '#f97316' },
  { name: '앰버', hex: '#fbbf24' },
  { name: '라임', hex: '#a3e635' },
  { name: '에메랄드', hex: '#34d399' },
  { name: '틸', hex: '#2dd4bf' },
  { name: '실버', hex: '#e2e8f0' },
];

export const GAME_EMOJIS = ['🎮', '🌌', '🚀', '📺', '⚔️', '🏰', '✨', '🎴', '🐉', '🎯', '🌟', '🔥', '❄️', '💎', '🌙', '🛡️'];
