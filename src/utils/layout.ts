import type { GameEvent } from '../types';
import { diffDaysISO, durationDaysISO } from './date';

export interface WeekBarSegment {
  event: GameEvent;
  startCol: number; // 0..6
  span: number;     // 1..7
  lane: number;     // 0-based vertical lane
  isStart: boolean; // actual event start is in this week
  isEnd: boolean;   // actual event end is in this week
}

export interface WeekLayout {
  segments: WeekBarSegment[];
  maxLaneCount: number;
  overflowByDay: number[]; // length 7, count of events hidden beyond maxVisibleLanes
  hiddenEventsByDay: GameEvent[][];
}

/**
 * Packs multi-day events into horizontal non-overlapping lanes for a single 7-day week.
 */
export function computeWeekLayout(
  weekDates: string[],
  events: GameEvent[],
  maxVisibleLanes = 8,
  gameOrderMap?: Map<string, number>
): WeekLayout {
  const weekStart = weekDates[0];
  const weekEnd = weekDates[6];

  const catRank: Record<GameEvent['category'], number> = {
    banner: 0,
    update: 1,
    stream: 2,
  };

  const intersecting = events
    .filter((ev) => ev.endDate >= weekStart && ev.startDate <= weekEnd)
    .sort((a, b) => {
      // Strictly keep games ordered top-to-bottom (e.g. 빨 원신 -> 주 붕스 -> 초 젠존제 -> 파 명조 -> 보 실팰)
      if (gameOrderMap) {
        const orderA = gameOrderMap.get(a.gameId) ?? 999;
        const orderB = gameOrderMap.get(b.gameId) ?? 999;
        if (orderA !== orderB) return orderA - orderB;
      }
      // Within the same game: banner bars above single-day update/stream pills, then longer/earlier first
      if (catRank[a.category] !== catRank[b.category]) return catRank[a.category] - catRank[b.category];
      if (a.startDate !== b.startDate) return a.startDate < b.startDate ? -1 : 1;
      const durDiff = durationDaysISO(b.startDate, b.endDate) - durationDaysISO(a.startDate, a.endDate);
      if (durDiff !== 0) return durDiff;
      return a.title.localeCompare(b.title, 'ko');
    });

  // Pack lanes strictly per game band so red -> orange -> green -> blue -> purple NEVER invert order
  const laneEndCols: number[] = [];
  const allSegments: WeekBarSegment[] = [];
  let currentGameId: string | null = null;
  let gameBaseLane = 0;

  for (const ev of intersecting) {
    if (gameOrderMap && currentGameId !== ev.gameId) {
      currentGameId = ev.gameId;
      gameBaseLane = laneEndCols.length;
    }

    const startCol = Math.max(0, diffDaysISO(weekStart, ev.startDate));
    const endCol = Math.min(6, diffDaysISO(weekStart, ev.endDate));
    const span = endCol - startCol + 1;

    let lane = -1;
    for (let i = gameBaseLane; i < laneEndCols.length; i++) {
      if (laneEndCols[i] < startCol) {
        lane = i;
        break;
      }
    }
    if (lane === -1) {
      lane = laneEndCols.length;
      laneEndCols.push(endCol);
    } else {
      laneEndCols[lane] = endCol;
    }

    allSegments.push({
      event: ev,
      startCol,
      span,
      lane,
      isStart: ev.startDate >= weekStart,
      isEnd: ev.endDate <= weekEnd,
    });
  }

  const visibleSegments = allSegments.filter((seg) => seg.lane < maxVisibleLanes);
  const overflowByDay = [0, 0, 0, 0, 0, 0, 0];
  const hiddenEventsByDay: GameEvent[][] = [[], [], [], [], [], [], []];

  for (const seg of allSegments) {
    if (seg.lane >= maxVisibleLanes) {
      for (let c = seg.startCol; c < seg.startCol + seg.span; c++) {
        overflowByDay[c] += 1;
        hiddenEventsByDay[c].push(seg.event);
      }
    }
  }

  return {
    segments: visibleSegments,
    maxLaneCount: Math.min(laneEndCols.length, maxVisibleLanes),
    overflowByDay,
    hiddenEventsByDay,
  };
}

/**
 * Packs events for a single game row in the Timeline / Gantt view.
 */
export interface TimelineBar {
  event: GameEvent;
  startIdx: number; // clamped to [0, totalDays - 1]
  span: number;
  lane: number;
  clippedLeft: boolean;
  clippedRight: boolean;
}

export function computeGameTimelineLanes(
  rangeDates: string[],
  events: GameEvent[]
): { bars: TimelineBar[]; laneCount: number } {
  const rangeStart = rangeDates[0];
  const rangeEnd = rangeDates[rangeDates.length - 1];
  const totalDays = rangeDates.length;

  const intersecting = events
    .filter((ev) => ev.endDate >= rangeStart && ev.startDate <= rangeEnd)
    .sort((a, b) => {
      if (a.startDate !== b.startDate) return a.startDate < b.startDate ? -1 : 1;
      const durDiff = durationDaysISO(b.startDate, b.endDate) - durationDaysISO(a.startDate, a.endDate);
      if (durDiff !== 0) return durDiff;
      return a.title.localeCompare(b.title, 'ko');
    });

  const laneEndIdx: number[] = [];
  const bars: TimelineBar[] = [];

  for (const ev of intersecting) {
    const startIdx = Math.max(0, diffDaysISO(rangeStart, ev.startDate));
    const endIdx = Math.min(totalDays - 1, diffDaysISO(rangeStart, ev.endDate));
    const span = Math.max(1, endIdx - startIdx + 1);

    let lane = laneEndIdx.findIndex((lastEnd) => lastEnd < startIdx);
    if (lane === -1) {
      lane = laneEndIdx.length;
      laneEndIdx.push(endIdx);
    } else {
      laneEndIdx[lane] = endIdx;
    }

    bars.push({
      event: ev,
      startIdx,
      span,
      lane,
      clippedLeft: ev.startDate < rangeStart,
      clippedRight: ev.endDate > rangeEnd,
    });
  }

  return { bars, laneCount: Math.max(1, laneEndIdx.length) };
}
