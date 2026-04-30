import { useState } from 'react';
import { X, Send, Trash2 } from 'lucide-react';
import { useGuestbook, addGuestbook, deleteGuestbook } from '../../../lib/guestbook';

interface Props {
  onClose: () => void;
}

const BG_COLORS = [
  '#1a1a2e', '#162032', '#1a2a1a', '#2a1a1a', '#1a1a2e',
  '#1e1b2e', '#1a2020', '#201a1a', '#1a201e', '#201e1a',
];

export function GuestBookOverlay({ onClose }: Props) {
  const { entries, loading } = useGuestbook();
  const [nickname, setNickname] = useState('');
  const [message,  setMessage]  = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || submitting) return;
    setSubmitting(true);
    try {
      await addGuestbook(nickname, message);
      setNickname('');
      setMessage('');
      setSubmitted(true);
      setTimeout(() => setSubmitted(false), 2000);
    } catch {
      // error already logged inside addGuestbook
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteGuestbook(id);
    } catch {
      // error already logged inside deleteGuestbook
    }
  };

  return (
    <div className="overlay-panel">
      <div className="overlay-header">
        <h2 style={{ fontSize: 22, fontWeight: 600 }}>방명록</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ color: '#555', fontSize: 13 }}>3D 공간 전용</span>
          <button onClick={onClose} className="overlay-close-btn"><X size={20} /></button>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', height: 0, flex: 1, overflow: 'hidden' }}>
        {/* Messages */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 24px' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: '#555' }}>불러오는 중...</div>
          ) : entries.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: '#555' }}>
              첫 번째 방명록을 남겨보세요!
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
              {entries.map((entry, i) => (
                <div
                  key={entry.id}
                  style={{
                    background: BG_COLORS[i % BG_COLORS.length],
                    border: '1px solid #2d2d4e',
                    borderRadius: 12,
                    padding: '14px 16px',
                    position: 'relative',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span style={{ fontWeight: 600, fontSize: 14, color: '#a5b4fc' }}>{entry.nickname}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 11, color: '#555' }}>
                        {new Date(entry.createdAt).toLocaleDateString('ko-KR')}
                      </span>
                      <button
                        onClick={() => handleDelete(entry.id)}
                        style={{
                          background: 'none', border: 'none', cursor: 'pointer',
                          color: '#444', padding: 2, lineHeight: 0,
                          transition: 'color 0.15s',
                        }}
                        onMouseEnter={e => (e.currentTarget.style.color = '#ef4444')}
                        onMouseLeave={e => (e.currentTarget.style.color = '#444')}
                        title="삭제"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                  <p style={{ color: '#cbd5e1', fontSize: 13, lineHeight: 1.6, wordBreak: 'break-word' }}>
                    {entry.message}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Input form */}
        <form
          onSubmit={handleSubmit}
          style={{ borderTop: '1px solid #1e1e3a', padding: '16px 24px', display: 'flex', gap: 10, alignItems: 'flex-end' }}
        >
          <div style={{ flex: 1 }}>
            <input
              type="text"
              value={nickname}
              onChange={e => setNickname(e.target.value)}
              placeholder="닉네임 (선택사항)"
              maxLength={20}
              style={{ width: '100%', padding: '8px 12px', background: '#0f0f1a', border: '1px solid #2d2d4e', color: '#e2e8f0', borderRadius: 8, fontSize: 13, marginBottom: 6 }}
            />
            <textarea
              value={message}
              onChange={e => setMessage(e.target.value)}
              placeholder="방문 메시지를 남겨주세요 (최대 200자)"
              maxLength={200}
              rows={2}
              required
              style={{ width: '100%', padding: '8px 12px', background: '#0f0f1a', border: '1px solid #2d2d4e', color: '#e2e8f0', borderRadius: 8, fontSize: 13, resize: 'none' }}
            />
            <p style={{ fontSize: 11, color: '#555', textAlign: 'right', marginTop: 2 }}>{message.length}/200</p>
          </div>
          <button
            type="submit"
            disabled={!message.trim() || submitting}
            style={{
              padding: '10px 16px',
              background: message.trim() && !submitting ? '#6366f1' : '#2d2d4e',
              color: '#fff',
              border: 'none',
              borderRadius: 8,
              cursor: message.trim() && !submitting ? 'pointer' : 'not-allowed',
              marginBottom: 20,
              transition: 'background 0.2s',
            }}
          >
            <Send size={16} />
          </button>
        </form>

        {submitted && (
          <div style={{ position: 'absolute', bottom: 80, left: '50%', transform: 'translateX(-50%)', background: '#14532d', color: '#4ade80', padding: '8px 20px', borderRadius: 99, fontSize: 13 }}>
            방명록이 등록되었습니다!
          </div>
        )}
      </div>
    </div>
  );
}
