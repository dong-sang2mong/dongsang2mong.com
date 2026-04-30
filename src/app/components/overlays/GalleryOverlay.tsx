import { useState } from 'react';
import { X, Image } from 'lucide-react';
import { useGallery, type GalleryItem } from '../../../lib/gallery';

interface Props {
  onClose: () => void;
}

export function GalleryOverlay({ onClose }: Props) {
  const { items, loading } = useGallery();
  const [selected, setSelected] = useState<GalleryItem | null>(null);

  return (
    <div className="overlay-panel">
      <div className="overlay-header">
        <h2 style={{ fontSize: 22, fontWeight: 600 }}>갤러리</h2>
        <button onClick={onClose} className="overlay-close-btn"><X size={20} /></button>
      </div>

      <div style={{ padding: '16px 24px', overflowY: 'auto', flex: 1 }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#555' }}>불러오는 중...</div>
        ) : items.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#555', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            <Image size={36} strokeWidth={1} />
            <span>업로드된 이미지가 없습니다</span>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
            {items.map(item => (
              <div key={item.id}
                style={{ position: 'relative', cursor: 'pointer', borderRadius: 8, overflow: 'hidden', aspectRatio: '1', background: '#1a1a2e' }}
                onClick={() => setSelected(item)}>
                <img src={item.imageUrl} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <div
                  style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0)', transition: 'background 0.2s', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'rgba(0,0,0,0.5)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'rgba(0,0,0,0)')}
                >
                  <div style={{ padding: 8 }}>
                    <p style={{ color: '#fff', fontSize: 12, fontWeight: 600 }}>{item.title}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 상세 */}
      {selected && (
        <div className="pw-modal-bg" onClick={() => setSelected(null)}>
          <div style={{ background: '#12121f', borderRadius: 16, overflow: 'hidden', maxWidth: 560, width: '90%' }} onClick={e => e.stopPropagation()}>
            <img src={selected.imageUrl} alt={selected.title} style={{ width: '100%', maxHeight: 320, objectFit: 'cover' }} />
            <div style={{ padding: '14px 18px', display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <p style={{ fontWeight: 600 }}>{selected.title}</p>
                {selected.description && <p style={{ color: '#94a3b8', fontSize: 13, marginTop: 4 }}>{selected.description}</p>}
                <p style={{ color: '#555', fontSize: 12, marginTop: 4 }}>{new Date(selected.createdAt).toLocaleDateString('ko-KR')}</p>
              </div>
              <button onClick={() => setSelected(null)} className="overlay-close-btn"><X size={18} /></button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
