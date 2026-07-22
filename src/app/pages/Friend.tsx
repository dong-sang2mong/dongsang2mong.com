import { useState } from 'react';
import { format } from 'date-fns';
import { useTodayProgress, useCheers, sendCheer } from '../../lib/plannerFriend';
import { MEMBERS, useMember } from '../../lib/members';
import { MemberAuth } from '../components/MemberAuth';

const today = format(new Date(), 'yyyy-MM-dd');

export function Friend() {
  const member = useMember();
  const [showAuth, setShowAuth] = useState(false);

  return (
    <div className="max-w-3xl mx-auto px-6 py-16 w-full">
      <p className="ds-label mb-2">→ FRIEND</p>
      <h1 className="text-4xl font-bold tracking-tight mb-1">성현이의 합격 여정</h1>
      <p className="text-sm text-[var(--sub)] mb-10">카구야 플래너에서 넘어온 오늘의 진행상황과, 우리가 보낸 응원.</p>

      {!member ? (
        <div className="border border-[var(--line)] bg-white p-8 text-center">
          <p className="text-sm text-[var(--sub)] mb-4">로그인한 멤버만 볼 수 있어요.</p>
          <button onClick={() => setShowAuth(true)} className="ds-btn">로그인</button>
        </div>
      ) : (
        <>
          <ProgressCard />
          <CheerBox memberId={member.id} />
        </>
      )}

      {showAuth && <MemberAuth onClose={() => setShowAuth(false)} />}
    </div>
  );
}

function ProgressCard() {
  const { progress, loading } = useTodayProgress(today);

  return (
    <section className="mb-10">
      <p className="ds-label mb-3">→ TODAY</p>
      {loading ? (
        <p className="text-sm text-[var(--sub)]">불러오는 중…</p>
      ) : !progress ? (
        <div className="border border-[var(--line)] bg-white p-6">
          <p className="text-sm text-[var(--sub)]">
            아직 오늘 동기화된 데이터가 없어요. 성현이가 플래너를 열면 여기 채워져요.
          </p>
        </div>
      ) : (
        <div className="border border-[var(--line)] bg-white p-6 flex items-center gap-8 flex-wrap">
          <div>
            <p className="text-[11px] text-[var(--sub)] mb-1">오늘 공부량</p>
            <p className="text-2xl font-bold font-mono">{progress.studiedMinutes}분</p>
          </div>
          <div>
            <p className="text-[11px] text-[var(--sub)] mb-1">연속 학습</p>
            <p className="text-2xl font-bold font-mono">{progress.streakDays}일</p>
          </div>
          <div>
            <p className="text-[11px] text-[var(--sub)] mb-1">나무 단계</p>
            <p className="text-2xl font-bold">{progress.treeStageEmoji} {progress.treeStageLabel}</p>
          </div>
        </div>
      )}
    </section>
  );
}

function CheerBox({ memberId }: { memberId: 'sangheon' | 'donghyeon' }) {
  const { cheers, loading } = useCheers();
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);

  const submit = async () => {
    const v = text.trim();
    if (!v || sending) return;
    setSending(true);
    try {
      await sendCheer(memberId, v);
      setText('');
    } catch (e) {
      console.error('[friend] sendCheer failed:', e);
      alert('전송에 실패했어요.');
    } finally {
      setSending(false);
    }
  };

  return (
    <section>
      <p className="ds-label mb-3">→ 응원 보내기</p>
      <div className="border border-[var(--line)] bg-white p-6 mb-6">
        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="성현이에게 한마디 남겨보세요"
          className="ds-input mb-3"
          rows={3}
        />
        <button onClick={submit} disabled={!text.trim() || sending} className="ds-btn">
          {sending ? '보내는 중…' : '응원 보내기 →'}
        </button>
      </div>

      {!loading && cheers.length > 0 && (
        <ul className="space-y-2">
          {cheers.map(c => (
            <li key={c.id} className="border border-[var(--line)] bg-white p-4">
              <div className="flex items-center gap-1.5 mb-1">
                <span className="w-2 h-2 rounded-full shrink-0" style={{ background: MEMBERS[c.fromMemberId].color }} />
                <span className="text-[11px] text-[var(--sub)]">{MEMBERS[c.fromMemberId].name}</span>
              </div>
              <p className="text-sm">{c.text}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
