import React, { useState, useEffect } from 'react';
import { Star, X } from 'lucide-react';
import type { EventCategory, Game, GameEvent } from '../types';
import { CATEGORIES } from '../types';
import { addDaysISO, durationDaysISO, hexToRgba, todayISO } from '../utils/date';
import { CategoryIcon } from './CategoryIcon';

interface EventModalProps {
  open: boolean;
  games: Game[];
  initialEvent?: GameEvent | null;
  defaultStartDate?: string;
  defaultEndDate?: string;
  defaultGameId?: string;
  onClose: () => void;
  onSave: (payload: Omit<GameEvent, 'id' | 'createdAt' | 'updatedAt'>, editingId?: string) => void;
  onRequestAddGame: () => void;
}

const DURATION_PRESETS = [
  { label: '당일', days: 1 },
  { label: '3주 (전/후반)', days: 21 },
  { label: '6주 (버전 전체)', days: 42 },
];

export function EventModal({
  open,
  games,
  initialEvent,
  defaultStartDate,
  defaultEndDate,
  defaultGameId,
  onClose,
  onSave,
  onRequestAddGame,
}: EventModalProps) {
  const [title, setTitle] = useState('');
  const [gameId, setGameId] = useState('');
  const [category, setCategory] = useState<EventCategory>('banner');
  const [version, setVersion] = useState('');
  const [charactersInput, setCharactersInput] = useState('');
  const [isEstimated, setIsEstimated] = useState(false);
  const [startDate, setStartDate] = useState(todayISO());
  const [endDate, setEndDate] = useState(todayISO());
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [memo, setMemo] = useState('');
  const [url, setUrl] = useState('');
  const [starred, setStarred] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (initialEvent) {
      setTitle(initialEvent.title);
      setGameId(initialEvent.gameId);
      setCategory(initialEvent.category);
      setVersion(initialEvent.version ?? '');
      setCharactersInput((initialEvent.characters ?? []).join(', '));
      setIsEstimated(Boolean(initialEvent.isEstimated));
      setStartDate(initialEvent.startDate);
      setEndDate(initialEvent.endDate);
      setStartTime(initialEvent.startTime ?? '');
      setEndTime(initialEvent.endTime ?? '');
      setMemo(initialEvent.memo ?? '');
      setUrl(initialEvent.url ?? '');
      setStarred(Boolean(initialEvent.starred));
    } else {
      const sd = defaultStartDate || todayISO();
      const ed = defaultEndDate && defaultEndDate >= sd ? defaultEndDate : sd;
      setTitle('');
      setGameId(defaultGameId || games[0]?.id || '');
      setCategory('banner');
      setVersion('');
      setCharactersInput('');
      setIsEstimated(false);
      setStartDate(sd);
      setEndDate(ed);
      setStartTime('');
      setEndTime('');
      setMemo('');
      setUrl('');
      setStarred(false);
    }
  }, [open, initialEvent, defaultStartDate, defaultEndDate, defaultGameId, games]);

  if (!open) return null;

  const selectedGame = games.find((g) => g.id === gameId);
  const duration = startDate && endDate && endDate >= startDate ? durationDaysISO(startDate, endDate) : 1;
  const parsedChars = charactersInput
    .split(/[,/·]/)
    .map((s) => s.trim())
    .filter(Boolean);

  const autoTitlePreview = () => {
    if (title.trim()) return title.trim();
    const v = version.trim();
    if (category === 'banner') {
      const c = parsedChars.length ? parsedChars.join(' / ') : '캐릭터명';
      return v ? `${v} · ${c}` : c;
    }
    if (category === 'stream') return v ? `${v} 공식 방송` : '공식 방송';
    return v ? `${v} 업데이트` : '버전 업데이트';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gameId) {
      setError('게임을 먼저 선택하거나 추가해 주세요.');
      return;
    }
    if (!startDate || !endDate) {
      setError('시작일과 종료일을 입력해 주세요.');
      return;
    }
    const finalTitle = title.trim() || autoTitlePreview();
    if (!finalTitle) {
      setError('제목 또는 버전/캐릭터를 입력해 주세요.');
      return;
    }
    const finalStart = startDate <= endDate ? startDate : endDate;
    const finalEnd = startDate <= endDate ? endDate : startDate;

    let cleanUrl = url.trim();
    if (cleanUrl && !/^https?:\/\//i.test(cleanUrl)) {
      cleanUrl = `https://${cleanUrl}`;
    }

    onSave(
      {
        gameId,
        title: finalTitle,
        category,
        version: version.trim() || undefined,
        characters: category === 'banner' && parsedChars.length > 0 ? parsedChars : undefined,
        isEstimated,
        startDate: finalStart,
        endDate: finalEnd,
        startTime: startTime.trim() || undefined,
        endTime: endTime.trim() || undefined,
        memo: memo.trim() || undefined,
        url: cleanUrl || undefined,
        starred,
      },
      initialEvent?.id
    );
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>{initialEvent ? '일정 수정' : '새 일정 추가'}</h2>
            <p>버전 업데이트 · 픽업 일정 · 공식 방송만 깔끔하게 등록하세요.</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="닫기">
            <X size={17} />
          </button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit}>
          {/* Live bar preview */}
          <div className="bar-preview-box">
            <span className="bar-preview-label">미리보기</span>
            <div
              className="event-bar is-start is-end is-preview"
              style={
                {
                  '--bar-color': selectedGame?.color ?? '#38bdf8',
                  '--bar-bg': hexToRgba(selectedGame?.color ?? '#38bdf8', 0.22),
                  '--bar-border': hexToRgba(selectedGame?.color ?? '#38bdf8', 0.6),
                } as React.CSSProperties
              }
            >
              <span className="event-bar-accent" />
              <span className="event-bar-content">
                <span className="event-bar-icon">
                  <CategoryIcon category={category} size={11} />
                </span>
                <span className="event-bar-game">{selectedGame?.shortName || '게임'}</span>
                <span className="event-bar-title">{autoTitlePreview()}</span>
                {isEstimated && <span className="event-bar-est">예상</span>}
                {starred && <Star size={10} fill="currentColor" className="event-bar-star" />}
              </span>
            </div>
            <span className="bar-preview-dur">{duration === 1 ? '당일' : `${duration}일간`}</span>
          </div>

          <div className="form-group">
            <div className="form-label-row">
              <label>게임</label>
              <button type="button" className="text-link-btn" onClick={onRequestAddGame}>
                + 새 게임 추가
              </button>
            </div>
            {games.length === 0 ? (
              <div className="inline-warning">등록된 게임이 없습니다. 먼저 게임을 추가해 주세요.</div>
            ) : (
              <div className="game-chip-grid">
                {games.map((g) => {
                  const active = g.id === gameId;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      className={`game-select-chip ${active ? 'is-active' : ''}`}
                      style={
                        active
                          ? {
                              borderColor: g.color,
                              background: hexToRgba(g.color, 0.2),
                              color: '#f8fafc',
                              boxShadow: `0 0 12px ${hexToRgba(g.color, 0.25)}`,
                            }
                          : undefined
                      }
                      onClick={() => setGameId(g.id)}
                    >
                      <span className="chip-dot" style={{ background: g.color }} />
                      <span>{g.emoji}</span>
                      <span>{g.shortName}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="form-group">
            <label>종류</label>
            <div className="cat-chip-row">
              {CATEGORIES.map((c) => {
                const active = category === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    className={`cat-select-chip ${active ? 'is-active' : ''}`}
                    style={
                      active
                        ? {
                            borderColor: c.accent,
                            background: hexToRgba(c.accent, 0.18),
                            color: c.accent,
                          }
                        : undefined
                    }
                    onClick={() => {
                      setCategory(c.id);
                      if ((c.id === 'update' || c.id === 'stream') && endDate !== startDate && !initialEvent) {
                        setEndDate(startDate);
                      }
                    }}
                  >
                    <CategoryIcon category={c.id} size={13} />
                    <span>{c.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="ev-version">버전</label>
              <input
                id="ev-version"
                type="text"
                placeholder="예: v7.3, v4.8, v3.5"
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                maxLength={16}
              />
            </div>
            <div className="form-group">
              <label>확정 여부</label>
              <button
                type="button"
                className={`est-toggle-btn ${isEstimated ? 'is-est' : ''}`}
                onClick={() => setIsEstimated((v) => !v)}
              >
                {isEstimated ? '예상 일정 (미확정)' : '공식 확정 일정'}
              </button>
            </div>
          </div>

          {category === 'banner' && (
            <div className="form-group">
              <label htmlFor="ev-chars">픽업 캐릭터 (쉼표로 구분)</label>
              <input
                id="ev-chars"
                type="text"
                placeholder="예: 아나스타샤, 다니카"
                value={charactersInput}
                onChange={(e) => setCharactersInput(e.target.value)}
              />
              {parsedChars.length > 0 && (
                <div className="char-chip-row">
                  {parsedChars.map((name) => (
                    <span key={name} className="char-chip">
                      {name}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="ev-title">일정 제목 (비우면 버전/캐릭터로 자동 생성)</label>
            <div className="title-input-row">
              <input
                id="ev-title"
                type="text"
                placeholder={autoTitlePreview()}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={100}
              />
              <button
                type="button"
                className={`star-toggle-btn ${starred ? 'is-active' : ''}`}
                title="중요 일정으로 표시"
                onClick={() => setStarred((s) => !s)}
              >
                <Star size={16} fill={starred ? 'currentColor' : 'none'} />
              </button>
            </div>
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="ev-start">시작일</label>
              <input
                id="ev-start"
                type="date"
                value={startDate}
                onChange={(e) => {
                  const val = e.target.value;
                  setStartDate(val);
                  if (val && endDate < val) setEndDate(val);
                }}
              />
            </div>
            <div className="form-group">
              <label htmlFor="ev-end">종료일</label>
              <input
                id="ev-end"
                type="date"
                value={endDate}
                min={startDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>

          <div className="duration-presets">
            <span className="preset-label">빠른 기간:</span>
            {DURATION_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                className={`preset-btn ${duration === p.days ? 'is-active' : ''}`}
                onClick={() => setEndDate(addDaysISO(startDate, p.days - 1))}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="ev-stime">시작 시간 (선택)</label>
              <input
                id="ev-stime"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="ev-etime">종료 시간 (선택)</label>
              <input
                id="ev-etime"
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="ev-memo">메모 (선택)</label>
            <textarea
              id="ev-memo"
              rows={2}
              placeholder="속성/무기, 복각 여부, 리딤코드 메모 등"
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
            />
          </div>

          {error && <div className="form-error">{error}</div>}

          <div className="modal-actions">
            <button type="button" className="btn-ghost" onClick={onClose}>
              취소
            </button>
            <button type="submit" className="btn-primary">
              {initialEvent ? '변경 사항 저장' : '일정 추가'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
