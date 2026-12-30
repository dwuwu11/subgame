import React, { useRef, useState } from 'react';
import { Calendar, Download, RotateCcw, Trash2, Upload, X } from 'lucide-react';
import type { AppData } from '../types';
import type { UserPrefs } from '../utils/storage';
import { downloadTextFile, exportICS, exportJSON, parseImportJSON } from '../utils/storage';
import { todayISO } from '../utils/date';

interface BackupModalProps {
  open: boolean;
  data: AppData;
  prefs: UserPrefs;
  onClose: () => void;
  onUpdatePrefs: (next: UserPrefs) => void;
  onImportData: (incoming: AppData, mode: 'replace' | 'merge') => void;
  onResetSample: () => void;
  onClearAll: () => void;
  onNotify: (msg: string) => void;
}

export function BackupModal({
  open,
  data,
  prefs,
  onClose,
  onUpdatePrefs,
  onImportData,
  onResetSample,
  onClearAll,
  onNotify,
}: BackupModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importMode, setImportMode] = useState<'replace' | 'merge'>('merge');
  const [statusMsg, setStatusMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  if (!open) return null;

  const handleExportJSON = () => {
    const content = exportJSON(data);
    downloadTextFile(`playcal-backup-${todayISO()}.json`, content, 'application/json;charset=utf-8');
    setStatusMsg({ kind: 'ok', text: 'JSON 백업 파일을 다운로드했습니다.' });
    onNotify('JSON 백업 파일이 저장되었어요.');
  };

  const handleExportICS = () => {
    const content = exportICS(data);
    downloadTextFile(`playcal-schedule-${todayISO()}.ics`, content, 'text/calendar;charset=utf-8');
    setStatusMsg({ kind: 'ok', text: 'iCalendar(.ics) 파일을 다운로드했습니다.' });
    onNotify('외부 캘린더용 .ics 파일이 저장되었어요.');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const raw = String(reader.result ?? '');
      const result = parseImportJSON(raw);
      if (result.error || !result.data) {
        setStatusMsg({ kind: 'err', text: result.error ?? '파일 형식이 올바르지 않습니다.' });
        return;
      }
      onImportData(result.data, importMode);
      setStatusMsg({
        kind: 'ok',
        text: `${result.data.games.length}개 게임 · ${result.data.events.length}개 일정을 ${
          importMode === 'replace' ? '복원' : '병합'
        }했습니다.`,
      });
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card compact" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>백업 · 복원 · 설정</h2>
            <p>모든 데이터는 브라우저(LocalStorage)에 자동 저장됩니다.</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="닫기">
            <X size={17} />
          </button>
        </div>

        <div className="backup-body">
          {/* Summary */}
          <div className="backup-stats">
            <div className="backup-stat-card">
              <span className="backup-stat-num">{data.games.length}</span>
              <span className="backup-stat-label">등록된 게임</span>
            </div>
            <div className="backup-stat-card">
              <span className="backup-stat-num">{data.events.length}</span>
              <span className="backup-stat-label">저장된 일정</span>
            </div>
          </div>

          {/* Display prefs */}
          <div className="settings-group">
            <h4>캘린더 표시 설정</h4>
            <div className="setting-row">
              <span>주 시작 요일</span>
              <div className="segmented-mini">
                <button
                  type="button"
                  className={prefs.weekStartsOn === 0 ? 'is-active' : ''}
                  onClick={() => onUpdatePrefs({ ...prefs, weekStartsOn: 0 })}
                >
                  일요일
                </button>
                <button
                  type="button"
                  className={prefs.weekStartsOn === 1 ? 'is-active' : ''}
                  onClick={() => onUpdatePrefs({ ...prefs, weekStartsOn: 1 })}
                >
                  월요일
                </button>
              </div>
            </div>
            <div className="setting-row">
              <span>월간 뷰에 종료된 일정 표시</span>
              <button
                type="button"
                className={`toggle-switch ${prefs.showEndedInMonth ? 'is-on' : ''}`}
                onClick={() => onUpdatePrefs({ ...prefs, showEndedInMonth: !prefs.showEndedInMonth })}
                aria-label="종료된 일정 표시 토글"
              >
                <span className="toggle-thumb" />
              </button>
            </div>
          </div>

          {/* Export */}
          <div className="settings-group">
            <h4>내보내기</h4>
            <div className="backup-btn-row">
              <button type="button" className="btn-secondary" onClick={handleExportJSON}>
                <Download size={15} />
                JSON 백업
              </button>
              <button type="button" className="btn-secondary" onClick={handleExportICS}>
                <Calendar size={15} />
                .ics 내보내기
              </button>
            </div>
          </div>

          {/* Import */}
          <div className="settings-group">
            <div className="setting-row">
              <h4>JSON 복원 / 불러오기</h4>
              <div className="segmented-mini">
                <button
                  type="button"
                  className={importMode === 'merge' ? 'is-active' : ''}
                  onClick={() => setImportMode('merge')}
                >
                  병합
                </button>
                <button
                  type="button"
                  className={importMode === 'replace' ? 'is-active' : ''}
                  onClick={() => setImportMode('replace')}
                >
                  덮어쓰기
                </button>
              </div>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              style={{ display: 'none' }}
              onChange={handleFileChange}
            />
            <button
              type="button"
              className="btn-dashed"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={15} />
              백업 파일(.json) 선택
            </button>
          </div>

          {statusMsg && (
            <div className={`backup-status ${statusMsg.kind === 'ok' ? 'is-ok' : 'is-err'}`}>
              {statusMsg.text}
            </div>
          )}

          {/* Reset / Danger */}
          <div className="settings-group danger-group">
            <h4>데이터 초기화</h4>
            <div className="backup-btn-row">
              <button
                type="button"
                className="btn-ghost"
                onClick={() => {
                  if (window.confirm('현재 데이터를 예시 게임 일정으로 초기화할까요?')) {
                    onResetSample();
                    setStatusMsg({ kind: 'ok', text: '샘플 데이터를 다시 불러왔습니다.' });
                  }
                }}
              >
                <RotateCcw size={14} />
                샘플 데이터 복원
              </button>
              <button
                type="button"
                className="btn-ghost is-danger"
                onClick={() => {
                  if (window.confirm('모든 게임과 일정을 삭제할까요? 이 작업은 백업 없이 되돌릴 수 없습니다.')) {
                    onClearAll();
                    setStatusMsg({ kind: 'ok', text: '모든 데이터를 비웠습니다.' });
                  }
                }}
              >
                <Trash2 size={14} />
                전체 비우기
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
