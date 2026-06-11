import { useState } from 'react';
import { dataStore } from '../store/dataStore';
import type { AdminKey } from '../types';

interface Props {
  onSuccess: (pw: string) => void;
  onCancel: () => void;
}

const s: React.CSSProperties = {
  width: '100%', padding: '9px 12px',
  background: '#fff', border: '1px solid var(--line)',
  color: 'var(--ink)', borderRadius: 0, fontSize: 14,
  marginBottom: 8,
};

export function AdminAuth({ onSuccess, onCancel }: Props) {
  const anySet = dataStore.isAdminPasswordSet('sangheon') || dataStore.isAdminPasswordSet('donghyeon');
  const [mode, setMode] = useState<'verify' | 'setup'>(anySet ? 'verify' : 'setup');
  const [adminKey, setAdminKey] = useState<AdminKey>('sangheon');
  const [pw, setPw]   = useState('');
  const [pw2, setPw2] = useState('');
  const [err, setErr] = useState('');

  const handleVerify = () => {
    if (!dataStore.verifyAnyAdminPassword(pw)) {
      setErr('비밀번호가 올바르지 않습니다');
      return;
    }
    onSuccess(pw);
  };

  const handleSetup = () => {
    if (pw.length < 4)  { setErr('4자 이상 입력해주세요'); return; }
    if (pw !== pw2)     { setErr('비밀번호가 일치하지 않습니다'); return; }
    dataStore.setAdminPassword(adminKey, pw);
    onSuccess(pw);
  };

  return (
    <div className="pw-modal-bg">
      <div className="pw-modal" style={{ width: 360 }}>
        {mode === 'setup' ? (
          <>
            <h3 style={{ fontWeight: 700, marginBottom: 6 }}>관리자 비밀번호 설정</h3>
            <p style={{ fontSize: 13, color: '#94a3b8', marginBottom: 16 }}>
              처음 사용하는 경우 비밀번호를 설정해주세요
            </p>

            <p style={{ fontSize: 12, color: '#94a3b8', marginBottom: 6 }}>관리자 선택</p>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              {(['sangheon', 'donghyeon'] as AdminKey[]).map(k => (
                <button
                  key={k}
                  onClick={() => setAdminKey(k)}
                  style={{
                    flex: 1, padding: '7px 0',
                    background: adminKey === k ? '#6366f1' : 'transparent',
                    border: `1px solid ${adminKey === k ? '#6366f1' : '#2d2d4e'}`,
                    color: adminKey === k ? '#fff' : '#94a3b8',
                    borderRadius: 8, cursor: 'pointer', fontSize: 13,
                  }}
                >
                  {k === 'sangheon' ? '이상헌' : '이동현'}
                </button>
              ))}
            </div>

            <input type="password" value={pw}  onChange={e => { setPw(e.target.value); setErr(''); }}  placeholder="새 비밀번호 (4자 이상)" autoFocus style={s} />
            <input type="password" value={pw2} onChange={e => { setPw2(e.target.value); setErr(''); }} placeholder="비밀번호 확인" onKeyDown={e => e.key === 'Enter' && handleSetup()} style={s} />

            {err && <p style={{ color: '#f87171', fontSize: 13, marginBottom: 8 }}>{err}</p>}

            <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
              <button onClick={handleSetup} className="overlay-btn-primary" style={{ flex: 1 }}>설정하기</button>
              <button onClick={onCancel}    className="overlay-btn-secondary" style={{ flex: 1 }}>취소</button>
            </div>
            {anySet && (
              <button onClick={() => { setMode('verify'); setErr(''); setPw(''); }} style={{ marginTop: 10, background: 'transparent', border: 'none', color: '#6366f1', cursor: 'pointer', fontSize: 13, width: '100%' }}>
                이미 설정된 비밀번호로 인증하기
              </button>
            )}
          </>
        ) : (
          <>
            <h3 style={{ fontWeight: 700, marginBottom: 16 }}>관리자 비밀번호 입력</h3>
            <input type="password" value={pw} onChange={e => { setPw(e.target.value); setErr(''); }} onKeyDown={e => e.key === 'Enter' && handleVerify()} placeholder="비밀번호" autoFocus style={s} />
            {err && <p style={{ color: '#f87171', fontSize: 13, marginBottom: 8 }}>{err}</p>}
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={handleVerify} className="overlay-btn-primary"   style={{ flex: 1 }}>확인</button>
              <button onClick={onCancel}     className="overlay-btn-secondary" style={{ flex: 1 }}>취소</button>
            </div>
            <button onClick={() => { setMode('setup'); setErr(''); setPw(''); setPw2(''); }} style={{ marginTop: 10, background: 'transparent', border: 'none', color: '#555', cursor: 'pointer', fontSize: 12, width: '100%' }}>
              비밀번호를 잊으셨나요? 새로 설정하기
            </button>
          </>
        )}
      </div>
    </div>
  );
}
