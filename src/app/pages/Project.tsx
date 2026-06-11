import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ExternalLink, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useProjects, type Project } from '../../lib/projects';

export function Project() {
  const { projects, loading } = useProjects();
  const [selected,    setSelected]    = useState<Project | null>(null);
  const [imgIdx,      setImgIdx]      = useState(0);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  const openDetail  = (p: Project) => { setSelected(p); setImgIdx(0); };
  const closeDetail = () => { setSelected(null); setLightboxUrl(null); };

  // ESC: 라이트박스 → 상세 모달 순서로 닫기
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (lightboxUrl) { setLightboxUrl(null); return; }
      if (selected)    { closeDetail();         return; }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxUrl, selected]);

  const prevImg = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!selected) return;
    setImgIdx(i => (i - 1 + selected.imageUrls.length) % selected.imageUrls.length);
  };
  const nextImg = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!selected) return;
    setImgIdx(i => (i + 1) % selected.imageUrls.length);
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-20 w-full">

      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-16">
        <p className="text-xs font-semibold tracking-widest text-[var(--accent)] mb-3">WORK</p>
        <h1 className="text-5xl font-bold tracking-tight mb-5">프로젝트</h1>
      </motion.div>

      {loading ? (
        <p className="text-[var(--sub)] text-sm">불러오는 중...</p>
      ) : projects.length === 0 ? (
        <p className="text-[var(--sub)] text-sm">등록된 프로젝트가 없습니다</p>
      ) : (
        <div>
          {projects.map((p, i) => (
            <motion.div key={p.id}
              initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
              className="flex items-start gap-6 py-8 border-b border-[var(--line)] cursor-pointer group hover:bg-[var(--panel)] -mx-4 px-4 rounded-xl transition-colors"
              onClick={() => openDetail(p)}>
              {p.imageUrls[0] && (
                <img src={p.imageUrls[0]} alt={p.title} className="w-24 h-24 object-cover rounded-xl shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <h2 className="text-xl font-semibold tracking-tight mb-2 group-hover:text-[var(--accent)] transition-colors">{p.title}</h2>
                <p className="text-[var(--sub)] leading-relaxed text-sm mb-3 line-clamp-2">{p.summary}</p>
                {p.links.length > 0 && (
                  <span className="inline-flex items-center gap-1 text-xs text-[var(--accent)]">
                    <ExternalLink size={11} />{p.links.length}개 링크
                  </span>
                )}
              </div>
              <span className="text-xs text-[var(--sub)] shrink-0 mt-1">
                {new Date(p.createdAt).toLocaleDateString('ko-KR')}
              </span>
            </motion.div>
          ))}
        </div>
      )}

      {/* ── 상세 모달 ── */}
      <AnimatePresence>
        {selected && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-6"
            onClick={closeDetail}>
            <motion.div initial={{ scale: 0.96, y: 12 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.96 }}
              className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl max-h-[90vh] overflow-y-auto"
              onClick={e => e.stopPropagation()}>

              {/* 이미지 캐러셀 (클릭 → 라이트박스) */}
              {selected.imageUrls.length > 0 && (
                <div className="relative">
                  <img
                    src={selected.imageUrls[imgIdx]}
                    alt={selected.title}
                    className="w-full h-72 object-cover rounded-t-2xl cursor-zoom-in"
                    onClick={e => { e.stopPropagation(); setLightboxUrl(selected.imageUrls[imgIdx]); }}
                    title="클릭하면 크게 볼 수 있습니다"
                  />
                  {selected.imageUrls.length > 1 && (
                    <>
                      <button onClick={prevImg}
                        className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/50 rounded-full flex items-center justify-center text-white hover:bg-black/70 transition-colors">
                        <ChevronLeft size={16} />
                      </button>
                      <button onClick={nextImg}
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/50 rounded-full flex items-center justify-center text-white hover:bg-black/70 transition-colors">
                        <ChevronRight size={16} />
                      </button>
                      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                        {selected.imageUrls.map((_, i) => (
                          <button key={i}
                            onClick={e => { e.stopPropagation(); setImgIdx(i); }}
                            className={`w-2 h-2 rounded-full transition-colors ${i === imgIdx ? 'bg-white' : 'bg-white/40'}`} />
                        ))}
                      </div>
                    </>
                  )}
                  {/* 확대 힌트 */}
                  <span className="absolute bottom-3 right-3 text-[11px] text-white/60 bg-black/30 rounded px-1.5 py-0.5 pointer-events-none">
                    클릭하면 크게 보기
                  </span>
                </div>
              )}

              {/* 본문 */}
              <div className="p-8">
                <div className="flex justify-between items-start mb-5">
                  <div>
                    <h2 className="text-2xl font-bold mb-1">{selected.title}</h2>
                    <p className="text-[var(--sub)] text-sm">{new Date(selected.createdAt).toLocaleDateString('ko-KR')}</p>
                  </div>
                  <button onClick={closeDetail} className="p-2 hover:bg-[var(--panel)] rounded-lg transition-colors">
                    <X size={18} className="text-[var(--sub)]" />
                  </button>
                </div>

                {selected.summary && (
                  <p className="text-[var(--ink)] font-medium leading-relaxed mb-5">{selected.summary}</p>
                )}

                {selected.content && (
                  <div className="text-[var(--ink)]/80 text-sm leading-relaxed whitespace-pre-wrap border-t border-[var(--line)] pt-5 mb-5">
                    {selected.content}
                  </div>
                )}

                {/* 이미지 썸네일 스트립 (이미지가 2장 이상일 때) */}
                {selected.imageUrls.length > 1 && (
                  <div className="flex gap-2 overflow-x-auto pb-2 mb-5 border-t border-[var(--line)] pt-5">
                    {selected.imageUrls.map((url, i) => (
                      <img
                        key={i}
                        src={url}
                        alt={`image-${i + 1}`}
                        className={`w-20 h-20 object-cover rounded-lg shrink-0 cursor-zoom-in transition-all
                          ${i === imgIdx ? 'ring-2 ring-[var(--accent)] opacity-100' : 'opacity-60 hover:opacity-100'}`}
                        onClick={() => { setImgIdx(i); setLightboxUrl(url); }}
                      />
                    ))}
                  </div>
                )}

                {selected.links.length > 0 && (
                  <div className="flex flex-wrap gap-3 border-t border-[var(--line)] pt-4">
                    {selected.links.map((link, i) => (
                      <a key={i} href={link} target="_blank" rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm text-[var(--accent)] hover:underline">
                        <ExternalLink size={13} />
                        {selected.links.length > 1 ? `링크 ${i + 1}` : '바로가기'}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── 라이트박스 (원본 비율로 전체 보기) ── */}
      <AnimatePresence>
        {lightboxUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/92 z-[60] flex items-center justify-center p-4"
            onClick={() => setLightboxUrl(null)}>
            <button
              className="absolute top-4 right-4 w-10 h-10 bg-white/10 rounded-full flex items-center justify-center text-white hover:bg-white/25 transition-colors z-10"
              onClick={() => setLightboxUrl(null)}>
              <X size={20} />
            </button>
            <p className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/40 text-xs">
              ESC 또는 클릭으로 닫기
            </p>
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1,    opacity: 1 }}
              exit={{ scale: 0.95,    opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="max-w-full max-h-full"
              onClick={e => e.stopPropagation()}>
              <img
                src={lightboxUrl}
                alt=""
                className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
