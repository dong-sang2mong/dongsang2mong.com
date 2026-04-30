import { useState, useRef } from 'react';
import {
  LogOut, Plus, Trash2, Image, Upload, X,
  Mail, ExternalLink, Loader2,
} from 'lucide-react';
import {
  useProjects, addProject, deleteProject,
  type Project,
} from '../../lib/projects';
import {
  useGallery, uploadGalleryItem, deleteGalleryItem,
  type GalleryItem,
} from '../../lib/gallery';
import {
  useContactMessages, deleteContactMessage,
  type ContactMessage,
} from '../../lib/contact';

const ADMIN_PW   = '1234';
const SESSION_KEY = 'adminLoggedIn';

type AdminTab = 'projects' | 'gallery' | 'contact';

// ── 로그인 화면 ────────────────────────────────────────────────────────────────
function LoginScreen({ onLogin }: { onLogin: () => void }) {
  const [pw,  setPw]  = useState('');
  const [err, setErr] = useState('');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pw === ADMIN_PW) {
      sessionStorage.setItem(SESSION_KEY, '1');
      onLogin();
    } else {
      setErr('비밀번호가 올바르지 않습니다');
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-6">
      <form onSubmit={submit} className="bg-white rounded-2xl shadow-lg p-10 w-full max-w-sm">
        <p className="text-xs font-semibold tracking-widest text-indigo-500 mb-2">ADMIN</p>
        <h1 className="text-2xl font-bold mb-8 text-zinc-900">관리자 로그인</h1>
        <label className="block text-xs font-medium text-zinc-500 mb-1.5">비밀번호</label>
        <input
          type="password" value={pw}
          onChange={e => { setPw(e.target.value); setErr(''); }}
          placeholder="비밀번호 입력" autoFocus
          className="w-full px-4 py-3 border border-zinc-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 mb-2"
        />
        {err && <p className="text-red-500 text-sm mb-3">{err}</p>}
        <button type="submit"
          className="w-full mt-4 py-3 bg-zinc-900 text-white font-medium rounded-lg hover:bg-zinc-700 transition-colors">
          로그인
        </button>
      </form>
    </div>
  );
}

// ── Projects 탭 ───────────────────────────────────────────────────────────────
function ProjectsTab() {
  const { projects, loading } = useProjects();
  const [showForm,   setShowForm]   = useState(false);
  const [title,      setTitle]      = useState('');
  const [summary,    setSummary]    = useState('');
  const [content,    setContent]    = useState('');
  const [links,      setLinks]      = useState<string[]>(['']);
  const [files,      setFiles]      = useState<File[]>([]);
  const [previews,   setPreviews]   = useState<string[]>([]);
  const [saving,     setSaving]     = useState(false);
  const [saveError,  setSaveError]  = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const resetForm = () => {
    setTitle(''); setSummary(''); setContent(''); setLinks(['']);
    setFiles([]); setPreviews([]); setSaveError(''); setShowForm(false);
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []);
    if (!selected.length) return;
    setFiles(prev => [...prev, ...selected]);
    Promise.all(
      selected.map(f => new Promise<string>(res => {
        const r = new FileReader();
        r.onloadend = () => res(r.result as string);
        r.readAsDataURL(f);
      })),
    ).then(urls => setPreviews(prev => [...prev, ...urls]));
  };

  const removeFile = (i: number) => {
    setFiles(prev    => prev.filter((_, idx) => idx !== i));
    setPreviews(prev => prev.filter((_, idx) => idx !== i));
    if (fileRef.current) fileRef.current.value = '';
  };

  const updateLink = (i: number, val: string) =>
    setLinks(prev => prev.map((l, idx) => (idx === i ? val : l)));
  const addLink    = () => setLinks(prev => [...prev, '']);
  const removeLink = (i: number) => setLinks(prev => prev.filter((_, idx) => idx !== i));

  const handleAdd = async () => {
    if (!title.trim() || saving) return;
    setSaving(true);
    setSaveError('');
    try {
      await addProject(
        {
          title:   title.trim(),
          summary: summary.trim(),
          content: content.trim(),
          links:   links.filter(l => l.trim()),
        },
        files,
      );
      resetForm();
    } catch (err) {
      console.error('[admin] addProject error:', err);
      setSaveError(err instanceof Error ? err.message : '저장 중 오류가 발생했습니다');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (p: Project) => {
    if (deletingId) return;
    setDeletingId(p.id);
    try { await deleteProject(p.id, p.storagePaths); }
    catch { /* logged in lib */ }
    finally { setDeletingId(null); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold">프로젝트 ({projects.length})</h2>
        <button onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-zinc-900 text-white text-sm rounded-lg hover:bg-zinc-700 transition-colors">
          <Plus size={14} />추가
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="animate-spin text-zinc-400" /></div>
      ) : projects.length === 0 ? (
        <p className="text-center py-20 text-zinc-400 text-sm">등록된 프로젝트가 없습니다</p>
      ) : (
        <div className="space-y-3">
          {projects.map(p => (
            <div key={p.id} className="flex items-start gap-4 p-4 border border-zinc-100 rounded-xl hover:border-zinc-200 transition-colors">
              {p.imageUrls[0] && (
                <img src={p.imageUrls[0]} alt={p.title} className="w-16 h-16 object-cover rounded-lg shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-zinc-900">{p.title}</p>
                <p className="text-sm text-zinc-500 mt-0.5 line-clamp-2">{p.summary}</p>
                {p.imageUrls.length > 0 && (
                  <p className="text-xs text-zinc-400 mt-1">이미지 {p.imageUrls.length}장</p>
                )}
                {p.links.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-1">
                    {p.links.map((link, i) => (
                      <a key={i} href={link} target="_blank" rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-indigo-500 hover:underline">
                        <ExternalLink size={10} />링크 {p.links.length > 1 ? i + 1 : ''}
                      </a>
                    ))}
                  </div>
                )}
                <p className="text-xs text-zinc-400 mt-1">{new Date(p.createdAt).toLocaleDateString('ko-KR')}</p>
              </div>
              <button onClick={() => handleDelete(p)} disabled={deletingId === p.id}
                className="p-2 hover:bg-red-50 rounded-lg transition-colors shrink-0 disabled:opacity-40">
                {deletingId === p.id
                  ? <Loader2 size={15} className="animate-spin text-zinc-400" />
                  : <Trash2 size={15} className="text-red-400" />}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* 추가 폼 모달 */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-6">
          <div className="bg-white rounded-2xl p-8 max-w-lg w-full shadow-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-semibold mb-6">프로젝트 추가</h3>

            {/* 제목 */}
            <div className="mb-4">
              <label className="block text-xs font-medium text-zinc-500 mb-1.5">제목 *</label>
              <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="프로젝트 제목"
                className="w-full px-4 py-3 border border-zinc-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
            </div>

            {/* 요약 */}
            <div className="mb-4">
              <label className="block text-xs font-medium text-zinc-500 mb-1.5">요약</label>
              <input type="text" value={summary} onChange={e => setSummary(e.target.value)} placeholder="한 줄 요약"
                className="w-full px-4 py-3 border border-zinc-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
            </div>

            {/* 본문 */}
            <div className="mb-4">
              <label className="block text-xs font-medium text-zinc-500 mb-1.5">본문</label>
              <textarea value={content} onChange={e => setContent(e.target.value)}
                placeholder="프로젝트 상세 설명..." rows={5}
                className="w-full px-4 py-3 border border-zinc-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none" />
            </div>

            {/* 이미지 */}
            <div className="mb-4">
              <label className="block text-xs font-medium text-zinc-500 mb-1.5">이미지 (여러 장 가능)</label>
              <label className="block w-full cursor-pointer mb-3">
                <div className="border-2 border-dashed border-zinc-200 rounded-xl p-4 text-center hover:border-indigo-300 transition-colors">
                  <div className="flex flex-col items-center gap-1 text-zinc-400">
                    <Image size={22} strokeWidth={1} />
                    <p className="text-xs">클릭하여 파일 선택 (여러 장)</p>
                  </div>
                </div>
                <input ref={fileRef} type="file" accept="image/*" multiple onChange={handleFiles} className="hidden" />
              </label>
              {previews.length > 0 && (
                <div className="grid grid-cols-4 gap-2">
                  {previews.map((src, i) => (
                    <div key={i} className="relative group">
                      <img src={src} alt={`preview-${i}`} className="w-full aspect-square object-cover rounded-lg" />
                      <button onClick={() => removeFile(i)}
                        className="absolute top-1 right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
                        <X size={10} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 링크 */}
            <div className="mb-6">
              <label className="block text-xs font-medium text-zinc-500 mb-1.5">링크 (선택)</label>
              {links.map((link, i) => (
                <div key={i} className="flex gap-2 mb-2">
                  <input type="text" value={link} onChange={e => updateLink(i, e.target.value)}
                    placeholder="https://..."
                    className="flex-1 px-4 py-2.5 border border-zinc-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
                  {links.length > 1 && (
                    <button onClick={() => removeLink(i)}
                      className="px-3 py-2.5 border border-zinc-200 rounded-lg text-zinc-400 hover:border-red-300 hover:text-red-400 transition-colors">
                      <X size={14} />
                    </button>
                  )}
                </div>
              ))}
              <button onClick={addLink}
                className="flex items-center gap-1.5 text-xs text-indigo-500 hover:text-indigo-700 mt-1">
                <Plus size={12} />링크 추가
              </button>
            </div>

            {saveError && (
              <p className="text-red-500 text-sm mb-4 p-3 bg-red-50 rounded-lg">{saveError}</p>
            )}

            <div className="flex gap-3">
              <button onClick={handleAdd} disabled={!title.trim() || saving}
                className="flex-1 py-3 bg-zinc-900 text-white font-medium rounded-lg disabled:opacity-40 hover:bg-zinc-700 transition-colors flex items-center justify-center gap-2">
                {saving && <Loader2 size={14} className="animate-spin" />}
                {saving ? '저장 중...' : '추가'}
              </button>
              <button onClick={resetForm}
                className="flex-1 py-3 border border-zinc-200 text-zinc-600 rounded-lg hover:bg-zinc-50 transition-colors">
                취소
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Gallery 탭 ────────────────────────────────────────────────────────────────
function GalleryTab() {
  const { items, loading } = useGallery();
  const [showForm,   setShowForm]   = useState(false);
  const [file,       setFile]       = useState<File | null>(null);
  const [preview,    setPreview]    = useState('');
  const [title,      setTitle]      = useState('');
  const [desc,       setDesc]       = useState('');
  const [uploading,  setUploading]  = useState(false);
  const [errorMsg,   setErrorMsg]   = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    const r = new FileReader();
    r.onloadend = () => setPreview(r.result as string);
    r.readAsDataURL(f);
  };

  const resetForm = () => {
    setFile(null); setPreview(''); setTitle(''); setDesc(''); setErrorMsg('');
    setShowForm(false);
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleUpload = async () => {
    if (!file || !title.trim() || uploading) return;
    setUploading(true);
    setErrorMsg('');
    try {
      await uploadGalleryItem(file, title.trim(), desc.trim() || undefined);
      resetForm();
    } catch (err) {
      console.error('[admin] gallery upload error:', err);
      setErrorMsg(err instanceof Error ? err.message : '업로드 중 오류가 발생했습니다');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (item: GalleryItem) => {
    if (deletingId) return;
    setDeletingId(item.id);
    try { await deleteGalleryItem(item.id, item.storagePath); }
    catch { /* logged in lib */ }
    finally { setDeletingId(null); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold">갤러리 ({items.length})</h2>
        <button onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-zinc-900 text-white text-sm rounded-lg hover:bg-zinc-700 transition-colors">
          <Upload size={14} />업로드
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="animate-spin text-zinc-400" /></div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center py-20 text-zinc-300">
          <Image size={40} strokeWidth={1} className="mb-3" />
          <p className="text-sm">업로드된 이미지가 없습니다</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {items.map(item => (
            <div key={item.id} className="relative group rounded-xl overflow-hidden border border-zinc-100">
              <img src={item.imageUrl} alt={item.title} className="w-full aspect-square object-cover" />
              <div className="p-3">
                <p className="text-sm font-medium text-zinc-800 truncate">{item.title}</p>
                {item.description && <p className="text-xs text-zinc-500 truncate">{item.description}</p>}
                <p className="text-xs text-zinc-400 mt-1">{new Date(item.createdAt).toLocaleDateString('ko-KR')}</p>
              </div>
              <button onClick={() => handleDelete(item)} disabled={deletingId === item.id}
                className="absolute top-2 right-2 w-8 h-8 bg-white/90 rounded-full flex items-center justify-center shadow opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50 disabled:opacity-40">
                {deletingId === item.id
                  ? <Loader2 size={13} className="animate-spin text-zinc-400" />
                  : <Trash2 size={13} className="text-red-500" />}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* 업로드 폼 */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-6">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl">
            <h3 className="text-xl font-semibold mb-6">이미지 업로드</h3>
            <label className="block w-full mb-4 cursor-pointer">
              <div className="border-2 border-dashed border-zinc-200 rounded-xl p-6 text-center hover:border-indigo-300 transition-colors">
                {preview
                  ? <img src={preview} alt="preview" className="w-full h-40 object-cover rounded-lg" />
                  : (
                    <div className="flex flex-col items-center gap-2 text-zinc-400">
                      <Image size={32} strokeWidth={1} />
                      <p className="text-sm">클릭하여 파일 선택</p>
                    </div>
                  )
                }
              </div>
              <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
            </label>
            <div className="mb-4">
              <label className="block text-xs font-medium text-zinc-500 mb-1.5">제목 *</label>
              <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="이미지 제목"
                className="w-full px-4 py-3 border border-zinc-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
            </div>
            <div className="mb-4">
              <label className="block text-xs font-medium text-zinc-500 mb-1.5">설명 (선택)</label>
              <input type="text" value={desc} onChange={e => setDesc(e.target.value)} placeholder="이미지 설명"
                className="w-full px-4 py-3 border border-zinc-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
            </div>
            {errorMsg && (
              <p className="text-red-500 text-sm mb-4 p-3 bg-red-50 rounded-lg">{errorMsg}</p>
            )}
            <div className="flex gap-3">
              <button onClick={handleUpload} disabled={!file || !title.trim() || uploading}
                className="flex-1 py-3 bg-zinc-900 text-white font-medium rounded-lg disabled:opacity-40 hover:bg-zinc-700 transition-colors flex items-center justify-center gap-2">
                {uploading && <Loader2 size={14} className="animate-spin" />}
                {uploading ? '업로드 중...' : '업로드'}
              </button>
              <button onClick={resetForm}
                className="flex-1 py-3 border border-zinc-200 text-zinc-600 rounded-lg hover:bg-zinc-50 transition-colors">
                취소
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Contact 탭 ────────────────────────────────────────────────────────────────
function ContactTab() {
  const { messages, loading } = useContactMessages();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (msg: ContactMessage) => {
    if (deletingId) return;
    setDeletingId(msg.id);
    try { await deleteContactMessage(msg.id); }
    catch { /* logged in lib */ }
    finally { setDeletingId(null); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold">메시지 ({messages.length})</h2>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="animate-spin text-zinc-400" /></div>
      ) : messages.length === 0 ? (
        <div className="flex flex-col items-center py-20 text-zinc-300">
          <Mail size={40} strokeWidth={1} className="mb-3" />
          <p className="text-sm">수신된 메시지가 없습니다</p>
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map(msg => (
            <div key={msg.id} className="flex items-start gap-4 p-5 border border-zinc-100 rounded-xl hover:border-zinc-200 transition-colors">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-2">
                  <span className="font-semibold text-zinc-900">{msg.name}</span>
                  <span className="text-sm text-zinc-500">{msg.email}</span>
                  <span className="text-xs text-zinc-400 ml-auto">{new Date(msg.createdAt).toLocaleString('ko-KR')}</span>
                </div>
                <p className="text-sm text-zinc-700 leading-relaxed whitespace-pre-wrap">{msg.message}</p>
              </div>
              <button onClick={() => handleDelete(msg)} disabled={deletingId === msg.id}
                className="p-2 hover:bg-red-50 rounded-lg transition-colors shrink-0 disabled:opacity-40">
                {deletingId === msg.id
                  ? <Loader2 size={15} className="animate-spin text-zinc-400" />
                  : <Trash2 size={15} className="text-red-400" />}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── 관리자 패널 ───────────────────────────────────────────────────────────────
function AdminPanel({ onLogout }: { onLogout: () => void }) {
  const [tab, setTab] = useState<AdminTab>('projects');

  const TABS: { key: AdminTab; label: string }[] = [
    { key: 'projects', label: '프로젝트' },
    { key: 'gallery',  label: '갤러리'   },
    { key: 'contact',  label: '메시지'   },
  ];

  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="sticky top-0 z-10 bg-white border-b border-zinc-100 shadow-sm">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="font-bold text-zinc-900">동상이몽</span>
            <span className="text-xs px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded font-semibold">ADMIN</span>
          </div>
          <button onClick={onLogout}
            className="flex items-center gap-2 px-4 py-2 text-sm text-zinc-600 hover:bg-zinc-100 rounded-lg transition-colors">
            <LogOut size={15} />로그아웃
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10">
        <div className="flex gap-1 mb-8 bg-white border border-zinc-100 rounded-xl p-1 w-fit shadow-sm">
          {TABS.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`px-5 py-2 text-sm font-medium rounded-lg transition-colors ${tab === t.key ? 'bg-zinc-900 text-white' : 'text-zinc-500 hover:text-zinc-800 hover:bg-zinc-50'}`}>
              {t.label}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-zinc-100 p-6 shadow-sm">
          {tab === 'projects' && <ProjectsTab />}
          {tab === 'gallery'  && <GalleryTab />}
          {tab === 'contact'  && <ContactTab />}
        </div>
      </main>
    </div>
  );
}

// ── 메인 ──────────────────────────────────────────────────────────────────────
export function Admin() {
  const [loggedIn, setLoggedIn] = useState(
    () => sessionStorage.getItem(SESSION_KEY) === '1',
  );

  const handleLogout = () => {
    sessionStorage.removeItem(SESSION_KEY);
    setLoggedIn(false);
  };

  if (!loggedIn) return <LoginScreen onLogin={() => setLoggedIn(true)} />;
  return <AdminPanel onLogout={handleLogout} />;
}
