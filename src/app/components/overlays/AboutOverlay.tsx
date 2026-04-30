import { X } from 'lucide-react';
import { siteInfo, teamMembers } from '../../data/aboutData';

interface Props {
  onClose: () => void;
}

export function AboutOverlay({ onClose }: Props) {
  return (
    <div className="overlay-panel">
      <div className="overlay-header">
        <h2 style={{ fontSize: 22, fontWeight: 600 }}>동상이몽 소개</h2>
        <button onClick={onClose} className="overlay-close-btn"><X size={20} /></button>
      </div>

      <div style={{ overflowY: 'auto', flex: 1, padding: '28px 28px 40px' }}>

        {/* 전체 소개 */}
        <div style={{ marginBottom: 36 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 8 }}>
            <span style={{ fontSize: 26, fontWeight: 700, letterSpacing: '-0.5px' }}>{siteInfo.title}</span>
            <span style={{ fontSize: 16, color: '#555', fontWeight: 300 }}>{siteInfo.subtitle}</span>
          </div>
          <p style={{ fontSize: 14, color: '#6366f1', fontWeight: 500, marginBottom: 16 }}>{siteInfo.tagline}</p>
          {siteInfo.description.split('\n\n').map((para, i) => (
            <p key={i} style={{ fontSize: 14, color: '#94a3b8', lineHeight: 1.85, marginBottom: 10 }}>
              {para}
            </p>
          ))}
        </div>

        {/* 구분선 */}
        <div style={{ height: 1, background: '#1e1e3a', marginBottom: 32 }} />

        {/* Team */}
        <p style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.12em', color: '#6366f1', marginBottom: 20 }}>TEAM</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {teamMembers.map(m => (
            <div
              key={m.name}
              style={{
                background: '#1a1a2e',
                border: '1px solid #2d2d4e',
                borderRadius: 14,
                overflow: 'hidden',
                display: 'flex',
                gap: 0,
              }}
            >
              {/* 세로형 사진 */}
              <div
                style={{
                  width: 100,
                  flexShrink: 0,
                  background: m.name === '이상헌' ? '#1e1e40' : '#1e1a3a',
                  overflow: 'hidden',
                }}
              >
                <img
                  src={m.imageUrl}
                  alt={m.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                />
              </div>

              {/* 정보 */}
              <div style={{ padding: '18px 20px', flex: 1 }}>
                <p style={{ fontSize: 17, fontWeight: 700, marginBottom: 3 }}>{m.name}</p>
                <p style={{ fontSize: 13, color: '#6366f1', fontWeight: 500, marginBottom: 10 }}>{m.role}</p>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
                  {m.keywords.map(kw => (
                    <span
                      key={kw}
                      style={{
                        padding: '2px 10px',
                        background: '#2d2d4e',
                        borderRadius: 999,
                        fontSize: 11,
                        color: '#94a3b8',
                      }}
                    >
                      {kw}
                    </span>
                  ))}
                </div>

                <p style={{ fontSize: 13, color: '#94a3b8', lineHeight: 1.75 }}>{m.description}</p>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
