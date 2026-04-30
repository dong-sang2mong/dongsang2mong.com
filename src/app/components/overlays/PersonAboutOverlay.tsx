import { X } from 'lucide-react';
import { teamMembers } from '../../data/aboutData';

type PersonKey = 'sangheon' | 'donghyeon';

interface Props {
  person: PersonKey;
  onClose: () => void;
}

const NAME_MAP: Record<PersonKey, string> = {
  sangheon:  '이상헌',
  donghyeon: '이동현',
};

const ACCENT: Record<PersonKey, string> = {
  sangheon:  '#a5b4fc',
  donghyeon: '#f9a8d4',
};

export function PersonAboutOverlay({ person, onClose }: Props) {
  const member = teamMembers.find(m => m.name === NAME_MAP[person]);
  const accent = ACCENT[person];

  if (!member) return null;

  return (
    <div className="overlay-panel">
      <div className="overlay-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 10, height: 10, borderRadius: '50%', background: accent }} />
          <h2 style={{ fontSize: 22, fontWeight: 600 }}>{member.name}</h2>
          <span style={{ color: '#555', fontSize: 13 }}>{member.role}</span>
        </div>
        <button onClick={onClose} className="overlay-close-btn"><X size={20} /></button>
      </div>

      <div style={{ padding: '28px 32px', overflowY: 'auto', flex: 1 }}>

        {/* 프로필 영역 */}
        <div style={{ display: 'flex', gap: 24, marginBottom: 28 }}>
          {/* 세로형 사진 */}
          <div style={{
            width: 100,
            aspectRatio: '3/4',
            borderRadius: 12,
            overflow: 'hidden',
            flexShrink: 0,
            background: `linear-gradient(135deg, ${accent}22, ${accent}44)`,
            border: `1px solid ${accent}44`,
          }}>
            <img
              src={member.imageUrl}
              alt={member.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
            />
          </div>

          {/* 이름 · 역할 · 키워드 */}
          <div style={{ flex: 1 }}>
            <h3 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4, color: accent }}>
              {member.name}
            </h3>
            <p style={{ color: '#555', fontSize: 13, marginBottom: 14 }}>
              {member.role} · 동상이몽
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {member.keywords.map(kw => (
                <span
                  key={kw}
                  style={{
                    padding: '3px 10px',
                    background: `${accent}18`,
                    border: `1px solid ${accent}44`,
                    borderRadius: 999,
                    fontSize: 11,
                    color: accent,
                  }}
                >
                  {kw}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* 구분선 */}
        <div style={{ height: 1, background: '#1e1e3a', marginBottom: 22 }} />

        {/* 소개 */}
        <div>
          <h4 style={{ fontSize: 13, fontWeight: 600, marginBottom: 12, color: '#6366f1', letterSpacing: '0.08em' }}>
            ABOUT
          </h4>
          <p style={{ color: '#94a3b8', fontSize: 14, lineHeight: 1.85, whiteSpace: 'pre-wrap' }}>
            {member.description}
          </p>
        </div>

      </div>
    </div>
  );
}
