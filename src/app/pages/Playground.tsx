import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, ChevronLeft, Pencil, Trash2, MessageSquare, Image, X } from 'lucide-react';
import type { PostSubCategory } from '../types';
import { PLAYGROUND_CATEGORIES, type PlaygroundAuthorTab } from '../config/playgroundCategories';
import { usePosts, addPost, updatePost, deletePost, type Post } from '../../lib/posts';
import { useComments, addComment, deleteComment, type Comment } from '../../lib/comments';
import { useMember } from '../../lib/members';
import { MemberAuth } from '../components/MemberAuth';
import { RichEditor } from '../components/RichEditor';
import type { Editor } from '@tiptap/react';

type TabType   = 'all' | 'sangheon' | 'donghyeon' | 'guest';
type SubTabKey = PostSubCategory | 'all_sub';
type ViewMode  = 'list' | 'detail' | 'create' | 'edit';

const MAIN_TABS: { key: TabType; label: string }[] = [
  { key: 'all',       label: 'ALL'   },
  { key: 'sangheon',  label: '이상헌' },
  { key: 'donghyeon', label: '이동현' },
  { key: 'guest',     label: 'Guest' },
];

/** 레거시 플레인 텍스트 글 → 에디터용 HTML */
function textToHtml(text: string): string {
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return text
    .split(/\n+/)
    .filter(line => line.trim())
    .map(line => `<p>${esc(line)}</p>`)
    .join('');
}

/** HTML → 플레인 텍스트 (목록 미리보기/레거시 호환) */
function htmlToText(html: string): string {
  const div = document.createElement('div');
  div.innerHTML = html;
  return (div.textContent ?? '').replace(/\s+/g, ' ').trim();
}

const ALL_SUB_TAB = { key: 'all_sub' as const, label: 'All' };

/** 필터용 서브탭 = 'All' + 작성자별 카테고리 */
function subTabsFor(author: PlaygroundAuthorTab): { key: SubTabKey; label: string }[] {
  return [ALL_SUB_TAB, ...PLAYGROUND_CATEGORIES[author]];
}

const TAB_TO_AUTHOR: Record<'sangheon' | 'donghyeon', string> = {
  sangheon: '이상헌', donghyeon: '이동현',
};

// ── 비밀번호 모달 ──────────────────────────────────────────────────────────────
function PwModal({ title, onConfirm, onCancel }: {
  title: string;
  onConfirm: (pw: string) => Promise<boolean>;
  onCancel: () => void;
}) {
  const [pw, setPw]         = useState('');
  const [err, setErr]       = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (loading) return;
    setLoading(true);
    const ok = await onConfirm(pw);
    if (!ok) { setErr('비밀번호가 올바르지 않습니다'); setLoading(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-6">
      <div className="bg-white rounded-xl shadow-2xl p-8 max-w-sm w-full">
        <h3 className="text-lg font-semibold mb-4">{title}</h3>
        <input
          type="password" value={pw}
          onChange={e => { setPw(e.target.value); setErr(''); }}
          onKeyDown={e => e.key === 'Enter' && submit()}
          placeholder="비밀번호" autoFocus disabled={loading}
          className="w-full px-4 py-3 border border-[var(--line)] rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm mb-2"
        />
        {err && <p className="text-red-500 text-sm mb-3">{err}</p>}
        <div className="flex gap-2 mt-4">
          <button onClick={submit} disabled={loading}
            className="flex-1 py-2.5 bg-[var(--ink)] text-white rounded-lg text-sm font-medium hover:bg-[var(--accent)] transition-colors disabled:opacity-50">
            {loading ? '...' : '확인'}
          </button>
          <button onClick={onCancel}
            className="flex-1 py-2.5 border border-[var(--line)] rounded-lg text-sm text-[var(--ink)]/80 hover:bg-[var(--panel)] transition-colors">
            취소
          </button>
        </div>
      </div>
    </div>
  );
}

// ── 댓글 섹션 (독립 컴포넌트 — 훅을 여기서 호출) ──────────────────────────────
function CommentsSection({ postId, isAdmin }: { postId: string; isAdmin: boolean }) {
  const { comments } = useComments(postId);
  const [nick,         setNick]         = useState('');
  const [text,         setText]         = useState('');
  const [pw,           setPw]           = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Comment | null>(null);
  const [deletePw,     setDeletePw]     = useState('');
  const [deleteErr,    setDeleteErr]    = useState('');

  const handleAdd = async () => {
    if (!text.trim()) return;
    try {
      await addComment({ postId, authorName: nick.trim() || '익명', content: text, password: pw });
      setText(''); setNick(''); setPw('');
    } catch { /* logged */ }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    if (deletePw !== deleteTarget.password) { setDeleteErr('비밀번호가 올바르지 않습니다'); return; }
    try {
      await deleteComment(deleteTarget.id);
      setDeleteTarget(null); setDeletePw(''); setDeleteErr('');
    } catch { /* logged */ }
  };

  return (
    <div className="border-t border-[var(--line)] pt-8">
      <h3 className="text-sm font-semibold text-[var(--sub)] uppercase tracking-wide mb-6 flex items-center gap-2">
        <MessageSquare size={14} />댓글 {comments.length}
      </h3>

      <div className="space-y-4 mb-8">
        {comments.map(c => (
          <div key={c.id} className="flex gap-3">
            <div className="w-7 h-7 rounded-full bg-[var(--panel)] flex items-center justify-center shrink-0">
              <span className="text-xs font-medium text-[var(--sub)]">{c.authorName[0]}</span>
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{c.authorName}</span>
                  <span className="text-xs text-[var(--sub)]">{new Date(c.createdAt).toLocaleDateString('ko-KR')}</span>
                </div>
                <button
                  onClick={() => {
                    if (isAdmin) {
                      if (confirm('이 댓글을 삭제할까요?')) deleteComment(c.id);
                      return;
                    }
                    setDeleteTarget(c); setDeletePw(''); setDeleteErr('');
                  }}
                  className="p-1 hover:bg-[var(--panel)] rounded transition-colors">
                  <Trash2 size={11} className="text-[var(--sub)] hover:text-red-400" />
                </button>
              </div>
              <p className="text-sm text-[var(--ink)]/80 leading-relaxed">{c.content}</p>

              {/* 댓글 삭제 비밀번호 인라인 입력 */}
              {deleteTarget?.id === c.id && (
                <div className="mt-2 flex gap-2 items-center flex-wrap">
                  <input
                    type="password" value={deletePw}
                    onChange={e => { setDeletePw(e.target.value); setDeleteErr(''); }}
                    onKeyDown={e => e.key === 'Enter' && handleDelete()}
                    placeholder="댓글 비밀번호" autoFocus
                    className="flex-1 min-w-24 px-3 py-1.5 border border-[var(--line)] rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                  />
                  <button onClick={handleDelete}
                    className="px-3 py-1.5 bg-red-500 text-white text-xs rounded-lg hover:bg-red-600 transition-colors">
                    삭제
                  </button>
                  <button onClick={() => { setDeleteTarget(null); setDeleteErr(''); }}
                    className="px-3 py-1.5 border border-[var(--line)] text-xs text-[var(--ink)]/80 rounded-lg hover:bg-[var(--panel)] transition-colors">
                    취소
                  </button>
                  {deleteErr && <p className="text-red-500 text-xs w-full mt-1">{deleteErr}</p>}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* 댓글 작성 */}
      <div className="flex gap-3 items-start">
        <div className="flex-1 space-y-2">
          <div className="flex gap-2">
            <input type="text"     value={nick} onChange={e => setNick(e.target.value)} placeholder="닉네임 (선택)"
              className="flex-1 px-4 py-2.5 border border-[var(--line)] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]" />
            <input type="password" value={pw}   onChange={e => setPw(e.target.value)}   placeholder="비밀번호 (삭제용)"
              className="flex-1 px-4 py-2.5 border border-[var(--line)] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]" />
          </div>
          <textarea
            value={text} onChange={e => setText(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleAdd(); }}
            placeholder="댓글을 입력하세요 (Ctrl+Enter 등록)" rows={2}
            className="w-full px-4 py-2.5 border border-[var(--line)] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)] resize-none"
          />
        </div>
        <button onClick={handleAdd} disabled={!text.trim()}
          className="px-4 py-2.5 bg-[var(--ink)] text-white text-sm rounded-lg disabled:opacity-40 hover:bg-[var(--accent)] transition-colors self-end">
          등록
        </button>
      </div>
    </div>
  );
}

// ── 메인 컴포넌트 ──────────────────────────────────────────────────────────────
export function Playground() {
  const { posts, loading: postsLoading } = usePosts();
  const member = useMember();

  const [tab,        setTab]        = useState<TabType>('all');
  const [subTab,     setSubTab]     = useState<SubTabKey>('all_sub');
  const [view,       setView]       = useState<ViewMode>('list');
  const [activePost, setActivePost] = useState<Post | null>(null);

  // 글 작성/수정 폼 (본문은 TipTap 리치 에디터)
  const [formTitle,    setFormTitle]    = useState('');
  const [formHtml,     setFormHtml]     = useState<string | null>(null);
  const [formSubCat,   setFormSubCat]   = useState<PostSubCategory>('cs');
  const [formPw,       setFormPw]       = useState('');
  const [guestNick,    setGuestNick]    = useState('');
  const [submitting,   setSubmitting]   = useState(false);
  const [submitError,  setSubmitError]  = useState('');
  const editorRef = useRef<Editor | null>(null);
  const pathsRef  = useRef<string[]>([]);   // 에디터로 업로드한 이미지 storagePath

  // 라이트박스
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  // 모달
  const [showAuth,      setShowAuth]      = useState(false);
  const [showPwModal,   setShowPwModal]   = useState(false);
  const [pendingAction, setPendingAction] = useState<'create' | 'edit' | 'delete' | null>(null);

  const isAdminTab = tab === 'sangheon' || tab === 'donghyeon';
  const currentSubTabs  = isAdminTab ? subTabsFor(tab as PlaygroundAuthorTab)        : [];
  const currentFormCats = isAdminTab ? PLAYGROUND_CATEGORIES[tab as PlaygroundAuthorTab] : [];

  // activePost를 실시간 posts와 동기화
  useEffect(() => {
    if (!activePost?.id || view !== 'detail') return;
    const updated = posts.find(p => p.id === activePost.id);
    if (updated) setActivePost(updated);
    else { setView('list'); setActivePost(null); }
  }, [posts]); // eslint-disable-line react-hooks/exhaustive-deps

  // ESC: 라이트박스 닫기
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && lightboxUrl) setLightboxUrl(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxUrl]);

  // ── 필터 ──────────────────────────────────────────────────────────────────
  const visible = posts.filter(p => {
    if (tab === 'all')       return true;
    if (tab === 'guest')     return p.author === 'guest';
    if (tab === 'sangheon')  return p.author === '이상헌' && (subTab === 'all_sub' || p.category === subTab);
    if (tab === 'donghyeon') return p.author === '이동현' && (subTab === 'all_sub' || p.category === subTab);
    return false;
  })
  .sort((a, b) => {
    if (a.category === 'notice' && b.category !== 'notice') return -1;
    if (a.category !== 'notice' && b.category === 'notice') return 1;
    
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const goList = () => {
    setView('list'); setActivePost(null);
    setPendingAction(null); setShowPwModal(false);
  };

  // ── 글 작성 폼 열기 ────────────────────────────────────────────────────────
  const openCreate = () => {
    setFormTitle(''); setFormPw('');
    setGuestNick(''); setFormSubCat('cs');
    setSubmitError('');
    pathsRef.current = [];
    editorRef.current = null;
    setFormHtml('');
    setView('create');
  };

  // ── 글 작성 버튼 ───────────────────────────────────────────────────────────
  const handleCreateClick = () => {
    if (tab === 'guest') { openCreate(); return; }
    if (!member) {
      setPendingAction('create');
      setShowAuth(true);
      return;
    }
    openCreate();
  };

  // ── 멤버 로그인 성공 (작성 대기 중이었으면 폼 열기) ─────────────────────────
  const handleMemberAuthSuccess = () => {
    if (pendingAction === 'create') openCreate();
    setPendingAction(null);
  };

  const openEditForm = (post: Post) => {
    setFormTitle(post.title);
    setFormSubCat((post.category as PostSubCategory) || 'cs');
    setSubmitError('');
    pathsRef.current = [];
    editorRef.current = null;
    setFormHtml(post.contentHtml || textToHtml(post.content));
    setView('edit');
  };

  // ── 수정/삭제 비밀번호 확인 (guest 글) ──────────────────────────────────────
  const handlePwConfirm = async (pw: string): Promise<boolean> => {
    if (!activePost || !activePost.password || pw !== activePost.password) return false;
    setShowPwModal(false);

    if (pendingAction === 'edit') {
      openEditForm(activePost);
    } else if (pendingAction === 'delete') {
      await deletePost(activePost.id, activePost.storagePaths);
      goList();
    }
    setPendingAction(null);
    return true;
  };

  const requestAction = async (action: 'edit' | 'delete') => {
    if (!activePost) return;
    const isGuestPost = activePost.author === 'guest';

    // 로그인한 멤버: 본인 글 수정/삭제 + guest 글 삭제 가능
    if (member && (activePost.author === member.name || (isGuestPost && action === 'delete'))) {
      if (action === 'delete') {
        if (confirm('이 글을 삭제할까요?')) {
          await deletePost(activePost.id, activePost.storagePaths);
          goList();
        }
      } else {
        openEditForm(activePost);
      }
      return;
    }

    // guest 글: 작성 시 비밀번호로 확인
    if (isGuestPost) {
      setPendingAction(action);
      setShowPwModal(true);
      return;
    }

    // 멤버 글인데 비로그인 → 로그인 유도
    setPendingAction(null);
    setShowAuth(true);
  };

  // ── 글 등록 ────────────────────────────────────────────────────────────────
  const submitCreate = async () => {
    const editor = editorRef.current;
    if (!formTitle.trim() || !editor || submitting) return;
    if (editor.isEmpty) { setSubmitError('내용을 입력하세요'); return; }
    setSubmitting(true);
    setSubmitError('');
    try {
      const html = editor.getHTML();
      const author = isAdminTab ? (member?.name ?? TAB_TO_AUTHOR[tab as 'sangheon' | 'donghyeon']) : 'guest';
      await addPost({
        title:        formTitle,
        content:      htmlToText(html),
        contentHtml:  html,
        author,
        authorName:   isAdminTab ? author : (guestNick.trim() || '익명'),
        category:     isAdminTab ? formSubCat : 'general',
        password:     isAdminTab ? '' : formPw,
        imageUrls:    [],
        storagePaths: pathsRef.current,
      });
      goList();
    } catch (err) {
      console.error('[playground] submitCreate error:', err);
      setSubmitError(err instanceof Error ? err.message : '등록 중 오류가 발생했습니다');
    } finally {
      setSubmitting(false);
    }
  };

  // ── 글 수정 ────────────────────────────────────────────────────────────────
  const submitEdit = async () => {
    const editor = editorRef.current;
    if (!activePost || !formTitle.trim() || !editor || submitting) return;
    if (editor.isEmpty) { setSubmitError('내용을 입력하세요'); return; }
    setSubmitting(true);
    try {
      const html = editor.getHTML();
      const isAdmin = activePost.author !== 'guest';
      await updatePost(activePost.id, {
        title:        formTitle,
        content:      htmlToText(html),
        contentHtml:  html,
        storagePaths: [...activePost.storagePaths, ...pathsRef.current],
        ...(isAdmin ? { category: formSubCat } : {}),
      });
      setView('detail');
    } catch { /* logged */ }
    finally  { setSubmitting(false); }
  };

  // ── 렌더 ──────────────────────────────────────────────────────────────────
  return (
    <div className="max-w-4xl mx-auto px-6 py-16 w-full">

      {/* 헤더 */}
      <div className="flex items-center justify-between mb-10">
        <div className="flex items-center gap-3">
          {view !== 'list' && (
            <button onClick={goList} className="p-2 hover:bg-[var(--panel)] rounded-lg transition-colors">
              <ChevronLeft size={20} className="text-[var(--ink)]/80" />
            </button>
          )}
          <h1 className="text-4xl font-bold tracking-tight">Playground</h1>
        </div>
        {view === 'list' && tab !== 'all' && (
          <button onClick={handleCreateClick}
            className="flex items-center gap-2 px-5 py-2.5 bg-[var(--ink)] text-white text-sm font-medium rounded-lg hover:bg-[var(--accent)] transition-colors">
            <Plus size={15} />글 작성
          </button>
        )}
      </div>

      {/* 메인 탭 */}
      <div className="flex border-b border-[var(--line)]">
        {MAIN_TABS.map(t => (
          <button key={t.key}
            onClick={() => { setTab(t.key); setView('list'); setActivePost(null); setSubTab('all_sub'); }}
            className={`px-5 py-3 text-sm font-medium transition-colors relative ${tab === t.key ? 'text-[var(--ink)]' : 'text-[var(--sub)] hover:text-[var(--ink)]/80'}`}>
            {t.label}
            {tab === t.key && (
              <motion.div layoutId="pgTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--accent)]"
                transition={{ type: 'spring', stiffness: 400, damping: 35 }} />
            )}
          </button>
        ))}
      </div>

      {/* 서브 탭 */}
      <AnimatePresence>
        {isAdminTab && view === 'list' && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="flex gap-2 pt-3 pb-4 border-b border-[var(--line)] overflow-hidden">
            {currentSubTabs.map(s => (
              <button key={s.key} onClick={() => setSubTab(s.key)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${subTab === s.key ? 'bg-[var(--panel)] text-[var(--accent)] border border-[var(--accent)]' : 'text-[var(--sub)] hover:bg-[var(--panel)] border border-transparent'}`}>
                {s.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── 목록 ── */}
      {view === 'list' && (
        <div className="mt-0">
          {postsLoading ? (
            <div className="text-center py-20 text-[var(--sub)] text-sm">불러오는 중...</div>
          ) : visible.length === 0 ? (
            <div className="text-center py-20 text-[var(--sub)] text-sm">게시글이 없습니다</div>
          ) : (
            visible.map((post, i) => (
              <motion.div key={post.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                onClick={() => { setActivePost(post); setView('detail'); }}
                className="flex items-center justify-between py-4 border-b border-[var(--line)] cursor-pointer hover:bg-[var(--panel)] px-2 -mx-2 rounded-lg transition-colors group">
                <div className="flex items-center gap-3 min-w-0">
                  {post.category === 'notice' && (
                    <span className="shrink-0 text-xs font-semibold px-2 py-0.5 bg-[var(--accent)] text-white rounded">공지</span>
                  )}
                  {post.imageUrls.length > 0 && (
                    <Image size={12} className="text-[var(--accent)] shrink-0" />
                  )}
                  <span className="text-sm font-medium text-[var(--ink)] truncate group-hover:text-[var(--accent)] transition-colors">{post.title}</span>
                </div>
                <div className="flex items-center gap-4 shrink-0 ml-4">
                  <span className="text-xs text-[var(--accent)] font-medium">{post.authorName}</span>
                  <span className="text-xs text-[var(--sub)]">{new Date(post.createdAt).toLocaleDateString('ko-KR')}</span>
                </div>
              </motion.div>
            ))
          )}
        </div>
      )}

      {/* ── 상세 ── */}
      {view === 'detail' && activePost && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pt-8">
          <div className="pb-6 border-b border-[var(--line)] mb-8">
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-2xl font-semibold leading-tight">{activePost.title}</h2>
              {(member || activePost.author === 'guest') && (
                <div className="flex gap-2 shrink-0">
                  <button onClick={() => requestAction('edit')}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-[var(--sub)] border border-[var(--line)] rounded-lg hover:bg-[var(--panel)] transition-colors">
                    <Pencil size={11} />수정
                  </button>
                  <button onClick={() => requestAction('delete')}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-red-500 border border-red-100 rounded-lg hover:bg-red-50 transition-colors">
                    <Trash2 size={11} />삭제
                  </button>
                </div>
              )}
            </div>
            <div className="flex items-center gap-3 mt-3">
              <span className="text-sm font-medium text-[var(--accent)]">{activePost.authorName}</span>
              <span className="text-[var(--line)]">·</span>
              <span className="text-xs text-[var(--sub)]">{new Date(activePost.createdAt).toLocaleDateString('ko-KR')}</span>
              {activePost.updatedAt && <span className="text-xs text-[var(--sub)]">(수정됨)</span>}
              {activePost.category !== 'general' && (
                <span className="text-xs px-2 py-0.5 bg-[var(--panel)] text-[var(--sub)] rounded">{activePost.category.toUpperCase()}</span>
              )}
            </div>
          </div>

          {activePost.contentHtml ? (
            <div className="ds-prose mb-8" dangerouslySetInnerHTML={{ __html: activePost.contentHtml }} />
          ) : (
            <p className="text-[var(--ink)] leading-relaxed whitespace-pre-wrap text-sm mb-8">
              {activePost.content}
            </p>
          )}

          {/* 게시글 이미지 (레거시 첨부 — 리치 에디터 글은 본문에 포함) */}
          {!activePost.contentHtml && activePost.imageUrls.length > 0 && (
            <div className="flex gap-3 flex-wrap mb-10">
              {activePost.imageUrls.map((url, i) => (
                <img
                  key={i}
                  src={url}
                  alt={`image-${i + 1}`}
                  className="w-28 h-28 object-cover rounded-xl cursor-zoom-in hover:opacity-90 transition-opacity"
                  onClick={() => setLightboxUrl(url)}
                  title="클릭하면 크게 볼 수 있습니다"
                />
              ))}
            </div>
          )}

          {/* 댓글 섹션 (독립 컴포넌트) */}
          <CommentsSection postId={activePost.id} isAdmin={!!member} />
        </motion.div>
      )}

      {/* ── 작성 / 수정 폼 ── */}
      {(view === 'create' || view === 'edit') && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pt-8">
          <h2 className="text-xl font-semibold mb-6">{view === 'create' ? '글 작성' : '글 수정'}</h2>

          {isAdminTab && (
            <div className="mb-4">
              <label className="block text-xs font-medium text-[var(--sub)] mb-1.5">카테고리</label>
              <select value={formSubCat} onChange={e => setFormSubCat(e.target.value as PostSubCategory)}
                className="w-full px-4 py-2.5 border border-[var(--line)] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)] bg-white">
                {currentFormCats.map(s => (
                  <option key={s.key} value={s.key}>{s.label}</option>
                ))}
              </select>
            </div>
          )}

          {tab === 'guest' && view === 'create' && (
            <div className="mb-4">
              <label className="block text-xs font-medium text-[var(--sub)] mb-1.5">닉네임</label>
              <input type="text" value={guestNick} onChange={e => setGuestNick(e.target.value)} placeholder="닉네임 (선택)"
                className="w-full px-4 py-2.5 border border-[var(--line)] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]" />
            </div>
          )}

          <div className="mb-4">
            <label className="block text-xs font-medium text-[var(--sub)] mb-1.5">제목</label>
            <input type="text" value={formTitle} onChange={e => setFormTitle(e.target.value)} placeholder="제목을 입력하세요"
              className="w-full px-4 py-2.5 border border-[var(--line)] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]" />
          </div>

          <div className="mb-4">
            <label className="block text-xs font-medium text-[var(--sub)] mb-1.5">내용</label>
            {formHtml !== null && (
              <RichEditor
                initialHtml={formHtml}
                storageFolder="posts"
                onImageUploaded={p => pathsRef.current.push(p)}
                onReady={e => { editorRef.current = e; }}
              />
            )}
          </div>

          {tab === 'guest' && view === 'create' && (
            <div className="mb-6">
              <label className="block text-xs font-medium text-[var(--sub)] mb-1.5">
                비밀번호 <span className="text-[var(--sub)] font-normal">(수정·삭제 시 필요)</span>
              </label>
              <input type="password" value={formPw} onChange={e => setFormPw(e.target.value)} placeholder="비밀번호 설정"
                className="w-full px-4 py-2.5 border border-[var(--line)] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]" />
            </div>
          )}

          {submitError && (
            <p className="text-red-500 text-sm mb-4 p-3 bg-red-50 rounded-lg">{submitError}</p>
          )}

          <div className="flex gap-3 pt-2">
            <button onClick={view === 'create' ? submitCreate : submitEdit}
              disabled={!formTitle.trim() || submitting}
              className="px-6 py-2.5 bg-[var(--ink)] text-white text-sm font-medium rounded-lg disabled:opacity-40 hover:bg-[var(--accent)] transition-colors">
              {submitting ? '처리 중...' : view === 'create' ? '등록하기' : '수정하기'}
            </button>
            <button onClick={() => { setView(activePost ? 'detail' : 'list'); setPendingAction(null); }}
              className="px-6 py-2.5 border border-[var(--line)] text-sm text-[var(--ink)]/80 rounded-lg hover:bg-[var(--panel)] transition-colors">
              취소
            </button>
          </div>
        </motion.div>
      )}

      {/* 멤버 로그인 */}
      {showAuth && (
        <MemberAuth
          onClose={() => setShowAuth(false)}
          onSuccess={handleMemberAuthSuccess}
        />
      )}

      {/* 비밀번호 확인 모달 */}
      {showPwModal && (
        <PwModal
          title="비밀번호 입력"
          onConfirm={handlePwConfirm}
          onCancel={() => { setShowPwModal(false); setPendingAction(null); }}
        />
      )}


      {/* ── 라이트박스 ── */}
      <AnimatePresence>
        {lightboxUrl && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
            onClick={() => setLightboxUrl(null)}>
            <button
              className="absolute top-4 right-4 w-10 h-10 bg-white/10 rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-colors"
              onClick={() => setLightboxUrl(null)}>
              <X size={20} />
            </button>
            <p className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/30 text-xs whitespace-nowrap">
              ESC 또는 클릭으로 닫기
            </p>
            <motion.img
              initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
              src={lightboxUrl}
              alt=""
              className="max-w-full max-h-[85vh] object-contain rounded-lg"
              onClick={e => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
