import { Calendar, Clock, Copy, ExternalLink, Pencil, Star, Trash2, X } from 'lucide-react';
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

interface EventDetailModalProps {
  event: GameEvent | null;
  game?: Game;
  onClose: () => void;
  onEdit: (ev: GameEvent) => void;
  onDuplicate: (ev: GameEvent) => void;
  onDelete: (ev: GameEvent) => void;
  onToggleStar: (ev: GameEvent) => void;
}

export function EventDetailModal({
  event,
  game,
  onClose,
  onEdit,
  onDuplicate,
  onDelete,
  onToggleStar,
}: EventDetailModalProps) {
  if (!event) return null;

  const color = game?.color ?? '#38bdf8';
  const cat = CATEGORY_MAP[event.category] ?? CATEGORY_MAP.update;
  const status = getEventStatus(event.startDate, event.endDate, todayISO());
  const duration = durationDaysISO(event.startDate, event.endDate);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="detail-card"
        role="dialog"
        aria-modal="true"
        style={{ '--detail-color': color, '--detail-glow': hexToRgba(color, 0.2) } as React.CSSProperties}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="detail-accent-bar" style={{ background: `linear-gradient(90deg, ${color}, ${hexToRgba(color, 0.2)})` }} />

        <div className="detail-header">
          <div className="detail-badges">
            <span
              className="agenda-game-pill"
              style={{ background: hexToRgba(color, 0.18), color, borderColor: hexToRgba(color, 0.4) }}
            >
              {game?.emoji} {game?.name ?? '게임'}
            </span>
            <span className="agenda-cat-pill">
              <CategoryIcon category={event.category} size={12} />
              {cat.label}
            </span>
            {event.version && <span className="version-pill">{event.version}</span>}
            {event.isEstimated && <span className="est-pill">예상</span>}
            <span className={`status-pill status-${status.kind}`}>{status.badge}</span>
          </div>

          <div className="detail-header-btns">
            <button
              type="button"
              className={`icon-btn ${event.starred ? 'is-starred' : ''}`}
              title="중요 표시"
              onClick={() => onToggleStar(event)}
            >
              <Star size={16} fill={event.starred ? 'currentColor' : 'none'} />
            </button>
            <button type="button" className="icon-btn" onClick={onClose} aria-label="닫기">
              <X size={17} />
            </button>
          </div>
        </div>

        <h2 className="detail-title">{event.title}</h2>

        {event.characters && event.characters.length > 0 && (
          <div className="detail-chars-box">
            <span className="detail-info-label">픽업 캐릭터</span>
            <div className="char-chip-row">
              {event.characters.map((ch) => (
                <span
                  key={ch}
                  className="char-chip lg"
                  style={{
                    borderColor: hexToRgba(color, 0.5),
                    background: hexToRgba(color, 0.14),
                    color: '#f8fafc',
                  }}
                >
                  {ch}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="detail-info-grid">
          <div className="detail-info-item">
            <Calendar size={15} style={{ color }} />
            <div>
              <span className="detail-info-label">일정 기간</span>
              <span className="detail-info-value">{formatRangeKR(event.startDate, event.endDate)}</span>
            </div>
          </div>
          <div className="detail-info-item">
            <Clock size={15} style={{ color }} />
            <div>
              <span className="detail-info-label">소요 · 시간</span>
              <span className="detail-info-value">
                {duration === 1 ? '당일' : `${duration}일간`}
                {event.startTime ? ` (${event.startTime}${event.endTime ? ` ~ ${event.endTime}` : ''})` : ''}
              </span>
            </div>
          </div>
        </div>

        {(status.kind === 'ongoing' || status.kind === 'ending-soon') && (
          <div className="detail-progress-box">
            <div className="detail-progress-top">
              <span>진행률</span>
              <span style={{ color }}>{status.progress}%</span>
            </div>
            <div className="agenda-progress-track lg">
              <div
                className="agenda-progress-fill"
                style={{ width: `${status.progress}%`, background: color, boxShadow: `0 0 12px ${hexToRgba(color, 0.5)}` }}
              />
            </div>
          </div>
        )}

        {event.memo && (
          <div className="detail-memo-box">
            <span className="detail-info-label">메모</span>
            <p>{event.memo}</p>
          </div>
        )}

        {event.url && (
          <a href={event.url} target="_blank" rel="noreferrer" className="detail-link-btn">
            <ExternalLink size={14} />
            <span>관련 링크 열기</span>
            <span className="detail-link-host">{event.url.replace(/^https?:\/\//, '').split('/')[0]}</span>
          </a>
        )}

        <div className="detail-actions">
          <button type="button" className="btn-ghost is-danger" onClick={() => onDelete(event)}>
            <Trash2 size={14} />
            삭제
          </button>
          <div className="detail-actions-right">
            <button type="button" className="btn-ghost" onClick={() => onDuplicate(event)}>
              <Copy size={14} />
              복제
            </button>
            <button type="button" className="btn-primary" onClick={() => onEdit(event)}>
              <Pencil size={14} />
              수정
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
