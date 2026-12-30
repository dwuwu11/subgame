import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import type { Game } from '../types';
import { GAME_EMOJIS, NEON_PALETTE } from '../types';
import { hexToRgba } from '../utils/date';

interface GameModalProps {
  open: boolean;
  initialGame?: Game | null;
  onClose: () => void;
  onSave: (payload: Omit<Game, 'id' | 'visible'>, editingId?: string) => void;
}

export function GameModal({ open, initialGame, onClose, onSave }: GameModalProps) {
  const [name, setName] = useState('');
  const [shortName, setShortName] = useState('');
  const [color, setColor] = useState(NEON_PALETTE[0].hex);
  const [emoji, setEmoji] = useState('🎮');
  const [platform, setPlatform] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (initialGame) {
      setName(initialGame.name);
      setShortName(initialGame.shortName);
      setColor(initialGame.color);
      setEmoji(initialGame.emoji || '🎮');
      setPlatform(initialGame.platform ?? '');
    } else {
      setName('');
      setShortName('');
      const randomSwatch = NEON_PALETTE[Math.floor(Math.random() * NEON_PALETTE.length)];
      setColor(randomSwatch.hex);
      setEmoji(GAME_EMOJIS[Math.floor(Math.random() * GAME_EMOJIS.length)]);
      setPlatform('');
    }
  }, [open, initialGame]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('게임 이름을 입력해 주세요.');
      return;
    }
    const finalShort = shortName.trim() || name.trim().slice(0, 8);
    onSave(
      {
        name: name.trim(),
        shortName: finalShort,
        color,
        emoji,
        platform: platform.trim() || undefined,
      },
      initialGame?.id
    );
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card compact" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>{initialGame ? '게임 정보 수정' : '새 게임 추가'}</h2>
            <p>캘린더 막대를 구분할 색상과 아이콘을 골라보세요.</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="닫기">
            <X size={17} />
          </button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit}>
          <div className="game-preview-pill-wrap">
            <span
              className="agenda-game-pill lg"
              style={{
                background: hexToRgba(color, 0.18),
                color,
                borderColor: hexToRgba(color, 0.45),
                boxShadow: `0 0 18px ${hexToRgba(color, 0.2)}`,
              }}
            >
              <span>{emoji}</span>
              <span>{shortName.trim() || name.trim() || '게임 이름'}</span>
            </span>
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="game-name">게임 이름</label>
              <input
                id="game-name"
                type="text"
                autoFocus
                placeholder="예: 명조: 워더링 웨이브"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={40}
              />
            </div>
            <div className="form-group">
              <label htmlFor="game-short">짧은 표시명 (막대용)</label>
              <input
                id="game-short"
                type="text"
                placeholder="예: 명조"
                value={shortName}
                onChange={(e) => setShortName(e.target.value)}
                maxLength={12}
              />
            </div>
          </div>

          <div className="form-group">
            <label>아이콘</label>
            <div className="emoji-grid">
              {GAME_EMOJIS.map((em) => (
                <button
                  key={em}
                  type="button"
                  className={`emoji-btn ${emoji === em ? 'is-active' : ''}`}
                  onClick={() => setEmoji(em)}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>포인트 컬러</label>
            <div className="color-grid">
              {NEON_PALETTE.map((swatch) => (
                <button
                  key={swatch.hex}
                  type="button"
                  className={`color-swatch ${color.toLowerCase() === swatch.hex.toLowerCase() ? 'is-active' : ''}`}
                  style={{
                    background: swatch.hex,
                    boxShadow: color.toLowerCase() === swatch.hex.toLowerCase() ? `0 0 12px ${swatch.hex}` : 'none',
                  }}
                  title={swatch.name}
                  onClick={() => setColor(swatch.hex)}
                />
              ))}
              <label className="color-custom-wrap" title="직접 색상 선택">
                <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />
                <span>직접</span>
              </label>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="game-platform">플랫폼 (선택)</label>
            <input
              id="game-platform"
              type="text"
              placeholder="예: PC / 모바일 / PS5"
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              maxLength={30}
            />
          </div>

          {error && <div className="form-error">{error}</div>}

          <div className="modal-actions">
            <button type="button" className="btn-ghost" onClick={onClose}>
              취소
            </button>
            <button type="submit" className="btn-primary">
              {initialGame ? '저장' : '추가'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
