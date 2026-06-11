import { useMemo, useState } from 'react';
import {
  addMonths, endOfMonth, endOfWeek, format, isSameDay, isSameMonth,
  isToday, startOfMonth, startOfWeek, eachDayOfInterval,
} from 'date-fns';
import { useEvents, addEvent, deleteEvent, eventsOnDate, type CalEvent } from '../../lib/events';
import { MEMBERS, useMember } from '../../lib/members';
import { MemberAuth } from '../components/MemberAuth';

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

export function CalendarPage() {
  const { events, loading } = useEvents();
  const member = useMember();
  const [cursor, setCursor] = useState(() => new Date());
  const [selected, setSelected] = useState<Date>(() => new Date());
  const [showAuth, setShowAuth] = useState(false);
  const [showAdd, setShowAdd] = useState(false);

  const days = useMemo(() => eachDayOfInterval({
    start: startOfWeek(startOfMonth(cursor)),
    end: endOfWeek(endOfMonth(cursor)),
  }), [cursor]);

  const selectedStr = format(selected, 'yyyy-MM-dd');
  const dayEvents = eventsOnDate(events, selectedStr);
  const upcoming = useMemo(() => {
    const today = format(new Date(), 'yyyy-MM-dd');
    return events.filter(e => (e.endDate ?? e.date) >= today).slice(0, 8);
  }, [events]);

  const openAdd = () => (member ? setShowAdd(true) : setShowAuth(true));

  return (
    <div className="max-w-6xl mx-auto px-6 py-16 w-full">
      <p className="ds-label mb-2">→ CALENDAR</p>
      <div className="flex items-end justify-between mb-10 flex-wrap gap-4">
        <h1 className="text-4xl font-bold tracking-tight">Calendar</h1>
        <div className="flex items-center gap-4">
          {Object.values(MEMBERS).map(m => (
            <span key={m.id} className="flex items-center gap-1.5 text-xs text-[var(--sub)]">
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: m.color }} />
              {m.name}
            </span>
          ))}
          <button onClick={openAdd} className="ds-btn">+ 일정 추가</button>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_300px] gap-10">
        {/* ── 월간 그리드 ── */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold font-mono tracking-tight">
              {format(cursor, 'yyyy.MM')}
            </h2>
            <div className="flex gap-1">
              <button onClick={() => setCursor(c => addMonths(c, -1))} className="ds-btn-ghost !px-3 !py-1.5">←</button>
              <button onClick={() => setCursor(new Date())} className="ds-btn-ghost !px-3 !py-1.5 text-xs">오늘</button>
              <button onClick={() => setCursor(c => addMonths(c, 1))} className="ds-btn-ghost !px-3 !py-1.5">→</button>
            </div>
          </div>

          <div className="grid grid-cols-7 border-t border-l border-[var(--line)]">
            {WEEKDAYS.map((d, i) => (
              <div
                key={d}
                className={`py-2 text-center text-[11px] font-mono border-r border-b border-[var(--line)] bg-[var(--panel)] ${
                  i === 0 ? 'text-[#d4183d]' : 'text-[var(--sub)]'
                }`}
              >
                {d}
              </div>
            ))}
            {days.map(day => {
              const dStr = format(day, 'yyyy-MM-dd');
              const evs = eventsOnDate(events, dStr);
              const inMonth = isSameMonth(day, cursor);
              const sel = isSameDay(day, selected);
              return (
                <button
                  key={dStr}
                  onClick={() => setSelected(day)}
                  className={`min-h-20 p-1.5 text-left align-top border-r border-b border-[var(--line)] transition-colors ${
                    inMonth ? 'bg-white' : 'bg-[var(--panel)] opacity-50'
                  } ${sel ? 'outline outline-2 outline-[var(--ink)] -outline-offset-2 relative z-10' : 'hover:bg-[var(--paper)]'}`}
                >
                  <span
                    className={`inline-flex items-center justify-center w-6 h-6 text-xs font-mono ${
                      isToday(day) ? 'bg-[var(--accent)] text-white rounded-full' : 'text-[var(--ink)]'
                    }`}
                  >
                    {format(day, 'd')}
                  </span>
                  <div className="mt-0.5 space-y-0.5">
                    {evs.slice(0, 3).map(e => (
                      <div
                        key={e.id}
                        className="truncate text-[10px] leading-4 px-1 text-white"
                        style={{ background: MEMBERS[e.memberId].color }}
                      >
                        {e.title}
                      </div>
                    ))}
                    {evs.length > 3 && (
                      <div className="text-[10px] text-[var(--sub)] px-1">+{evs.length - 3}</div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── 사이드: 선택일 + 다가오는 일정 ── */}
        <aside className="space-y-10">
          <section>
            <p className="ds-label mb-3">→ {format(selected, 'MM.dd')} ({WEEKDAYS[selected.getDay()]})</p>
            {dayEvents.length === 0 && (
              <p className="text-sm text-[var(--sub)]">일정이 없습니다</p>
            )}
            <ul className="space-y-2">
              {dayEvents.map(e => (
                <EventRow key={e.id} e={e} canDelete={member?.id === e.memberId} />
              ))}
            </ul>
            <button onClick={openAdd} className="ds-btn-ghost w-full mt-4 text-xs">일정 추가 +</button>
          </section>

          <section>
            <p className="ds-label mb-3">→ UPCOMING</p>
            {!loading && upcoming.length === 0 && (
              <p className="text-sm text-[var(--sub)]">다가오는 일정이 없습니다</p>
            )}
            <ul className="space-y-2">
              {upcoming.map(e => (
                <li key={e.id} className="flex items-center gap-2 text-sm">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ background: MEMBERS[e.memberId].color }} />
                  <span className="font-mono text-xs text-[var(--sub)] shrink-0">{e.date.slice(5).replace('-', '.')}</span>
                  <span className="truncate">{e.title}</span>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>

      {showAuth && <MemberAuth onClose={() => setShowAuth(false)} onSuccess={() => setShowAdd(true)} />}
      {showAdd && member && (
        <AddEventModal
          defaultDate={selectedStr}
          memberId={member.id}
          onClose={() => setShowAdd(false)}
        />
      )}
    </div>
  );
}

function EventRow({ e, canDelete }: { e: CalEvent; canDelete: boolean }) {
  const m = MEMBERS[e.memberId];
  return (
    <li className="border border-[var(--line)] bg-white p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 mb-1">
            <span className="w-2 h-2 rounded-full shrink-0" style={{ background: m.color }} />
            <span className="text-[11px] text-[var(--sub)]">{m.name}</span>
            {e.endDate && (
              <span className="text-[11px] font-mono text-[var(--sub)]">~ {e.endDate.slice(5).replace('-', '.')}</span>
            )}
          </div>
          <p className="text-sm font-medium">{e.title}</p>
          {e.memo && <p className="text-xs text-[var(--sub)] mt-1 whitespace-pre-wrap">{e.memo}</p>}
        </div>
        {canDelete && (
          <button
            onClick={() => confirm('이 일정을 삭제할까요?') && deleteEvent(e.id)}
            className="text-xs text-[var(--sub)] hover:text-[#d4183d] shrink-0"
          >
            삭제
          </button>
        )}
      </div>
    </li>
  );
}

function AddEventModal({ defaultDate, memberId, onClose }: {
  defaultDate: string;
  memberId: 'sangheon' | 'donghyeon';
  onClose: () => void;
}) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(defaultDate);
  const [endDate, setEndDate] = useState('');
  const [memo, setMemo] = useState('');
  const [busy, setBusy] = useState(false);
  const m = MEMBERS[memberId];

  const submit = async () => {
    if (!title.trim() || !date || busy) return;
    setBusy(true);
    try {
      await addEvent({
        memberId,
        title: title.trim(),
        date,
        endDate: endDate && endDate > date ? endDate : null,
        memo: memo.trim(),
      });
      onClose();
    } catch (e) {
      console.error('[events] add failed:', e);
      alert('저장에 실패했어요.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm px-4" onClick={onClose}>
      <div className="w-full max-w-sm bg-[var(--paper)] border border-[var(--line)] p-8" onClick={e => e.stopPropagation()}>
        <p className="ds-label mb-1">→ NEW EVENT</p>
        <h2 className="text-xl font-semibold tracking-tight mb-1">일정 추가</h2>
        <p className="text-xs text-[var(--sub)] mb-5 flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full" style={{ background: m.color }} />
          작성자: {m.name}
        </p>

        <div className="space-y-3 mb-5">
          <input value={title} onChange={e => setTitle(e.target.value)} placeholder="일정 제목" className="ds-input" autoFocus />
          <div className="flex gap-2 items-center">
            <input type="date" value={date} onChange={e => setDate(e.target.value)} className="ds-input" />
            <span className="text-[var(--sub)] text-sm shrink-0">~</span>
            <input type="date" value={endDate} min={date} onChange={e => setEndDate(e.target.value)} className="ds-input" />
          </div>
          <p className="text-[11px] text-[var(--sub)]">종료일을 비우면 하루 일정입니다</p>
          <textarea value={memo} onChange={e => setMemo(e.target.value)} placeholder="메모 (선택)" className="ds-input" rows={2} />
        </div>

        <div className="flex gap-2">
          <button onClick={submit} disabled={!title.trim() || !date || busy} className="ds-btn flex-1">
            {busy ? '저장 중…' : '추가 →'}
          </button>
          <button onClick={onClose} className="ds-btn-ghost">취소</button>
        </div>
      </div>
    </div>
  );
}
