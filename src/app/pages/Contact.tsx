import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Phone, MapPin, CheckCircle } from 'lucide-react';
import { addContactMessage } from '../../lib/contact';

const CONTACT_INFO = [
  { icon: Mail,    label: '이메일', value: 'dhlee9255@naver.com' },
  { icon: Phone,   label: '전화',   value: '010-5920-1817' },
  { icon: MapPin,  label: '주소',   value: '서울특별시 관악구' },
];

export function Contact() {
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
      setTimeout(() => setSent(false), 4000);
    } catch { /* logged */ }
    finally { setSending(false); }
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-20">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-16">
        <p className="text-xs font-semibold tracking-widest text-[var(--accent)] mb-3">CONTACT</p>
        <h1 className="text-5xl font-bold tracking-tight">연락하기</h1>
      </motion.div>

      <div className="grid md:grid-cols-5 gap-16">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="md:col-span-2">
          <p className="text-sm text-[var(--sub)] leading-relaxed mb-10">
            프로젝트 협업이나 궁금한 점이 있으시면 언제든 연락주세요.
          </p>
          <div className="space-y-6">
            {CONTACT_INFO.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-4">
                <div className="w-10 h-10 bg-[var(--panel)] rounded-xl flex items-center justify-center shrink-0">
                  <Icon size={16} className="text-[var(--accent)]" />
                </div>
                <div>
                  <p className="text-xs text-[var(--sub)] mb-0.5">{label}</p>
                  <p className="text-sm font-medium text-[var(--ink)]">{value}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="md:col-span-3">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[var(--sub)] mb-1.5">이름</label>
                <input type="text" value={name} onChange={e => setName(e.target.value)} required placeholder="홍길동"
                  className="w-full px-4 py-3 border border-[var(--line)] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)] transition-shadow" />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--sub)] mb-1.5">이메일</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="hello@example.com"
                  className="w-full px-4 py-3 border border-[var(--line)] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)] transition-shadow" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--sub)] mb-1.5">메시지</label>
              <textarea value={message} onChange={e => setMessage(e.target.value)} required rows={7} placeholder="메시지를 입력하세요..."
                className="w-full px-4 py-3 border border-[var(--line)] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)] resize-none transition-shadow" />
            </div>
            <button type="submit" disabled={sending}
              className="w-full py-3.5 bg-[var(--ink)] text-white font-medium rounded-lg hover:bg-[var(--accent)] transition-colors disabled:opacity-50">
              {sending ? '전송 중...' : '전송하기'}
            </button>
          </form>

          <AnimatePresence>
            {sent && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="mt-4 p-4 bg-green-50 border border-green-100 rounded-xl flex items-center gap-3">
                <CheckCircle size={18} className="text-green-500 shrink-0" />
                <p className="text-sm text-green-700 font-medium">메시지가 성공적으로 전송되었습니다!</p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
