import React, { useMemo, useState, useEffect } from 'react';
import { Plus, Star, X } from 'lucide-react';
import type { Game, GameEvent } from '../types';
import {
  formatFullDateKR,
  getEventStatus,
  getMonthWeeks,
  hexToRgba,
  maxISO,
  minISO,
  parseDateISO,
  todayISO,
} from '../utils/date';
import { computeWeekLayout } from '../utils/layout';
import { CategoryIcon } from './CategoryIcon';

interface MonthViewProps {
  year: number;
  month: number;
  weekStartsOn: 0 | 1;
  games: Game[];
  events: GameEvent[];
  gamesById: Map<string, Game>;
  showEnded: boolean;
  onSelectEvent: (ev: GameEvent) => void;
  onCreateRange: (startDate: string, endDate: string) => void;
}

const WEEKDAYS_SUN = ['일', '월', '화', '수', '목', '금', '토'];
const WEEKDAYS_MON = ['월', '화', '수', '목', '금', '토', '일'];
const MAX_VISIBLE_LANES = 8;

export function MonthView({
  year,
  month,
  weekStartsOn,
  games,
  events,
  gamesById,
  showEnded,
  onSelectEvent,
  onCreateRange,
}: MonthViewProps) {
  const today = todayISO();
  const weekdays = weekStartsOn === 0 ? WEEKDAYS_SUN : WEEKDAYS_MON;

  const [dragStart, setDragStart] = useState<string | null>(null);
  const [dragCurrent, setDragCurrent] = useState<string | null>(null);
  const [overflowDay, setOverflowDay] = useState<{ date: string; events: GameEvent[] } | null>(null);

  const visibleEvents = useMemo(
    () => (showEnded ? events : events.filter((e) => e.endDate >= today)),
    [events, showEnded, today]
  );

  const weeks = useMemo(() => getMonthWeeks(year, month, weekStartsOn), [year, month, weekStartsOn]);

  const gameOrderMap = useMemo(
    () => new Map(games.map((g, idx) => [g.id, idx])),
    [games]
  );

  const weekLayouts = useMemo(
    () => weeks.map((week) => computeWeekLayout(week, visibleEvents, MAX_VISIBLE_LANES, gameOrderMap)),
    [weeks, visibleEvents, gameOrderMap]
  );

  const dragRange = useMemo(() => {
    if (!dragStart || !dragCurrent) return null;
    return { start: minISO(dragStart, dragCurrent), end: maxISO(dragStart, dragCurrent) };
  }, [dragStart, dragCurrent]);

  useEffect(() => {
    if (!dragStart) return;
    const handleUp = () => {
      if (dragStart && dragCurrent) {
        onCreateRange(minISO(dragStart, dragCurrent), maxISO(dragStart, dragCurrent));
      }
      setDragStart(null);
      setDragCurrent(null);
    };
    window.addEventListener('mouseup', handleUp);
    return () => window.removeEventListener('mouseup', handleUp);
  }, [dragStart, dragCurrent, onCreateRange]);

  useEffect(() => {
    setOverflowDay(null);
  }, [year, month]);

  const handleCellMouseDown = (date: string, e: React.MouseEvent) => {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (target.closest('[data-interactive="true"]')) return;
    e.preventDefault();
    setDragStart(date);
    setDragCurrent(date);
  };

  const handleCellMouseEnter = (date: string) => {
    if (dragStart) {
      setDragCurrent(date);
    }
  };

  return (
    <div className="month-view">
      <div className="month-weekdays">
        {weekdays.map((label, idx) => {
          const isSun = (weekStartsOn === 0 && idx === 0) || (weekStartsOn === 1 && idx === 6);
          const isSat = (weekStartsOn === 0 && idx === 6) || (weekStartsOn === 1 && idx === 5);
          return (
            <div
              key={label}
              className={`weekday-cell ${isSun ? 'is-sun' : ''} ${isSat ? 'is-sat' : ''}`}
            >
              {label}
            </div>
          );
        })}
      </div>

      <div className="month-grid" onMouseLeave={() => { /* keep drag active inside window */ }}>
        {weeks.map((week, wIdx) => {
          const layout = weekLayouts[wIdx];
          const hasOverflow = layout.overflowByDay.some((c) => c > 0);
          const minRowHeight = Math.max(
            116,
            30 + layout.maxLaneCount * 25 + (hasOverflow ? 28 : 12)
          );
          return (
            <div
              key={week[0]}
              className="week-row"
              style={{ minHeight: `${minRowHeight}px` }}
            >
              {/* Day cells background layer */}
              <div className="week-days-bg">
                {week.map((date, dIdx) => {
                  const dt = parseDateISO(date);
                  const isCurrentMonth = dt.getMonth() === month;
                  const isToday = date === today;
                  const isSun = dt.getDay() === 0;
                  const isSat = dt.getDay() === 6;
                  const isInDrag = dragRange ? date >= dragRange.start && date <= dragRange.end : false;
                  const overflowCount = layout.overflowByDay[dIdx];
                  const dayAllEvents = visibleEvents.filter(
                    (ev) => ev.startDate <= date && ev.endDate >= date
                  );

                  return (
                    <div
                      key={date}
                      className={`day-cell ${isCurrentMonth ? '' : 'is-outside'} ${isToday ? 'is-today' : ''} ${isInDrag ? 'is-drag-selected' : ''}`}
                      onMouseDown={(e) => handleCellMouseDown(date, e)}
                      onMouseEnter={() => handleCellMouseEnter(date)}
                    >
                      <div className="day-cell-header">
                        <span
                          className={`day-number ${isToday ? 'is-today-badge' : ''} ${isSun ? 'is-sun' : ''} ${isSat ? 'is-sat' : ''}`}
                        >
                          {dt.getDate() === 1 ? `${dt.getMonth() + 1}/1` : dt.getDate()}
                        </span>
                        <button
                          type="button"
                          data-interactive="true"
                          className="day-quick-add"
                          title={`${formatFullDateKR(date)} 일정 추가`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onCreateRange(date, date);
                          }}
                        >
                          <Plus size={12} />
                        </button>
                      </div>

                      {overflowCount > 0 && (
                        <button
                          type="button"
                          data-interactive="true"
                          className="day-overflow-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOverflowDay({ date, events: dayAllEvents });
                          }}
                        >
                          +{overflowCount}개 더보기
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Event bars overlay layer */}
              <div className={`week-bars-layer ${hasOverflow ? 'has-overflow' : ''}`}>
                {layout.segments.map((seg) => {
                  const game = gamesById.get(seg.event.gameId);
                  const color = game?.color ?? '#38bdf8';
                  const status = getEventStatus(seg.event.startDate, seg.event.endDate, today);
                  const isEnded = status.kind === 'ended';
                  const isEndingSoon = status.kind === 'ending-soon';
                  const isSingleDay = seg.event.startDate === seg.event.endDate;

                  return (
                    <button
                      key={`${seg.event.id}_${wIdx}`}
                      type="button"
                      data-interactive="true"
                      className={`event-bar ${seg.isStart ? 'is-start' : 'is-cont-left'} ${seg.isEnd ? 'is-end' : 'is-cont-right'} ${isEnded ? 'is-ended' : ''} ${isEndingSoon ? 'is-ending-soon' : ''} ${isSingleDay ? 'is-single' : ''}`}
                      style={
                        {
                          gridColumn: `${seg.startCol + 1} / span ${seg.span}`,
                          gridRow: seg.lane + 1,
                          '--bar-color': color,
                          '--bar-bg': hexToRgba(color, isEnded ? 0.1 : 0.2),
                          '--bar-border': hexToRgba(color, isEnded ? 0.2 : 0.55),
                          '--bar-glow': hexToRgba(color, 0.28),
                        } as React.CSSProperties
                      }
                      title={`${game?.name ?? ''} · ${seg.event.title} (${seg.event.startDate} ~ ${seg.event.endDate})`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectEvent(seg.event);
                      }}
                    >
                      <span className="event-bar-accent" />
                      <span className="event-bar-content">
                        {seg.isStart && (
                          <span className="event-bar-icon">
                            <CategoryIcon category={seg.event.category} size={11} />
                          </span>
                        )}
                        {seg.isStart && game && (
                          <span className="event-bar-game">{game.shortName}</span>
                        )}
                        <span className="event-bar-title">{seg.event.title}</span>
                        {seg.event.isEstimated && seg.isStart && (
                          <span className="event-bar-est">예상</span>
                        )}
                        {seg.event.starred && seg.isStart && (
                          <Star size={10} className="event-bar-star" fill="currentColor" />
                        )}
                        {seg.isEnd && isEndingSoon && !isSingleDay && (
                          <span className="event-bar-dday">{status.daysLeft === 0 ? 'D-Day' : `D-${status.daysLeft}`}</span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Subtle hint footer */}
      <div className="month-hint-bar">
        <span>팁: 날짜 칸을 클릭하거나 드래그해서 기간 일정을 빠르게 추가할 수 있어요.</span>
      </div>

      {/* Day overflow modal/popover */}
      {overflowDay && (
        <div className="modal-backdrop" onClick={() => setOverflowDay(null)}>
          <div
            className="popover-card"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="popover-header">
              <div>
                <h3>{formatFullDateKR(overflowDay.date)}</h3>
                <p>총 {overflowDay.events.length}개의 일정</p>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setOverflowDay(null)}
                aria-label="닫기"
              >
                <X size={16} />
              </button>
            </div>
            <div className="popover-list">
              {overflowDay.events.map((ev) => {
                const game = gamesById.get(ev.gameId);
                const color = game?.color ?? '#38bdf8';
                const status = getEventStatus(ev.startDate, ev.endDate, today);
                return (
                  <button
                    key={ev.id}
                    type="button"
                    className="popover-item"
                    style={{ '--bar-color': color } as React.CSSProperties}
                    onClick={() => {
                      setOverflowDay(null);
                      onSelectEvent(ev);
                    }}
                  >
                    <span className="popover-dot" style={{ background: color }} />
                    <div className="popover-item-body">
                      <div className="popover-item-top">
                        <span className="popover-game" style={{ color }}>{game?.emoji} {game?.shortName}</span>
                        <span className={`mini-status-badge status-${status.kind}`}>{status.badge}</span>
                      </div>
                      <div className="popover-item-title">{ev.title}</div>
                    </div>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              className="btn-primary btn-full"
              onClick={() => {
                const d = overflowDay.date;
                setOverflowDay(null);
                onCreateRange(d, d);
              }}
            >
              <Plus size={15} />이 날짜에 일정 추가
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
