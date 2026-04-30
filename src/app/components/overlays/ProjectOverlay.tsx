import { useState, useEffect } from 'react';
import { X, ExternalLink, ChevronLeft } from 'lucide-react';
import { useProjects, type Project } from '../../../lib/projects';

interface Props {
  onClose: () => void;
}

export function ProjectOverlay({ onClose }: Props) {
  const { projects, loading } = useProjects();
  const [selected,    setSelected]    = useState<Project | null>(null);
  const [imgIdx,      setImgIdx]      = useState(0);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  // ESC: 라이트박스만 닫기 (overlay 자체 닫기는 부모 시스템이 처리)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && lightboxUrl) setLightboxUrl(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxUrl]);

  // ── 라이트박스 (전체 화면 원본 보기) ─────────────────────────────────────────
  const lightbox = lightboxUrl ? (
    <div
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(0,0,0,0.93)',
        zIndex: 9999,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 16,
      }}
      onClick={() => setLightboxUrl(null)}>
      <button
        style={{
          position: 'absolute', top: 16, right: 16,
          width: 40, height: 40, borderRadius: '50%',
          background: 'rgba(255,255,255,0.12)', border: 'none',
          color: '#fff', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}
        onClick={() => setLightboxUrl(null)}>
        <X size={20} />
      </button>
      <p style={{ position: 'absolute', bottom: 16, left: '50%', transform: 'translateX(-50%)', color: 'rgba(255,255,255,0.35)', fontSize: 12, whiteSpace: 'nowrap' }}>
        ESC 또는 클릭으로 닫기
      </p>
      <img
        src={lightboxUrl}
        alt=""
        style={{ maxWidth: '100%', maxHeight: '85vh', objectFit: 'contain', borderRadius: 8 }}
        onClick={e => e.stopPropagation()}
      />
    </div>
  ) : null;

  // ── 상세 뷰 ───────────────────────────────────────────────────────────────────
  if (selected) {
    return (
      <>
        {lightbox}
        <div className="overlay-panel">
          <div className="overlay-header">
            <button
              onClick={() => { setSelected(null); setLightboxUrl(null); }}
              style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#94a3b8', fontSize: 14, background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
              <ChevronLeft size={16} />목록으로
            </button>
            <button onClick={onClose} className="overlay-close-btn"><X size={20} /></button>
          </div>

          <div style={{ overflowY: 'auto', flex: 1 }}>
            {/* 이미지 캐러셀 (클릭 → 라이트박스) */}
            {selected.imageUrls.length > 0 && (
              <div style={{ position: 'relative' }}>
                <img
                  src={selected.imageUrls[imgIdx]}
                  alt={selected.title}
                  style={{ width: '100%', height: 200, objectFit: 'cover', display: 'block', cursor: 'zoom-in' }}
                  title="클릭하면 크게 볼 수 있습니다"
                  onClick={() => setLightboxUrl(selected.imageUrls[imgIdx])}
                />
                {/* 확대 힌트 */}
                <span style={{ position: 'absolute', bottom: 8, right: 8, fontSize: 11, color: 'rgba(255,255,255,0.55)', background: 'rgba(0,0,0,0.35)', borderRadius: 4, padding: '2px 6px', pointerEvents: 'none' }}>
                  클릭하면 크게 보기
                </span>
                {selected.imageUrls.length > 1 && (
                  <>
                    <button
                      onClick={() => setImgIdx(i => (i - 1 + selected.imageUrls.length) % selected.imageUrls.length)}
                      style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', width: 28, height: 28, borderRadius: '50%', background: 'rgba(0,0,0,0.55)', border: 'none', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <ChevronLeft size={14} />
                    </button>
                    <button
                      onClick={() => setImgIdx(i => (i + 1) % selected.imageUrls.length)}
                      style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', width: 28, height: 28, borderRadius: '50%', background: 'rgba(0,0,0,0.55)', border: 'none', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <ChevronLeft size={14} style={{ transform: 'rotate(180deg)' }} />
                    </button>
                    <div style={{ position: 'absolute', bottom: 8, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 5 }}>
                      {selected.imageUrls.map((_, i) => (
                        <button
                          key={i}
                          onClick={() => setImgIdx(i)}
                          style={{ width: 7, height: 7, borderRadius: '50%', background: i === imgIdx ? '#fff' : 'rgba(255,255,255,0.35)', border: 'none', cursor: 'pointer', padding: 0 }}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* 썸네일 스트립 (2장 이상) */}
            {selected.imageUrls.length > 1 && (
              <div style={{ display: 'flex', gap: 6, overflowX: 'auto', padding: '8px 16px' }}>
                {selected.imageUrls.map((url, i) => (
                  <img
                    key={i}
                    src={url}
                    alt={`img-${i + 1}`}
                    style={{
                      width: 52, height: 52, objectFit: 'cover', borderRadius: 6,
                      flexShrink: 0, cursor: 'zoom-in',
                      opacity: i === imgIdx ? 1 : 0.5,
                      outline: i === imgIdx ? '2px solid #6366f1' : 'none',
                    }}
                    onClick={() => { setImgIdx(i); setLightboxUrl(url); }}
                  />
                ))}
              </div>
            )}

            {/* 본문 */}
            <div style={{ padding: '20px 24px' }}>
              <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 6 }}>{selected.title}</h2>
              <p style={{ color: '#555', fontSize: 12, marginBottom: 14 }}>
                {new Date(selected.createdAt).toLocaleDateString('ko-KR')}
              </p>

              {selected.summary && (
                <p style={{ color: '#94a3b8', fontSize: 14, lineHeight: 1.6, marginBottom: 14 }}>
                  {selected.summary}
                </p>
              )}

              {selected.content && (
                <p style={{ color: '#64748b', fontSize: 13, lineHeight: 1.75, whiteSpace: 'pre-wrap', borderTop: '1px solid #1e1e3a', paddingTop: 14, marginBottom: 14 }}>
                  {selected.content}
                </p>
              )}

              {selected.links.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, borderTop: '1px solid #1e1e3a', paddingTop: 14 }}>
                  {selected.links.map((link, i) => (
                    <a key={i} href={link} target="_blank" rel="noreferrer"
                      style={{ color: '#6366f1', fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 4, textDecoration: 'none' }}>
                      <ExternalLink size={12} />
                      {selected.links.length > 1 ? `링크 ${i + 1}` : '바로가기'}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </>
    );
  }

  // ── 목록 뷰 ───────────────────────────────────────────────────────────────────
  return (
    <>
      {lightbox}
      <div className="overlay-panel">
        <div className="overlay-header">
          <h2 style={{ fontSize: 22, fontWeight: 600 }}>프로젝트</h2>
          <button onClick={onClose} className="overlay-close-btn"><X size={20} /></button>
        </div>

        <div style={{ padding: '16px 24px', overflowY: 'auto', flex: 1 }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: '#555' }}>불러오는 중...</div>
          ) : projects.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: '#555' }}>프로젝트가 없습니다</div>
          ) : (
            projects.map((p, i) => (
              <div
                key={p.id}
                style={{
                  padding: '18px 0',
                  borderBottom: i < projects.length - 1 ? '1px solid #1e1e3a' : 'none',
                  display: 'flex', gap: 16, alignItems: 'flex-start',
                  cursor: 'pointer',
                }}
                onClick={() => { setSelected(p); setImgIdx(0); }}>
                {p.imageUrls[0] && (
                  <img src={p.imageUrls[0]} alt={p.title}
                    style={{ width: 60, height: 60, objectFit: 'cover', borderRadius: 8, flexShrink: 0 }} />
                )}
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 5 }}>{p.title}</h3>
                  <p style={{ color: '#94a3b8', fontSize: 13, lineHeight: 1.5, marginBottom: 6 }}>
                    {p.summary}
                  </p>
                  {p.links.length > 0 && (
                    <span style={{ color: '#6366f1', fontSize: 12 }}>{p.links.length}개 링크</span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
}
