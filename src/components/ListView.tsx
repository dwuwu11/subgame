import React, { useMemo, useState } from 'react';
import { Calendar, Clock, ExternalLink, Pencil, Star, Trash2 } from 'lucide-react';
import type { Game, GameEvent } from '../types';
import { CATEGORY_MAP } from '../types';
import {
  durationDaysISO,
  formatRangeKR,
  getEventStatus,
  hexToRgba,
  todayISO,
} from '../utils/date';
import { CategoryIcon } from './CategoryIcon';

interface ListViewProps {
  events: GameEvent[];
  gamesById: Map<string, Game>;
  onSelectEvent: (ev: GameEvent) => void;
  onEditEvent: (ev: GameEvent) => void;
  onDeleteEvent: (ev: GameEvent) => void;
  onToggleStar: (ev: GameEvent) => void;
}

export function ListView({
  events,
  gamesById,
  onSelectEvent,
  onEditEvent,
  onDeleteEvent,
  onToggleStar,
}: ListViewProps) {
  const today = todayISO();
  const [showEnded, setShowEnded] = useState(false);

  const grouped = useMemo(() => {
    const endingSoon: GameEvent[] = [];
    const ongoing: GameEvent[] = [];
    const upcoming: GameEvent[] = [];
    const ended: GameEvent[] = [];

    for (const ev of events) {
      const st = getEventStatus(ev.startDate, ev.endDate, today);
      if (st.kind === 'ending-soon') endingSoon.push(ev);
      else if (st.kind === 'ongoing') ongoing.push(ev);
      else if (st.kind === 'upcoming') upcoming.push(ev);
      else ended.push(ev);
    }

    endingSoon.sort((a, b) => a.endDate.localeCompare(b.endDate));
    ongoing.sort((a, b) => a.endDate.localeCompare(b.endDate));
    upcoming.sort((a, b) => a.startDate.localeCompare(b.startDate));
    ended.sort((a, b) => b.endDate.localeCompare(a.endDate));

    return { endingSoon, ongoing, upcoming, ended };
  }, [events, today]);

  const sections = [
    { key: 'endingSoon', title: '곧 종료 · 마감 임박', accent: '#fb7185', items: grouped.endingSoon, desc: '5일 이내 종료' },
    { key: 'ongoing', title: '진행 중', accent: '#34d399', items: grouped.ongoing, desc: '현재 참여 가능' },
    { key: 'upcoming', title: '예정된 일정', accent: '#38bdf8', items: grouped.upcoming, desc: '시작 대기 중' },
  ];

  const hasAnyActive =
    grouped.endingSoon.length > 0 || grouped.ongoing.length > 0 || grouped.upcoming.length > 0;

  if (events.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">🗓️</div>
        <h3>조건에 맞는 일정이 없습니다</h3>
        <p>필터를 조정하거나 새로운 게임 일정을 추가해 보세요.</p>
      </div>
    );
  }

  const renderCard = (ev: GameEvent) => {
    const game = gamesById.get(ev.gameId);
    const color = game?.color ?? '#38bdf8';
    const cat = CATEGORY_MAP[ev.category] ?? CATEGORY_MAP.update;
    const status = getEventStatus(ev.startDate, ev.endDate, today);
    const duration = durationDaysISO(ev.startDate, ev.endDate);

    return (
      <div
        key={ev.id}
        className={`agenda-card status-${status.kind}`}
        style={{ '--bar-color': color, '--bar-soft': hexToRgba(color, 0.14) } as React.CSSProperties}
        onClick={() => onSelectEvent(ev)}
      >
        <div className="agenda-card-rail" style={{ background: color }} />
        <div className="agenda-card-main">
          <div className="agenda-card-top">
            <div className="agenda-card-badges">
              <span
                className="agenda-game-pill"
                style={{ background: hexToRgba(color, 0.16), color, borderColor: hexToRgba(color, 0.38) }}
              >
                {game?.emoji} {game?.name ?? '게임'}
              </span>
              <span className="agenda-cat-pill">
                <CategoryIcon category={ev.category} size={11} />
                {cat.label}
              </span>
              {ev.version && <span className="version-pill">{ev.version}</span>}
              {ev.isEstimated && <span className="est-pill">예상</span>}
            </div>
            <span className={`status-pill status-${status.kind}`}>{status.badge}</span>
          </div>

          <h4 className="agenda-card-title">{ev.title}</h4>

          {ev.characters && ev.characters.length > 0 && (
            <div className="char-chip-row">
              {ev.characters.map((ch) => (
                <span key={ch} className="char-chip">
                  {ch}
                </span>
              ))}
            </div>
          )}

          <div className="agenda-card-meta">
            <span className="meta-chip">
              <Calendar size={12} />
              {formatRangeKR(ev.startDate, ev.endDate)}
            </span>
            <span className="meta-chip">
              <Clock size={12} />
              {duration === 1 ? '당일' : `${duration}일간`}
              {ev.startTime ? ` · ${ev.startTime}${ev.endTime ? `~${ev.endTime}` : ''}` : ''}
            </span>
          </div>

          {ev.memo && <p className="agenda-card-memo">{ev.memo}</p>}

          {(status.kind === 'ongoing' || status.kind === 'ending-soon') && (
            <div className="agenda-progress-wrap">
              <div className="agenda-progress-track">
                <div
                  className="agenda-progress-fill"
                  style={{ width: `${status.progress}%`, background: color }}
                />
              </div>
              <span className="agenda-progress-pct">{status.progress}% 경과</span>
            </div>
          )}
        </div>

        <div className="agenda-card-actions" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            className={`icon-btn ${ev.starred ? 'is-starred' : ''}`}
            title="중요 표시"
            onClick={() => onToggleStar(ev)}
          >
            <Star size={14} fill={ev.starred ? 'currentColor' : 'none'} />
          </button>
          {ev.url && (
            <a
              href={ev.url}
              target="_blank"
              rel="noreferrer"
              className="icon-btn"
              title="링크 열기"
            >
              <ExternalLink size={14} />
            </a>
          )}
          <button
            type="button"
            className="icon-btn"
            title="수정"
            onClick={() => onEditEvent(ev)}
          >
            <Pencil size={14} />
          </button>
          <button
            type="button"
            className="icon-btn is-danger"
            title="삭제"
            onClick={() => onDeleteEvent(ev)}
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="list-view">
      {sections.map((section) => {
        if (section.items.length === 0) return null;
        return (
          <section key={section.key} className="agenda-section">
            <div className="agenda-section-head">
              <span className="agenda-section-dot" style={{ background: section.accent }} />
              <h3>{section.title}</h3>
              <span className="agenda-section-count">{section.items.length}</span>
              <span className="agenda-section-desc">{section.desc}</span>
            </div>
            <div className="agenda-grid">{section.items.map(renderCard)}</div>
          </section>
        );
      })}

      {!hasAnyActive && grouped.ended.length > 0 && (
        <div className="empty-state compact">
          <p>진행 중이거나 예정된 일정이 없습니다.</p>
        </div>
      )}

      {grouped.ended.length > 0 && (
        <section className="agenda-section">
          <button
            type="button"
            className="ended-toggle-btn"
            onClick={() => setShowEnded((prev) => !prev)}
          >
            종료된 일정 {grouped.ended.length}개 {showEnded ? '숨기기 ▲' : '보기 ▼'}
          </button>
          {showEnded && <div className="agenda-grid is-ended-list">{grouped.ended.map(renderCard)}</div>}
        </section>
      )}
    </div>
  );
}
