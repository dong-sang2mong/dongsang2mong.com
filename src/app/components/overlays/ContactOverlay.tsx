import { useState } from 'react';
import { X, CheckCircle } from 'lucide-react';
import { addContactMessage } from '../../../lib/contact';

interface Props {
  onClose: () => void;
}

export function ContactOverlay({ onClose }: Props) {
  const [name,    setName]    = useState('');
  const [email,   setEmail]   = useState('');
  const [message, setMessage] = useState('');
  const [sent,    setSent]    = useState(false);
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim() || sending) return;
    setSending(true);
    try {
      await addContactMessage({ name, email, message });
      setName(''); setEmail(''); setMessage('');
      setSent(true);
      setTimeout(() => setSent(false), 3000);
    } catch { /* logged */ }
    finally { setSending(false); }
  };

  return (
    <div className="overlay-panel">
      <div className="overlay-header">
        <h2 style={{ fontSize: 22, fontWeight: 600 }}>연락하기</h2>
        <button onClick={onClose} className="overlay-close-btn"><X size={20} /></button>
      </div>

      <div style={{ padding: '24px 32px', overflowY: 'auto', flex: 1 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: 40 }}>
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 20, color: '#6366f1' }}>연락처 정보</h3>
            {[
              { label: '이메일', value: 'dhlee9255@naver.com' },
              { label: '전화',   value: '010-6641-9255' },
              { label: '주소',   value: '서울특별시 관악구' },
            ].map(({ label, value }) => (
              <div key={label} style={{ marginBottom: 16 }}>
                <p style={{ fontSize: 12, color: '#555', marginBottom: 4 }}>{label}</p>
                <p style={{ color: '#e2e8f0', fontSize: 14 }}>{value}</p>
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit}>
            <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 20, color: '#6366f1' }}>메시지 전송</h3>
            {([
              { label: '이름',   value: name,  onChange: setName,  type: 'text',  ph: '이름을 입력하세요' },
              { label: '이메일', value: email, onChange: setEmail, type: 'email', ph: '이메일을 입력하세요' },
            ] as const).map(f => (
              <div key={f.label} style={{ marginBottom: 12 }}>
                <label style={{ fontSize: 12, color: '#94a3b8', display: 'block', marginBottom: 4 }}>{f.label}</label>
                <input type={f.type} value={f.value} onChange={e => f.onChange(e.target.value)} placeholder={f.ph} required
                  style={{ width: '100%', padding: '10px 12px', background: '#0f0f1a', border: '1px solid #2d2d4e', color: '#e2e8f0', borderRadius: 8, fontSize: 14 }} />
              </div>
            ))}
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 12, color: '#94a3b8', display: 'block', marginBottom: 4 }}>메시지</label>
              <textarea value={message} onChange={e => setMessage(e.target.value)} rows={5} placeholder="메시지를 입력하세요" required
                style={{ width: '100%', padding: '10px 12px', background: '#0f0f1a', border: '1px solid #2d2d4e', color: '#e2e8f0', borderRadius: 8, fontSize: 14, resize: 'none' }} />
            </div>
            <button type="submit" disabled={sending} className="overlay-btn-primary" style={{ width: '100%', opacity: sending ? 0.6 : 1 }}>
              {sending ? '전송 중...' : '전송하기'}
            </button>

            {sent && (
              <div style={{ marginTop: 12, padding: '10px 16px', background: '#14532d', borderRadius: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckCircle size={16} color="#4ade80" />
                <span style={{ color: '#4ade80', fontSize: 13 }}>메시지가 전송되었습니다!</span>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
