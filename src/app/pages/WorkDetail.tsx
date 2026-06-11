import { useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import {
  useWorkProject, updateWorkProject, deleteWorkProject, addWorkLog, removeWorkLog,
  workProgress, WORK_STATUS_LABEL,
  type WorkProject, type WorkStatus, type ChecklistItem, type WorkLog,
} from '../../lib/work';
import { uploadImage, deleteImage } from '../../lib/upload';
import { MEMBERS, useMember, type Member } from '../../lib/members';
import { MemberAuth } from '../components/MemberAuth';
import { MemberChip } from '../components/MemberChip';

const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString('ko-KR', { month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });

export function WorkDetail() {
  const { id } = useParams();
  const project = useWorkProject(id);
  const member = useMember();
  const navigate = useNavigate();
  const [showAuth, setShowAuth] = useState(false);

  if (project === undefined) {
    return <div className="max-w-4xl mx-auto px-6 py-24 text-sm text-[var(--sub)]">불러오는 중…</div>;
  }
  if (project === null) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-24">
        <p className="text-[var(--sub)] mb-4">프로젝트를 찾을 수 없습니다</p>
        <Link to="/work" className="ds-btn-ghost inline-block">← 목록으로</Link>
      </div>
    );
  }

  const requireMember = (fn: () => void) => (member ? fn() : setShowAuth(true));
  const progress = workProgress(project);

  // 비로그인: 표지(제목/상태/진행률)만 공개, 상세는 멤버 전용
  if (!member) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-16 w-full">
        <Link to="/work" className="ds-label hover:text-[var(--ink)] transition-colors">← WORK</Link>

        <div className="mt-6 mb-10 pb-8 border-b border-[var(--line)]">
          <h1 className="text-4xl font-bold tracking-tight">{project.title}</h1>
          {project.subtitle && <p className="text-[var(--sub)] mt-2">{project.subtitle}</p>}
          <div className="flex items-center gap-6 mt-6 flex-wrap">
            <span className="text-xs font-mono tracking-widest px-2 py-1 border border-[var(--line)] text-[var(--sub)]">
              {WORK_STATUS_LABEL[project.status]}
            </span>
            {project.deadline && (
              <span className="text-sm font-mono text-[var(--sub)]">마감 {project.deadline}</span>
            )}
            <div className="flex items-center gap-2 flex-1 min-w-40">
              <div className="flex-1 h-1.5 bg-white border border-[var(--line)]">
                <div className="h-full bg-[var(--accent)]" style={{ width: `${progress}%` }} />
              </div>
              <span className="text-xs font-mono text-[var(--sub)]">{progress}%</span>
            </div>
          </div>
        </div>

        <div className="py-24 text-center border border-dashed border-[var(--line)]">
          <p className="ds-label mb-2">→ MEMBERS ONLY</p>
          <p className="text-sm text-[var(--sub)] mb-6">상세 내용은 멤버만 볼 수 있습니다</p>
          <button onClick={() => setShowAuth(true)} className="ds-btn">멤버 로그인 →</button>
        </div>

        {showAuth && <MemberAuth onClose={() => setShowAuth(false)} />}
      </div>
    );
  }

  const removeProject = async () => {
    if (!confirm(`"${project.title}" 프로젝트를 삭제할까요? 기록과 사진이 모두 삭제됩니다.`)) return;
    const paths = [
      ...project.photos.map(p => p.storagePath),
      ...project.logs.flatMap(l => l.storagePaths),
    ];
    await Promise.all(paths.map(deleteImage));
    await deleteWorkProject(project.id);
    navigate('/work');
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-16 w-full">
      <Link to="/work" className="ds-label hover:text-[var(--ink)] transition-colors">← WORK</Link>

      {/* ── 헤더 ── */}
      <div className="mt-6 mb-10 pb-8 border-b border-[var(--line)]">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-4xl font-bold tracking-tight">{project.title}</h1>
            {project.subtitle && <p className="text-[var(--sub)] mt-2">{project.subtitle}</p>}
          </div>
          {member && (
            <button onClick={removeProject} className="ds-btn-ghost text-xs hover:!border-[#d4183d] hover:!text-[#d4183d]">
              프로젝트 삭제
            </button>
          )}
        </div>

        <div className="flex items-center gap-6 mt-6 flex-wrap">
          {/* 상태 변경 */}
          <div className="flex">
            {(Object.keys(WORK_STATUS_LABEL) as WorkStatus[]).map(s => (
              <button
                key={s}
                onClick={() => requireMember(() => updateWorkProject(project.id, { status: s }))}
                className={`px-3 py-1.5 text-xs border transition-colors -ml-px first:ml-0 ${
                  project.status === s
                    ? 'bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)] relative z-10'
                    : 'bg-white border-[var(--line)] text-[var(--sub)] hover:border-[var(--ink)]'
                }`}
              >
                {WORK_STATUS_LABEL[s]}
              </button>
            ))}
          </div>
          {project.deadline && (
            <span className="text-sm font-mono text-[var(--sub)]">마감 {project.deadline}</span>
          )}
          <div className="flex items-center gap-2 flex-1 min-w-40">
            <div className="flex-1 h-1.5 bg-white border border-[var(--line)]">
              <div className="h-full bg-[var(--accent)] transition-all" style={{ width: `${progress}%` }} />
            </div>
            <span className="text-xs font-mono text-[var(--sub)]">{progress}%</span>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-12 mb-14">
        <PlanSection project={project} requireMember={requireMember} />
        <ChecklistSection project={project} member={member} requireMember={requireMember} />
      </div>

      <PhotosSection project={project} requireMember={requireMember} />
      <LogsSection project={project} member={member} requireMember={requireMember} />

      {showAuth && <MemberAuth onClose={() => setShowAuth(false)} />}
    </div>
  );
}

/* ── 계획 ─────────────────────────────────────────────────────── */
function PlanSection({ project, requireMember }: { project: WorkProject; requireMember: (fn: () => void) => void }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');

  const save = async () => {
    await updateWorkProject(project.id, { plan: draft });
    setEditing(false);
  };

  return (
    <section>
      <div className="flex items-center justify-between mb-3">
        <p className="ds-label">→ PLAN</p>
        {!editing && (
          <button
            onClick={() => requireMember(() => { setDraft(project.plan); setEditing(true); })}
            className="text-xs text-[var(--sub)] hover:text-[var(--ink)]"
          >
            수정
          </button>
        )}
      </div>
      {editing ? (
        <div>
          <textarea value={draft} onChange={e => setDraft(e.target.value)} className="ds-input" rows={8} autoFocus />
          <div className="flex gap-2 mt-2">
            <button onClick={save} className="ds-btn text-xs !py-2">저장</button>
            <button onClick={() => setEditing(false)} className="ds-btn-ghost text-xs !py-2">취소</button>
          </div>
        </div>
      ) : project.plan ? (
        <p className="text-sm leading-relaxed whitespace-pre-wrap bg-white border border-[var(--line)] p-4">{project.plan}</p>
      ) : (
        <button
          onClick={() => requireMember(() => { setDraft(''); setEditing(true); })}
          className="w-full py-8 border border-dashed border-[var(--line)] text-sm text-[var(--sub)] hover:border-[var(--ink)] transition-colors"
        >
          계획 추가 +
        </button>
      )}
    </section>
  );
}

/* ── 체크리스트 ───────────────────────────────────────────────── */
function ChecklistSection({ project, member, requireMember }: {
  project: WorkProject; member: Member | null; requireMember: (fn: () => void) => void;
}) {
  const [text, setText] = useState('');

  const add = async () => {
    if (!text.trim() || !member) return;
    const item: ChecklistItem = { id: uid(), text: text.trim(), done: false, memberId: member.id };
    await updateWorkProject(project.id, { checklist: [...project.checklist, item] });
    setText('');
  };

  const toggle = (itemId: string) => requireMember(async () => {
    const checklist = project.checklist.map(c => (c.id === itemId ? { ...c, done: !c.done } : c));
    await updateWorkProject(project.id, { checklist });
  });

  const remove = (itemId: string) => requireMember(async () => {
    await updateWorkProject(project.id, { checklist: project.checklist.filter(c => c.id !== itemId) });
  });

  return (
    <section>
      <p className="ds-label mb-3">→ CHECKLIST</p>
      <ul className="space-y-1.5 mb-3">
        {project.checklist.map(c => (
          <li key={c.id} className="group flex items-center gap-2.5 bg-white border border-[var(--line)] px-3 py-2.5">
            <button
              onClick={() => toggle(c.id)}
              className={`w-4 h-4 border shrink-0 flex items-center justify-center text-[10px] transition-colors ${
                c.done ? 'bg-[var(--ink)] border-[var(--ink)] text-[var(--paper)]' : 'border-[var(--sub)] hover:border-[var(--ink)]'
              }`}
            >
              {c.done && '✓'}
            </button>
            <span className={`flex-1 text-sm ${c.done ? 'line-through text-[var(--sub)]' : ''}`}>{c.text}</span>
            {c.memberId && (
              <span
                className="w-2 h-2 rounded-full shrink-0"
                title={MEMBERS[c.memberId].name}
                style={{ background: MEMBERS[c.memberId].color }}
              />
            )}
            <button
              onClick={() => remove(c.id)}
              className="opacity-0 group-hover:opacity-100 text-xs text-[var(--sub)] hover:text-[#d4183d] transition-opacity"
            >
              ×
            </button>
          </li>
        ))}
      </ul>
      {member ? (
        <div className="flex gap-2">
          <input
            value={text}
            onChange={e => setText(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && add()}
            placeholder="할 일 추가"
            className="ds-input"
          />
          <button onClick={add} disabled={!text.trim()} className="ds-btn shrink-0">+</button>
        </div>
      ) : (
        <button onClick={() => requireMember(() => {})} className="ds-btn-ghost w-full text-xs">
          멤버 확인하고 편집하기 →
        </button>
      )}
    </section>
  );
}

/* ── 사진 ─────────────────────────────────────────────────────── */
function PhotosSection({ project, requireMember }: { project: WorkProject; requireMember: (fn: () => void) => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [viewer, setViewer] = useState<string | null>(null);

  const upload = async (files: File[]) => {
    setBusy(true);
    try {
      const uploaded = await Promise.all(files.map(f => uploadImage(f, `work/${project.id}`)));
      await updateWorkProject(project.id, { photos: [...project.photos, ...uploaded] });
    } catch (e) {
      console.error('[work] photo upload failed:', e);
      alert('사진 업로드에 실패했어요.');
    } finally {
      setBusy(false);
    }
  };

  const remove = (storagePath: string) => requireMember(async () => {
    if (!confirm('이 사진을 삭제할까요?')) return;
    await deleteImage(storagePath);
    await updateWorkProject(project.id, { photos: project.photos.filter(p => p.storagePath !== storagePath) });
  });

  return (
    <section className="mb-14">
      <div className="flex items-center justify-between mb-3">
        <p className="ds-label">→ PHOTOS</p>
        <button
          onClick={() => requireMember(() => fileRef.current?.click())}
          disabled={busy}
          className="text-xs text-[var(--sub)] hover:text-[var(--ink)] disabled:opacity-40"
        >
          {busy ? '업로드 중…' : '+ 사진 추가'}
        </button>
      </div>
      {project.photos.length === 0 ? (
        <button
          onClick={() => requireMember(() => fileRef.current?.click())}
          className="w-full py-10 border border-dashed border-[var(--line)] text-sm text-[var(--sub)] hover:border-[var(--ink)] transition-colors"
        >
          사진 추가 +
        </button>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
          {project.photos.map(p => (
            <div key={p.storagePath} className="group relative aspect-square">
              <img
                src={p.url}
                alt=""
                className="w-full h-full object-cover border border-[var(--line)] cursor-zoom-in"
                onClick={() => setViewer(p.url)}
              />
              <button
                onClick={() => remove(p.storagePath)}
                className="absolute top-1 right-1 w-6 h-6 bg-black/60 text-white text-xs opacity-0 group-hover:opacity-100 transition-opacity"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={e => {
          const files = Array.from(e.target.files ?? []);
          if (files.length) upload(files);
          e.target.value = '';
        }}
      />
      {viewer && (
        <div className="fixed inset-0 z-[110] bg-black/85 flex items-center justify-center p-6 cursor-zoom-out" onClick={() => setViewer(null)}>
          <img src={viewer} alt="" className="max-w-full max-h-full object-contain" />
        </div>
      )}
    </section>
  );
}

/* ── 진행 기록 (타임라인) ─────────────────────────────────────── */
function LogsSection({ project, member, requireMember }: {
  project: WorkProject; member: Member | null; requireMember: (fn: () => void) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState('');
  const [pending, setPending] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!member || !text.trim() || busy) return;
    setBusy(true);
    try {
      const uploaded = await Promise.all(pending.map(f => uploadImage(f, `work/${project.id}/logs`)));
      const log: WorkLog = {
        id: uid(),
        memberId: member.id,
        text: text.trim(),
        imageUrls: uploaded.map(u => u.url),
        storagePaths: uploaded.map(u => u.storagePath),
        createdAt: new Date().toISOString(),
      };
      await addWorkLog(project.id, log);
      setText('');
      setPending([]);
    } catch (e) {
      console.error('[work] log failed:', e);
      alert('기록 저장에 실패했어요.');
    } finally {
      setBusy(false);
    }
  };

  const remove = (log: WorkLog) => requireMember(async () => {
    if (!confirm('이 기록을 삭제할까요?')) return;
    await Promise.all(log.storagePaths.map(deleteImage));
    await removeWorkLog(project, log.id);
  });

  return (
    <section>
      <p className="ds-label mb-3">→ LOG · 진행 기록</p>

      {/* 작성 */}
      {member ? (
        <div className="bg-white border border-[var(--line)] p-4 mb-8">
          <textarea
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="내용 입력"
            className="w-full bg-transparent outline-none text-sm resize-none"
            rows={2}
          />
          {pending.length > 0 && (
            <div className="flex gap-2 mt-2 flex-wrap">
              {pending.map((f, i) => (
                <span key={i} className="text-[11px] font-mono bg-[var(--paper)] border border-[var(--line)] px-2 py-1">
                  {f.name}
                  <button onClick={() => setPending(p => p.filter((_, j) => j !== i))} className="ml-1.5 text-[var(--sub)]">×</button>
                </span>
              ))}
            </div>
          )}
          <div className="flex justify-between items-center mt-3 pt-3 border-t border-[var(--line)]">
            <button onClick={() => fileRef.current?.click()} className="text-xs text-[var(--sub)] hover:text-[var(--ink)]">
              + 사진
            </button>
            <button onClick={submit} disabled={!text.trim() || busy} className="ds-btn text-xs !py-2">
              {busy ? '저장 중…' : '등록 →'}
            </button>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={e => {
              setPending(p => [...p, ...Array.from(e.target.files ?? [])]);
              e.target.value = '';
            }}
          />
        </div>
      ) : (
        <button onClick={() => requireMember(() => {})} className="ds-btn-ghost w-full text-xs mb-8">
          멤버 로그인 후 기록 작성 →
        </button>
      )}

      {/* 타임라인 */}
      {project.logs.length === 0 ? (
        <p className="text-sm text-[var(--sub)]">아직 기록이 없습니다</p>
      ) : (
        <ol className="relative border-l border-[var(--line)] ml-2 space-y-8">
          {project.logs.map(log => (
            <li key={log.id} className="relative pl-6">
              <span
                className="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full"
                style={{ background: MEMBERS[log.memberId].color }}
              />
              <div className="flex items-center gap-3 mb-1.5">
                <MemberChip id={log.memberId} />
                <span className="text-[11px] font-mono text-[var(--sub)]">{fmtDateTime(log.createdAt)}</span>
                {member?.id === log.memberId && (
                  <button onClick={() => remove(log)} className="text-[11px] text-[var(--sub)] hover:text-[#d4183d]">삭제</button>
                )}
              </div>
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{log.text}</p>
              {log.imageUrls.length > 0 && (
                <div className="flex gap-2 mt-3 flex-wrap">
                  {log.imageUrls.map(url => (
                    <img key={url} src={url} alt="" className="h-28 border border-[var(--line)] object-cover" />
                  ))}
                </div>
              )}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
