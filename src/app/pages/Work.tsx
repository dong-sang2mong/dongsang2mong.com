import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import {
  useWorkProjects, addWorkProject, workProgress,
  WORK_STATUS_LABEL, type WorkProject,
} from '../../lib/work';
import { useMember } from '../../lib/members';
import { MemberAuth } from '../components/MemberAuth';

function dday(deadline: string): string | null {
  if (!deadline) return null;
  const diff = Math.ceil((new Date(deadline + 'T23:59:59').getTime() - Date.now()) / 86400000);
  if (diff > 0) return `D-${diff}`;
  if (diff === 0) return 'D-DAY';
  return `D+${-diff}`;
}

const STATUS_COLOR: Record<WorkProject['status'], string> = {
  planning: '#8d8676',
  ongoing: '#ff4d00',
  done: '#1d8a4a',
};

export function Work() {
  const { projects, loading } = useWorkProjects();
  const member = useMember();
  const navigate = useNavigate();
  const [showAuth, setShowAuth] = useState(false);
  const [showCreate, setShowCreate] = useState(false);

  const openCreate = () => (member ? setShowCreate(true) : setShowAuth(true));

  return (
    <div className="max-w-5xl mx-auto px-6 py-16 w-full">
      <p className="ds-label mb-2">→ WORK</p>
      <div className="flex items-end justify-between mb-12 flex-wrap gap-4">
        <h1 className="text-4xl font-bold tracking-tight">Work</h1>
        {member && <button onClick={openCreate} className="ds-btn">+ 새 프로젝트</button>}
      </div>

      {loading && <p className="text-sm text-[var(--sub)]">불러오는 중…</p>}

      {!loading && projects.length === 0 && (
        <div className="py-24 text-center border border-dashed border-[var(--line)]">
          <p className="text-sm text-[var(--sub)]">등록된 프로젝트가 없습니다</p>
          {member && (
            <button onClick={openCreate} className="ds-btn-ghost mt-4">새 프로젝트 +</button>
          )}
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-5">
        {projects.map(p => {
          const progress = workProgress(p);
          const d = dday(p.deadline);
          const cover = p.photos[0]?.url;
          return (
            <Link
              key={p.id}
              to={`/work/${p.id}`}
              className="group border border-[var(--line)] bg-white hover:border-[var(--ink)] transition-colors flex flex-col"
            >
              {cover && (
                <div className="h-40 overflow-hidden border-b border-[var(--line)]">
                  <img src={cover} alt="" className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform" />
                </div>
              )}
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-center gap-2 mb-3">
                  <span
                    className="text-[10px] font-mono tracking-widest px-2 py-0.5 text-white"
                    style={{ background: STATUS_COLOR[p.status] }}
                  >
                    {WORK_STATUS_LABEL[p.status]}
                  </span>
                  {d && (
                    <span className={`text-[11px] font-mono ${d.startsWith('D-') && d !== 'D-DAY' ? 'text-[var(--sub)]' : 'text-[var(--accent)] font-bold'}`}>
                      {d}
                    </span>
                  )}
                </div>
                <h2 className="text-lg font-semibold tracking-tight group-hover:text-[var(--accent)] transition-colors">
                  {p.title}
                </h2>
                {p.subtitle && <p className="text-sm text-[var(--sub)] mt-1">{p.subtitle}</p>}

                <div className="mt-auto pt-5">
                  <div className="flex justify-between text-[11px] font-mono text-[var(--sub)] mb-1.5">
                    <span>{p.checklist.filter(c => c.done).length}/{p.checklist.length} TASKS</span>
                    <span>{progress}%</span>
                  </div>
                  <div className="h-1.5 bg-[var(--paper)] border border-[var(--line)]">
                    <div className="h-full bg-[var(--ink)] transition-all" style={{ width: `${progress}%` }} />
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {showAuth && <MemberAuth onClose={() => setShowAuth(false)} onSuccess={() => setShowCreate(true)} />}
      {showCreate && (
        <CreateModal
          onClose={() => setShowCreate(false)}
          onCreated={id => navigate(`/work/${id}`)}
        />
      )}
    </div>
  );
}

function CreateModal({ onClose, onCreated }: { onClose: () => void; onCreated: (id: string) => void }) {
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [deadline, setDeadline] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!title.trim() || busy) return;
    setBusy(true);
    try {
      const id = await addWorkProject({ title: title.trim(), subtitle: subtitle.trim(), deadline });
      onCreated(id);
    } catch (e) {
      console.error('[work] create failed:', e);
      alert('생성에 실패했어요.');
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm px-4" onClick={onClose}>
      <div className="w-full max-w-sm bg-[var(--paper)] border border-[var(--line)] p-8" onClick={e => e.stopPropagation()}>
        <p className="ds-label mb-1">→ NEW PROJECT</p>
        <h2 className="text-xl font-semibold tracking-tight mb-5">새 프로젝트</h2>
        <div className="space-y-3 mb-5">
          <input value={title} onChange={e => setTitle(e.target.value)} placeholder="프로젝트 이름" className="ds-input" autoFocus />
          <input value={subtitle} onChange={e => setSubtitle(e.target.value)} placeholder="한 줄 설명 (예: 2026 ○○ 공모전)" className="ds-input" />
          <div>
            <label className="text-[11px] text-[var(--sub)] block mb-1">마감일 (선택)</label>
            <input type="date" value={deadline} onChange={e => setDeadline(e.target.value)} className="ds-input" />
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={submit} disabled={!title.trim() || busy} className="ds-btn flex-1">
            {busy ? '만드는 중…' : '만들기 →'}
          </button>
          <button onClick={onClose} className="ds-btn-ghost">취소</button>
        </div>
      </div>
    </div>
  );
}
