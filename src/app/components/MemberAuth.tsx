import { useState } from 'react';
import {
  MEMBER_LIST, type MemberId, isPasswordSet, setPassword, verifyPassword, loginSession,
} from '../../lib/members';

interface Props {
  onClose: () => void;
  onSuccess?: () => void;
}

/**
 * 멤버 로그인 모달 — 프로필 선택 후 비밀번호 입력.
 * 비밀번호가 아직 설정되지 않은 멤버는 최초 1회 설정.
 */
export function MemberAuth({ onClose, onSuccess }: Props) {
  const [selected, setSelected] = useState<MemberId | null>(null);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const pick = async (id: MemberId) => {
    setSelected(id);
    setErr('');
    setBusy(true);
    try {
      setNeedsSetup(!(await isPasswordSet(id)));
    } catch {
      setErr('연결에 실패했습니다. 잠시 후 다시 시도하세요');
    } finally {
      setBusy(false);
    }
  };

  const submit = async () => {
    if (!selected || !pw || busy) return;
    setBusy(true);
    setErr('');
    try {
      if (needsSetup) {
        if (pw.length < 4) { setErr('4자 이상 입력하세요'); return; }
        if (pw !== pw2) { setErr('비밀번호가 서로 다릅니다'); return; }
        await setPassword(selected, pw);
      } else if (!(await verifyPassword(selected, pw))) {
        setErr('비밀번호가 올바르지 않습니다');
        return;
      }
      loginSession(selected);
      onSuccess?.();
      onClose();
    } catch {
      setErr('오류가 발생했습니다. 다시 시도하세요');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm px-4" onClick={onClose}>
      <div
        className="w-full max-w-sm bg-[var(--paper)] border border-[var(--line)] p-8"
        onClick={e => e.stopPropagation()}
      >
        <p className="font-mono text-[11px] tracking-[0.2em] text-[var(--sub)] mb-1">→ LOGIN</p>
        <h2 className="text-xl font-semibold tracking-tight text-[var(--ink)] mb-6">멤버 로그인</h2>

        <div className="grid grid-cols-2 gap-3 mb-6">
          {MEMBER_LIST.map(m => (
            <button
              key={m.id}
              onClick={() => pick(m.id)}
              className={`flex flex-col items-center gap-2 border p-4 transition-colors ${
                selected === m.id
                  ? 'border-[var(--ink)] bg-white'
                  : 'border-[var(--line)] hover:border-[var(--ink)]'
              }`}
            >
              <img
                src={m.imageUrl}
                alt={m.name}
                className="w-14 h-14 rounded-full object-cover"
                style={{ border: `2px solid ${selected === m.id ? m.color : 'transparent'}` }}
              />
              <span className="text-sm font-medium text-[var(--ink)]">{m.name}</span>
            </button>
          ))}
        </div>

        {selected && (
          <div className="space-y-2 mb-4">
            <input
              type="password"
              value={pw}
              onChange={e => setPw(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && submit()}
              placeholder={needsSetup ? '사용할 비밀번호 (최초 설정)' : '비밀번호'}
              className="ds-input"
              autoFocus
            />
            {needsSetup && (
              <input
                type="password"
                value={pw2}
                onChange={e => setPw2(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && submit()}
                placeholder="비밀번호 확인"
                className="ds-input"
              />
            )}
            {needsSetup && (
              <p className="text-xs text-[var(--sub)]">최초 로그인 시 비밀번호를 설정합니다</p>
            )}
          </div>
        )}

        {err && <p className="text-xs text-[#d4183d] mb-3">{err}</p>}

        <div className="flex gap-2">
          <button onClick={submit} disabled={!selected || !pw || busy} className="ds-btn flex-1">
            {busy ? '확인 중…' : '확인'}
          </button>
          <button onClick={onClose} className="ds-btn-ghost">취소</button>
        </div>
      </div>
    </div>
  );
}
