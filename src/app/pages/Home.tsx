import { useState, useCallback } from 'react';
import { HomeScene } from '../components/HomeScene';
import { LoadingScreen } from '../components/LoadingScreen';
import { PersonAboutOverlay } from '../components/overlays/PersonAboutOverlay';
import { GalleryOverlay } from '../components/overlays/GalleryOverlay';
import { ProjectOverlay } from '../components/overlays/ProjectOverlay';
import { PlaygroundOverlay } from '../components/overlays/PlaygroundOverlay';
import { ContactOverlay } from '../components/overlays/ContactOverlay';
import { GuestBookOverlay } from '../components/overlays/GuestBookOverlay';
import type { OverlayType } from '../types';

type AppMode = 'landing' | 'loading' | '3d';

const OVERLAY_COMPONENTS: Record<OverlayType, React.ComponentType<{ onClose: () => void }>> = {
  about_sh:   (props) => <PersonAboutOverlay person="sangheon"  {...props} />,
  about_dh:   (props) => <PersonAboutOverlay person="donghyeon" {...props} />,
  gallery:    GalleryOverlay,
  project:    ProjectOverlay,
  playground: PlaygroundOverlay,
  contact:    ContactOverlay,
  guestbook:  GuestBookOverlay,
};

const PLAYER_COLORS = [
  '#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#ec4899', '#06b6d4',
];

export function Home() {
  const [mode, setMode]         = useState<AppMode>('landing');
  const [showEntry, setShowEntry] = useState(false);
  const [playerName, setPlayerName] = useState('');
  const [playerColor, setPlayerColor] = useState('#6366f1');
  const [activeOverlay, setActiveOverlay] = useState<OverlayType | null>(null);

  const handleEnter = () => {
    if (!playerName.trim()) return;
    setShowEntry(false);
    setMode('loading');
    setTimeout(() => setMode('3d'), 2200);
  };

  const handleExit = useCallback(() => {
    setActiveOverlay(null);
    setMode('landing');
    setShowEntry(false);
  }, []);

  const handleObjectClick = useCallback((type: OverlayType) => {
    setActiveOverlay(type);
  }, []);

  const handleOverlayClose = useCallback(() => {
    setActiveOverlay(null);
  }, []);

  const ActiveOverlay = activeOverlay ? OVERLAY_COMPONENTS[activeOverlay] : null;

  return (
    <>
      {/* Landing */}
      {mode === 'landing' && (
        <div style={{
          flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'center', minHeight: 0,
          background: 'linear-gradient(135deg, #0f0f1a 0%, #1a1a3e 50%, #0f0f1a 100%)',
          position: 'relative', overflow: 'hidden',
        }}>
          {[...Array(20)].map((_, i) => (
            <div key={i} style={{
              position: 'absolute', width: 2, height: 2, background: 'rgba(255,255,255,0.6)',
              borderRadius: '50%',
              left: `${(i * 17 + 5) % 100}%`, top: `${(i * 23 + 10) % 100}%`,
              animation: `twinkle ${2 + (i % 3)}s ease-in-out infinite ${i * 0.3}s`,
            }} />
          ))}

          <div style={{ textAlign: 'center', zIndex: 1, padding: '0 24px', minWidth: 320 }}>
            <div style={{ fontSize: 13, letterSpacing: '0.3em', color: '#6366f1', marginBottom: 20, textTransform: 'uppercase' }}>Welcome to</div>
            <h1 style={{ fontSize: 'clamp(48px, 8vw, 96px)', fontWeight: 800, letterSpacing: '-0.03em', color: '#fff', marginBottom: 16, lineHeight: 1 }}>동상이몽</h1>
            <p style={{ fontSize: 'clamp(14px, 2vw, 18px)', color: '#94a3b8', marginBottom: 48, lineHeight: 1.6 }}>이상헌과 이동현의 3D 인터랙티브 공간</p>

            {!showEntry ? (
              <>
                <button
                  onClick={() => setShowEntry(true)}
                  style={{
                    padding: '16px 48px',
                    background: 'linear-gradient(135deg, #6366f1, #a855f7)',
                    color: '#fff', border: 'none', borderRadius: 12,
                    fontSize: 16, fontWeight: 700, cursor: 'pointer',
                    letterSpacing: '0.05em',
                    boxShadow: '0 0 40px rgba(99,102,241,0.4)',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                  }}
                  onMouseEnter={e => {
                    (e.target as HTMLElement).style.transform = 'scale(1.04)';
                    (e.target as HTMLElement).style.boxShadow = '0 0 60px rgba(99,102,241,0.6)';
                  }}
                  onMouseLeave={e => {
                    (e.target as HTMLElement).style.transform = 'scale(1)';
                    (e.target as HTMLElement).style.boxShadow = '0 0 40px rgba(99,102,241,0.4)';
                  }}
                >
                  동상이몽 세계로 접속
                </button>
                <p style={{ marginTop: 20, fontSize: 12, color: '#444' }}>3D 공간에서 캐릭터를 조작하며 각 구역을 탐험하세요</p>
              </>
            ) : (
              /* Entry form */
              <div style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.12)',
                borderRadius: 16, padding: '28px 32px',
                backdropFilter: 'blur(12px)',
                textAlign: 'left',
              }}>
                <p style={{ color: '#94a3b8', fontSize: 12, letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 20, textAlign: 'center' }}>캐릭터 설정</p>

                {/* Name */}
                <div style={{ marginBottom: 20 }}>
                  <label style={{ display: 'block', fontSize: 12, color: '#64748b', marginBottom: 8 }}>닉네임</label>
                  <input
                    type="text"
                    value={playerName}
                    onChange={e => setPlayerName(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleEnter()}
                    maxLength={12}
                    placeholder="이름을 입력하세요..."
                    autoFocus
                    style={{
                      width: '100%', padding: '10px 14px',
                      background: 'rgba(255,255,255,0.08)',
                      border: '1px solid rgba(255,255,255,0.15)',
                      borderRadius: 8, color: '#fff', fontSize: 14,
                      outline: 'none', boxSizing: 'border-box',
                    }}
                  />
                </div>

                {/* Color */}
                <div style={{ marginBottom: 24 }}>
                  <label style={{ display: 'block', fontSize: 12, color: '#64748b', marginBottom: 10 }}>캐릭터 색상</label>
                  <div style={{ display: 'flex', gap: 10 }}>
                    {PLAYER_COLORS.map(c => (
                      <button
                        key={c}
                        onClick={() => setPlayerColor(c)}
                        style={{
                          width: 32, height: 32, borderRadius: '50%', background: c,
                          border: playerColor === c ? '3px solid #fff' : '2px solid rgba(255,255,255,0.2)',
                          cursor: 'pointer', transition: 'transform 0.15s',
                          transform: playerColor === c ? 'scale(1.15)' : 'scale(1)',
                        }}
                      />
                    ))}
                  </div>
                </div>

                {/* Buttons */}
                <div style={{ display: 'flex', gap: 10 }}>
                  <button
                    onClick={handleEnter}
                    disabled={!playerName.trim()}
                    style={{
                      flex: 1, padding: '12px 0',
                      background: playerName.trim() ? 'linear-gradient(135deg, #6366f1, #a855f7)' : 'rgba(99,102,241,0.3)',
                      color: '#fff', border: 'none', borderRadius: 10,
                      fontSize: 14, fontWeight: 700, cursor: playerName.trim() ? 'pointer' : 'not-allowed',
                      transition: 'opacity 0.2s',
                    }}
                  >
                    접속하기
                  </button>
                  <button
                    onClick={() => setShowEntry(false)}
                    style={{
                      padding: '12px 18px',
                      background: 'rgba(255,255,255,0.05)',
                      color: '#94a3b8', border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: 10, fontSize: 14, cursor: 'pointer',
                    }}
                  >
                    뒤로
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {mode === 'loading' && <LoadingScreen />}

      {/* 3D World */}
      {mode === '3d' && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1000, background: '#0a0a14' }}>
          <HomeScene
            onObjectClick={handleObjectClick}
            onExit={handleExit}
            playerName={playerName || '익명'}
            playerColor={playerColor}
          />

          {ActiveOverlay && (
            <div
              style={{
                position: 'absolute', inset: 0, zIndex: 200,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(3px)', padding: 24,
              }}
              onClick={e => { if (e.target === e.currentTarget) handleOverlayClose(); }}
            >
              <div style={{
                width: '100%', maxWidth: 860, maxHeight: '85vh',
                background: '#0d0d1f', border: '1px solid #2d2d4e',
                borderRadius: 16, overflow: 'hidden',
                display: 'flex', flexDirection: 'column',
                color: '#e2e8f0', boxShadow: '0 25px 80px rgba(0,0,0,0.8)',
              }}>
                <ActiveOverlay onClose={handleOverlayClose} />
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
