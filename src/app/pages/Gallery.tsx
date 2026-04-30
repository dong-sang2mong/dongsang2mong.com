import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Image } from 'lucide-react';
import { useGallery, type GalleryItem } from '../../lib/gallery';

export function Gallery() {
  const { items, loading } = useGallery();
  const [selected, setSelected] = useState<GalleryItem | null>(null);

  return (
    <div className="max-w-6xl mx-auto px-6 py-20 w-full">

      {/* About 페이지와 동일한 hero 구조 */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-14">
        <p className="text-xs font-semibold tracking-widest text-indigo-500 mb-3">GALLERY</p>
        <h1 className="text-5xl font-bold tracking-tight mb-5">갤러리</h1>
        <p className="text-zinc-500 text-lg max-w-xl">함께한 순간들을 담았습니다.</p>
      </motion.div>

      {loading ? (
        <p className="text-zinc-400 text-sm">불러오는 중...</p>
      ) : items.length === 0 ? (
        <div className="text-zinc-300">
          <Image size={40} strokeWidth={1} className="mb-3" />
          <p className="text-sm">업로드된 사진이 없습니다</p>
        </div>
      ) : (
        <div className="columns-2 md:columns-3 gap-4 space-y-4">
          {items.map((item, i) => (
            <motion.div key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
              className="relative group cursor-pointer break-inside-avoid rounded-xl overflow-hidden"
              onClick={() => setSelected(item)}>
              <img src={item.imageUrl} alt={item.title} className="w-full object-cover" />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-all duration-200 rounded-xl">
                <div className="absolute inset-0 flex flex-col justify-end p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <p className="text-white text-sm font-semibold">{item.title}</p>
                  {item.description && <p className="text-white/70 text-xs mt-0.5">{item.description}</p>}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {selected && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-6"
            onClick={() => setSelected(null)}>
            <motion.div initial={{ scale: 0.96, y: 8 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.96 }}
              className="bg-white rounded-2xl overflow-hidden max-w-2xl w-full shadow-2xl"
              onClick={e => e.stopPropagation()}>
              <img src={selected.imageUrl} alt={selected.title} className="w-full max-h-96 object-cover" />
              <div className="p-6 flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-lg mb-1">{selected.title}</h3>
                  {selected.description && <p className="text-zinc-500 text-sm mb-2">{selected.description}</p>}
                  <p className="text-zinc-400 text-xs">{new Date(selected.createdAt).toLocaleDateString('ko-KR')}</p>
                </div>
                <button onClick={() => setSelected(null)} className="p-2 hover:bg-zinc-100 rounded-lg transition-colors">
                  <X size={18} className="text-zinc-500" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
