import React, { useMemo, useRef, useEffect } from 'react';
import { Plus, Star } from 'lucide-react';
import type { Game, GameEvent } from '../types';
import {
  formatDateISO,
  getEventStatus,
  getMonthDays,
  hexToRgba,
  parseDateISO,
  todayISO,
} from '../utils/date';
import { computeGameTimelineLanes } from '../utils/layout';
import { CategoryIcon } from './CategoryIcon';

interface TimelineViewProps {
  year: number;
  month: number;
  games: Game[];
  events: GameEvent[];
  onSelectEvent: (ev: GameEvent) => void;
  onCreateForGame: (gameId: string, startDate: string) => void;
}

const DAY_COL_WIDTH = 38;
const LANE_HEIGHT = 34;
const LANE_GAP = 6;
const ROW_PADDING = 12;

export function TimelineView({
  year,
  month,
  games,
  events,
  onSelectEvent,
  onCreateForGame,
}: TimelineViewProps) {
  const today = todayISO();
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const rangeDates = useMemo(() => getMonthDays(year, month), [year, month]);
  const totalWidth = rangeDates.length * DAY_COL_WIDTH;
  const todayIdx = rangeDates.indexOf(today);

  const visibleGames = useMemo(() => games.filter((g) => g.visible), [games]);

  const rows = useMemo(() => {
    return visibleGames.map((game) => {
      const gameEvents = events.filter((e) => e.gameId === game.id);
      const { bars, laneCount } = computeGameTimelineLanes(rangeDates, gameEvents);
      const rowHeight = Math.max(60, laneCount * LANE_HEIGHT + (laneCount - 1) * LANE_GAP + ROW_PADDING * 2);
      return { game, bars, laneCount, rowHeight, eventCount: bars.length };
    });
  }, [visibleGames, events, rangeDates]);

  useEffect(() => {
    if (todayIdx !== -1 && scrollRef.current) {
      const targetScroll = Math.max(0, todayIdx * DAY_COL_WIDTH - scrollRef.current.clientWidth / 3);
      scrollRef.current.scrollTo({ left: targetScroll, behavior: 'smooth' });
    }
  }, [todayIdx, year, month]);

  const defaultDate = todayIdx !== -1 ? today : formatDateISO(new Date(year, month, 1));

  if (visibleGames.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">🎮</div>
        <h3>표시할 게임이 없습니다</h3>
        <p>왼쪽 목록에서 게임을 선택하거나 새 게임을 추가해 주세요.</p>
      </div>
    );
  }

  return (
    <div className="timeline-view">
      <div className="timeline-scroll" ref={scrollRef}>
        <div className="timeline-canvas" style={{ minWidth: `calc(180px + ${totalWidth}px)` }}>
          {/* Sticky top date ruler */}
          <div className="timeline-header-row">
            <div className="timeline-game-col is-header">게임</div>
            <div className="timeline-track-header" style={{ width: `${totalWidth}px` }}>
              {rangeDates.map((iso) => {
                const dt = parseDateISO(iso);
                const dow = dt.getDay();
                const isWeekend = dow === 0 || dow === 6;
                const isToday = iso === today;
                const dowLabel = ['일', '월', '화', '수', '목', '금', '토'][dow];
                return (
                  <div
                    key={iso}
                    className={`timeline-day-head ${isWeekend ? 'is-weekend' : ''} ${dow === 0 ? 'is-sun' : ''} ${dow === 6 ? 'is-sat' : ''} ${isToday ? 'is-today' : ''}`}
                    style={{ width: `${DAY_COL_WIDTH}px` }}
                  >
                    <span className="tl-dow">{dowLabel}</span>
                    <span className="tl-num">{dt.getDate()}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Game rows */}
          <div className="timeline-body">
            {rows.map(({ game, bars, rowHeight, eventCount }) => (
              <div
                key={game.id}
                className="timeline-row"
                style={{ height: `${rowHeight}px` }}
              >
                <div className="timeline-game-col">
                  <span
                    className="timeline-game-badge"
                    style={{ background: hexToRgba(game.color, 0.16), borderColor: hexToRgba(game.color, 0.45) }}
                  >
                    {game.emoji}
                  </span>
                  <div className="timeline-game-meta">
                    <span className="timeline-game-name">{game.shortName}</span>
                    <span className="timeline-game-count">{eventCount}개 일정</span>
                  </div>
                  <button
                    type="button"
                    className="timeline-add-btn"
                    title={`${game.name} 일정 추가`}
                    onClick={() => onCreateForGame(game.id, defaultDate)}
                  >
                    <Plus size={13} />
                  </button>
                </div>

                <div className="timeline-track" style={{ width: `${totalWidth}px` }}>
                  {/* Day vertical gridlines */}
                  <div className="timeline-gridlines">
                    {rangeDates.map((iso) => {
                      const dow = parseDateISO(iso).getDay();
                      const isWeekend = dow === 0 || dow === 6;
                      return (
                        <div
                          key={iso}
                          className={`timeline-grid-col ${isWeekend ? 'is-weekend' : ''} ${iso === today ? 'is-today-col' : ''}`}
                          style={{ width: `${DAY_COL_WIDTH}px` }}
                          onDoubleClick={() => onCreateForGame(game.id, iso)}
                        />
                      );
                    })}
                  </div>

                  {/* Today vertical laser line */}
                  {todayIdx !== -1 && (
                    <div
                      className="timeline-today-line"
                      style={{ left: `${todayIdx * DAY_COL_WIDTH + DAY_COL_WIDTH / 2}px` }}
                    />
                  )}

                  {/* Event bars */}
                  {bars.length === 0 ? (
                    <div className="timeline-row-empty">이번 달 등록된 일정 없음 (더블클릭해서 추가)</div>
                  ) : (
                    bars.map((bar) => {
                      const status = getEventStatus(bar.event.startDate, bar.event.endDate, today);
                      const isEnded = status.kind === 'ended';
                      const left = bar.startIdx * DAY_COL_WIDTH + (bar.clippedLeft ? 0 : 2);
                      const width = bar.span * DAY_COL_WIDTH - (bar.clippedLeft ? 0 : 2) - (bar.clippedRight ? 0 : 2);
                      const barWidth = Math.max(width, DAY_COL_WIDTH - 4);
                      const top = ROW_PADDING + bar.lane * (LANE_HEIGHT + LANE_GAP);
                      const todayCenterPx = todayIdx !== -1 ? todayIdx * DAY_COL_WIDTH + DAY_COL_WIDTH / 2 : -1;
                      const progressWidthPx =
                        !isEnded && bar.event.startDate <= today && bar.event.endDate >= today && todayCenterPx > left
                          ? Math.min(barWidth, Math.max(0, todayCenterPx - left))
                          : 0;

                      return (
                        <button
                          key={bar.event.id}
                          type="button"
                          className={`timeline-bar ${bar.clippedLeft ? 'clip-left' : ''} ${bar.clippedRight ? 'clip-right' : ''} ${isEnded ? 'is-ended' : ''}`}
                          style={
                            {
                              left: `${left}px`,
                              width: `${barWidth}px`,
                              top: `${top}px`,
                              height: `${LANE_HEIGHT}px`,
                              '--bar-color': game.color,
                              '--bar-bg': hexToRgba(game.color, isEnded ? 0.1 : 0.22),
                              '--bar-border': hexToRgba(game.color, isEnded ? 0.22 : 0.58),
                            } as React.CSSProperties
                          }
                          title={`${bar.event.title} (${bar.event.startDate} ~ ${bar.event.endDate})`}
                          onClick={() => onSelectEvent(bar.event)}
                        >
                          {progressWidthPx > 0 && (
                            <span
                              className="timeline-bar-progress"
                              style={{ width: `${progressWidthPx}px`, background: hexToRgba(game.color, 0.28) }}
                            />
                          )}
                          <span className="timeline-bar-inner">
                            <span className="timeline-bar-sticky-label">
                              <CategoryIcon category={bar.event.category} size={12} />
                              <span className="timeline-bar-title">{bar.event.title}</span>
                              {bar.event.isEstimated && <span className="event-bar-est">예상</span>}
                              {bar.event.starred && <Star size={10} fill="currentColor" className="event-bar-star" />}
                            </span>
                            {bar.span >= 4 && (
                              <span className={`timeline-dday status-${status.kind}`}>
                                {status.kind === 'upcoming'
                                  ? status.badge
                                  : status.kind === 'ending-soon'
                                    ? status.daysLeft === 0
                                      ? '오늘 마감'
                                      : `D-${status.daysLeft}`
                                    : status.kind === 'ongoing'
                                      ? `${status.progress}%`
                                      : '종료'}
                              </span>
                            )}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="month-hint-bar">
        <span>팁: 타임라인 빈 칸을 더블클릭하면 해당 게임·날짜로 새 일정을 바로 추가합니다.</span>
      </div>
    </div>
  );
}
