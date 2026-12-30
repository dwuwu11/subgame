import { Check, Database, Gamepad2, Pencil, Plus, RefreshCw, Smartphone, Trash2, X } from 'lucide-react';
import type { Game } from '../types';
import { hexToRgba } from '../utils/date';

interface SidebarProps {
  games: Game[];
  eventCountByGame: Map<string, number>;
  activeCountByGame: Map<string, number>;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onToggleGame: (gameId: string) => void;
  onToggleAllGames: (visible: boolean) => void;
  onAddGame: () => void;
  onEditGame: (game: Game) => void;
  onDeleteGame: (game: Game) => void;
  onOpenBackup: () => void;
  onSyncFeed: () => void;
  syncing?: boolean;
  canInstallApp?: boolean;
  onInstallApp?: () => void;
}

export function Sidebar({
  games,
  eventCountByGame,
  activeCountByGame,
  mobileOpen,
  onCloseMobile,
  onToggleGame,
  onToggleAllGames,
  onAddGame,
  onEditGame,
  onDeleteGame,
  onOpenBackup,
  onSyncFeed,
  syncing = false,
  canInstallApp = false,
  onInstallApp,
}: SidebarProps) {
  const allVisible = games.length > 0 && games.every((g) => g.visible);
  const noneVisible = games.length > 0 && games.every((g) => !g.visible);

  return (
    <>
      {mobileOpen && <div className="sidebar-backdrop" onClick={onCloseMobile} />}
      <aside className={`sidebar ${mobileOpen ? 'is-open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-logo">
            <Gamepad2 size={18} />
          </div>
          <div className="brand-text">
            <span className="brand-name">PlayCal</span>
            <span className="brand-sub">게임 일정 캘린더</span>
          </div>
          <button
            type="button"
            className="icon-btn sidebar-close-btn"
            onClick={onCloseMobile}
            aria-label="사이드바 닫기"
          >
            <X size={16} />
          </button>
        </div>

        <div className="sidebar-section">
          <div className="sidebar-section-header">
            <span className="sidebar-section-title">내 게임 ({games.length})</span>
            {games.length > 0 && (
              <button
                type="button"
                className="text-link-btn"
                onClick={() => onToggleAllGames(noneVisible || !allVisible)}
              >
                {allVisible ? '전체 해제' : '전체 선택'}
              </button>
            )}
          </div>

          <div className="game-list">
            {games.length === 0 ? (
              <div className="game-list-empty">
                <p>등록된 게임이 없어요.</p>
                <span>아래 버튼으로 첫 게임을 추가하세요.</span>
              </div>
            ) : (
              games.map((game) => {
                const total = eventCountByGame.get(game.id) ?? 0;
                const active = activeCountByGame.get(game.id) ?? 0;
                return (
                  <div
                    key={game.id}
                    className={`game-item ${game.visible ? 'is-visible' : 'is-hidden'}`}
                    style={{ '--game-color': game.color } as React.CSSProperties}
                  >
                    <button
                      type="button"
                      className="game-item-toggle"
                      onClick={() => onToggleGame(game.id)}
                      title={`${game.name} 표시/숨김`}
                    >
                      <span
                        className="game-checkbox"
                        style={{
                          background: game.visible ? game.color : 'transparent',
                          borderColor: game.visible ? game.color : 'rgba(255,255,255,0.22)',
                          boxShadow: game.visible ? `0 0 10px ${hexToRgba(game.color, 0.45)}` : 'none',
                        }}
                      >
                        {game.visible && <Check size={10} strokeWidth={3} color="#090b10" />}
                      </span>
                      <span className="game-emoji">{game.emoji}</span>
                      <span className="game-info">
                        <span className="game-name">{game.name}</span>
                        <span className="game-sub">
                          {active > 0 ? `진행 중 ${active}` : `일정 ${total}`}
                          {active > 0 && total > active ? ` · 전체 ${total}` : ''}
                        </span>
                      </span>
                    </button>

                    <div className="game-item-actions">
                      <button
                        type="button"
                        className="icon-btn tiny"
                        title="게임 수정"
                        onClick={() => onEditGame(game)}
                      >
                        <Pencil size={12} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn tiny is-danger"
                        title="게임 삭제"
                        onClick={() => onDeleteGame(game)}
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <button type="button" className="btn-dashed" onClick={onAddGame}>
            <Plus size={14} />
            게임 추가
          </button>
        </div>

        <div className="sidebar-footer">
          {canInstallApp && onInstallApp && (
            <button type="button" className="sidebar-install-btn" onClick={onInstallApp}>
              <Smartphone size={15} />
              <span>폰/PC 앱으로 설치</span>
            </button>
          )}
          <button
            type="button"
            className="sidebar-utility-btn"
            onClick={onSyncFeed}
            disabled={syncing}
          >
            <RefreshCw size={15} className={syncing ? 'spin' : ''} />
            <span>{syncing ? '일정 동기화 중...' : '최신 공식 일정 확인'}</span>
          </button>
          <button type="button" className="sidebar-utility-btn" onClick={onOpenBackup}>
            <Database size={15} />
            <span>백업 · 복원 · 설정</span>
          </button>
          <div className="shortcut-hint">
            <kbd>N</kbd> 추가 · <kbd>T</kbd> 오늘 · <kbd>1-3</kbd> 뷰 전환
          </div>
        </div>
      </aside>
    </>
  );
}
