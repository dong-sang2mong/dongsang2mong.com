import { useState, useEffect, useRef } from 'react';
import { X, Plus, ChevronLeft, Pencil, Trash2, MessageSquare, Image } from 'lucide-react';
import { dataStore } from '../../store/dataStore';
import type { PostSubCategory, AdminKey } from '../../types';
import { PLAYGROUND_CATEGORIES, type PlaygroundAuthorTab } from '../../config/playgroundCategories';
import { usePosts, addPost, updatePost, deletePost, type Post } from '../../../lib/posts';
import { useComments, addComment, deleteComment, type Comment } from '../../../lib/comments';

interface Props { onClose: () => void }

type TabType   = 'all' | 'sangheon' | 'donghyeon' | 'guest';
type ViewMode  = 'list' | 'detail' | 'create' | 'edit';
type SubTabKey = PostSubCategory | 'all_sub';

const ADMIN_LABELS: Record<AdminKey, string> = { sangheon: '이상헌', donghyeon: '이동현' };
const AUTHOR_BY_TAB: Record<'sangheon' | 'donghyeon', string> = { sangheon: '이상헌', donghyeon: '이동현' };

const ALL_SUB_TAB = { key: 'all_sub' as const, label: 'All' };

/** 필터용 서브탭 = 'All' + 작성자별 카테고리 */
function subTabsFor(author: PlaygroundAuthorTab): { key: SubTabKey; label: string }[] {
  return [ALL_SUB_TAB, ...PLAYGROUND_CATEGORIES[author]];
}

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '9px 12px',
  background: '#0f0f1a', border: '1px solid #2d2d4e',
  color: '#e2e8f0', borderRadius: 8, fontSize: 14,
};

// ── 모달 ───────────────────────────────────────────────────────────────────────

function AdminSetupModal({ adminKey, onDone, onCancel }: { adminKey: AdminKey; onDone: () => void; onCancel: () => void }) {
  const [pw, setPw]   = useState('');
  const [pw2, setPw2] = useState('');
  const [err, setErr] = useState('');
  const handle = () => {
    if (pw.length < 4) { setErr('4자 이상 입력해주세요'); return; }
    if (pw !== pw2)    { setErr('비밀번호가 일치하지 않습니다'); return; }
    dataStore.setAdminPassword(adminKey, pw);
    onDone();
  };
  return (
    <div className="pw-modal-bg">
      <div className="pw-modal">
        <h3 style={{ marginBottom: 8, fontWeight: 600 }}>{ADMIN_LABELS[adminKey]} 비밀번호 설정</h3>
        <p style={{ fontSize: 13, color: '#94a3b8', marginBottom: 16 }}>처음 사용하는 경우 비밀번호를 설정해주세요</p>
        <input type="password" value={pw}  onChange={e => setPw(e.target.value)}  placeholder="새 비밀번호 (4자 이상)" style={inputStyle} />
        <input type="password" value={pw2} onChange={e => setPw2(e.target.value)} onKeyDown={e => e.key === 'Enter' && handle()} placeholder="비밀번호 확인" style={{ ...inputStyle, marginTop: 8 }} />
        {err && <p style={{ color: '#f87171', fontSize: 13, marginTop: 6 }}>{err}</p>}
        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <button onClick={handle}    className="overlay-btn-primary"   style={{ flex: 1 }}>설정하기</button>
          <button onClick={onCancel}  className="overlay-btn-secondary" style={{ flex: 1 }}>취소</button>
        </div>
      </div>
    </div>
  );
}

function PwModal({ title, onConfirm, onCancel }: {
  title: string;
  onConfirm: (pw: string) => Promise<boolean>;
  onCancel: () => void;
}) {
  const [pw,      setPw]      = useState('');
  const [err,     setErr]     = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (loading) return;
    setLoading(true);
    const ok = await onConfirm(pw);
    if (!ok) { setErr('비밀번호가 올바르지 않습니다'); setLoading(false); }
  };

  return (
    <div className="pw-modal-bg">
      <div className="pw-modal">
        <h3 style={{ marginBottom: 16, fontWeight: 600 }}>{title}</h3>
        <input
          type="password" value={pw}
          onChange={e => setPw(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && submit()}
          placeholder="비밀번호" autoFocus
          style={inputStyle} disabled={loading}
        />
        {err && <p style={{ color: '#f87171', fontSize: 13, marginTop: 6, marginBottom: 4 }}>{err}</p>}
        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <button onClick={submit}    disabled={loading} className="overlay-btn-primary"   style={{ flex: 1 }}>{loading ? '...' : '확인'}</button>
          <button onClick={onCancel}                     className="overlay-btn-secondary" style={{ flex: 1 }}>취소</button>
        </div>
      </div>
    </div>
  );
}

// ── 댓글 섹션 (훅을 독립 컴포넌트 안에서 호출) ────────────────────────────────

function CommentsSection({ postId }: { postId: string }) {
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
    <div style={{ borderTop: '1px solid #1e1e3a', paddingTop: 20 }}>
      <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
        <MessageSquare size={14} />댓글 {comments.length}개
      </h4>

      {comments.map(c => (
        <div key={c.id} style={{ padding: '10px 0', borderBottom: '1px solid #1a1a2e' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span style={{ fontSize: 13, fontWeight: 500, color: '#a5b4fc' }}>{c.authorName}</span>
              <span style={{ fontSize: 11, color: '#555' }}>{new Date(c.createdAt).toLocaleDateString('ko-KR')}</span>
            </div>
            <button
              onClick={() => { setDeleteTarget(c); setDeletePw(''); setDeleteErr(''); }}
              style={{ background: 'transparent', border: 'none', color: '#555', cursor: 'pointer', padding: 2, display: 'flex' }}>
              <Trash2 size={12} />
            </button>
          </div>
          <p style={{ fontSize: 13, color: '#94a3b8', lineHeight: 1.6 }}>{c.content}</p>

          {/* 댓글 삭제 비밀번호 인라인 입력 */}
          {deleteTarget?.id === c.id && (
            <div style={{ marginTop: 8, display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
              <input
                type="password" value={deletePw}
                onChange={e => { setDeletePw(e.target.value); setDeleteErr(''); }}
                onKeyDown={e => e.key === 'Enter' && handleDelete()}
                placeholder="댓글 비밀번호" autoFocus
                style={{ ...inputStyle, fontSize: 12, padding: '5px 8px', flex: 1, minWidth: 120 }}
              />
              <button onClick={handleDelete}                              className="overlay-btn-primary"   style={{ fontSize: 12, padding: '5px 10px' }}>삭제</button>
              <button onClick={() => { setDeleteTarget(null); setDeleteErr(''); }} className="overlay-btn-secondary" style={{ fontSize: 12, padding: '5px 10px' }}>취소</button>
              {deleteErr && <p style={{ color: '#f87171', fontSize: 12, width: '100%', margin: 0 }}>{deleteErr}</p>}
            </div>
          )}
        </div>
      ))}

      {/* 댓글 작성 */}
      <div style={{ marginTop: 16, display: 'flex', gap: 8 }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
            <input type="text"     value={nick} onChange={e => setNick(e.target.value)} placeholder="닉네임 (선택)"    style={{ ...inputStyle, fontSize: 13, padding: '7px 10px', flex: 1 }} />
            <input type="password" value={pw}   onChange={e => setPw(e.target.value)}   placeholder="비밀번호 (삭제용)" style={{ ...inputStyle, fontSize: 13, padding: '7px 10px', flex: 1 }} />
          </div>
          <textarea
            value={text} onChange={e => setText(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleAdd(); }}
            placeholder="댓글을 입력하세요 (Ctrl+Enter 등록)" rows={2}
            style={{ ...inputStyle, resize: 'none', fontSize: 13 }}
          />
        </div>
        <button onClick={handleAdd} className="overlay-btn-primary" disabled={!text.trim()} style={{ alignSelf: 'flex-end', padding: '8px 14px' }}>
          등록
        </button>
      </div>
    </div>
  );
}

// ── 메인 컴포넌트 ──────────────────────────────────────────────────────────────

export function PlaygroundOverlay({ onClose }: Props) {
  const { posts, loading: postsLoading } = usePosts();

  const [tab,        setTab]        = useState<TabType>('all');
  const [subCat,     setSubCat]     = useState<SubTabKey>('all_sub');
  const [viewMode,   setViewMode]   = useState<ViewMode>('list');
  const [activePost, setActivePost] = useState<Post | null>(null);

  // 글 작성/수정 폼
  const [formTitle,    setFormTitle]    = useState('');
  const [formContent,  setFormContent]  = useState('');
  const [formPw,       setFormPw]       = useState('');
  const [formSubCat,   setFormSubCat]   = useState<PostSubCategory>('cs');
  const [guestNick,    setGuestNick]    = useState('');
  const [submitting,   setSubmitting]   = useState(false);
  const [submitError,  setSubmitError]  = useState('');

  // 이미지 업로드
  const [formFiles,    setFormFiles]    = useState<File[]>([]);
  const [formPreviews, setFormPreviews] = useState<string[]>([]);
  const formFileRef = useRef<HTMLInputElement>(null);

  // 라이트박스
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  // 어드민 검증 비밀번호
  const [adminVerifiedPw, setAdminVerifiedPw] = useState('');

  // 모달
  const [showAdminSetup,     setShowAdminSetup]     = useState<AdminKey | null>(null);
  const [pendingCreateAdmin, setPendingCreateAdmin] = useState<AdminKey | null>(null);
  const [pendingAction,      setPendingAction]      = useState<'edit' | 'delete' | null>(null);
  const [showPwModal,        setShowPwModal]        = useState(false);

  // activePost를 실시간 posts 데이터와 동기화
  useEffect(() => {
    if (!activePost?.id || viewMode !== 'detail') return;
    const updated = posts.find(p => p.id === activePost.id);
    if (updated) setActivePost(updated);
    else         { setViewMode('list'); setActivePost(null); }
  }, [posts]); // eslint-disable-line react-hooks/exhaustive-deps

  // ESC: 라이트박스 닫기
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && lightboxUrl) setLightboxUrl(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxUrl]);

  // ── 필터링 ──────────────────────────────────────────────────────────────────
  const visiblePosts = posts.filter(p => {
    if (tab === 'all')       return true;
    if (tab === 'guest')     return p.author === 'guest';
    if (tab === 'sangheon')  return p.author === '이상헌' && (subCat === 'all_sub' || p.category === subCat);
    if (tab === 'donghyeon') return p.author === '이동현' && (subCat === 'all_sub' || p.category === subCat);
    return false;
  });

  const isAdminTab = tab === 'sangheon' || tab === 'donghyeon';
  const currentSubCats  = isAdminTab ? subTabsFor(tab as PlaygroundAuthorTab)             : [];
  const currentFormCats = isAdminTab ? PLAYGROUND_CATEGORIES[tab as PlaygroundAuthorTab]  : [];

  // ── 탭 변경 ─────────────────────────────────────────────────────────────────
  const changeTab = (t: TabType) => {
    setTab(t); setViewMode('list'); setActivePost(null); setSubCat('all_sub');
  };

  // ── 파일 선택 ────────────────────────────────────────────────────────────────
  const handleFormFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []);
    if (!selected.length) return;
    setFormFiles(prev => [...prev, ...selected]);
    Promise.all(
      selected.map(f => new Promise<string>(res => {
        const r = new FileReader();
        r.onloadend = () => res(r.result as string);
        r.readAsDataURL(f);
      })),
    ).then(urls => setFormPreviews(prev => [...prev, ...urls]));
  };

  const removeFormFile = (i: number) => {
    setFormFiles(prev    => prev.filter((_, idx) => idx !== i));
    setFormPreviews(prev => prev.filter((_, idx) => idx !== i));
    if (formFileRef.current) formFileRef.current.value = '';
  };

  // ── 글 작성 폼 열기 ──────────────────────────────────────────────────────────
  const openCreateForm = () => {
    setFormTitle(''); setFormContent(''); setFormPw('');
    setFormSubCat('cs'); setGuestNick('');
    setFormFiles([]); setFormPreviews([]); setSubmitError('');
    if (formFileRef.current) formFileRef.current.value = '';
    setViewMode('create');
  };

  // ── 작성 버튼 클릭 ───────────────────────────────────────────────────────────
  const handleClickCreate = () => {
    if (isAdminTab) {
      const key = tab as AdminKey;
      if (!dataStore.isAdminPasswordSet(key)) {
        setShowAdminSetup(key);
        setPendingCreateAdmin(key);
        return;
      }
      setPendingAction(null);
      setShowPwModal(true);
    } else if (tab === 'guest') {
      openCreateForm();
    }
  };

  // ── 관리자 비밀번호 확인 ─────────────────────────────────────────────────────
  const handleAdminPwConfirm = async (pw: string): Promise<boolean> => {
    const key = tab as AdminKey;

    if (pendingAction === null) {
      if (!dataStore.verifyAdminPassword(key, pw)) return false;
      setAdminVerifiedPw(pw);
      setShowPwModal(false);
      openCreateForm();
      return true;
    }

    if (!activePost || pw !== activePost.password) return false;
    setShowPwModal(false);

    if (pendingAction === 'edit') {
      setFormTitle(activePost.title);
      setFormContent(activePost.content);
      setFormSubCat((activePost.category as PostSubCategory) || 'cs');
      setViewMode('edit');
    } else if (pendingAction === 'delete') {
      await deletePost(activePost.id, activePost.storagePaths);
      setViewMode('list');
      setActivePost(null);
    }
    setPendingAction(null);
    return true;
  };

  // ── Guest 비밀번호 확인 ──────────────────────────────────────────────────────
  const handleGuestPwConfirm = async (pw: string): Promise<boolean> => {
    if (!activePost || pw !== activePost.password) return false;
    setShowPwModal(false);

    if (pendingAction === 'edit') {
      setFormTitle(activePost.title);
      setFormContent(activePost.content);
      setViewMode('edit');
    } else if (pendingAction === 'delete') {
      await deletePost(activePost.id, activePost.storagePaths);
      setViewMode('list');
      setActivePost(null);
    }
    setPendingAction(null);
    return true;
  };

  // ── 글 등록 ─────────────────────────────────────────────────────────────────
  const handleSubmitCreate = async () => {
    if (!formTitle.trim() || !formContent.trim() || submitting) return;
    setSubmitting(true);
    setSubmitError('');
    try {
      const isAdmin  = isAdminTab;
      const author   = isAdmin ? AUTHOR_BY_TAB[tab as 'sangheon' | 'donghyeon'] : 'guest';
      await addPost(
        {
          title:      formTitle,
          content:    formContent,
          author,
          authorName: isAdmin ? author : (guestNick.trim() || '익명'),
          category:   isAdmin ? formSubCat : 'general',
          password:   isAdmin ? adminVerifiedPw : formPw,
        },
        formFiles,
      );
      setViewMode('list');
    } catch (err) {
      console.error('[playground] addPost error:', err);
      setSubmitError(err instanceof Error ? err.message : '등록 중 오류가 발생했습니다');
    } finally {
      setSubmitting(false);
    }
  };

  // ── 글 수정 ─────────────────────────────────────────────────────────────────
  const handleSubmitEdit = async () => {
    if (!activePost || !formTitle.trim() || !formContent.trim() || submitting) return;
    setSubmitting(true);
    try {
      const isAdmin = activePost.author !== 'guest';
      await updatePost(activePost.id, {
        title:   formTitle,
        content: formContent,
        ...(isAdmin ? { category: formSubCat } : {}),
      });
      setViewMode('detail');
    } catch {
      /* logged */
    } finally {
      setSubmitting(false);
    }
  };

  const requestAction = (action: 'edit' | 'delete') => {
    setPendingAction(action);
    setShowPwModal(true);
  };

  // ── 렌더 ────────────────────────────────────────────────────────────────────
  return (
    <div className="overlay-panel">
      <div className="overlay-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {viewMode !== 'list' && (
            <button
              onClick={() => { setViewMode('list'); setActivePost(null); setPendingAction(null); setShowPwModal(false); }}
              style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 4 }}>
              <ChevronLeft size={20} />
            </button>
          )}
          <h2 style={{ fontSize: 22, fontWeight: 600 }}>술집 · 게시판</h2>
        </div>
        <button onClick={onClose} className="overlay-close-btn"><X size={20} /></button>
      </div>

      {/* 메인 탭 */}
      <div style={{ display: 'flex', borderBottom: '1px solid #1e1e3a', padding: '0 24px' }}>
        {([['all', 'ALL'], ['sangheon', '이상헌'], ['donghyeon', '이동현'], ['guest', 'Guest']] as [TabType, string][]).map(([key, label]) => (
          <button
            key={key}
            onClick={() => changeTab(key)}
            style={{
              padding: '10px 16px', background: 'transparent', border: 'none',
              color: tab === key ? '#6366f1' : '#555',
              fontSize: 14, fontWeight: tab === key ? 600 : 400, cursor: 'pointer',
              borderBottom: tab === key ? '2px solid #6366f1' : '2px solid transparent',
              marginBottom: -1,
            }}>
            {label}
          </button>
        ))}
      </div>

      {/* 서브 탭 */}
      {isAdminTab && viewMode === 'list' && (
        <div style={{ display: 'flex', gap: 4, padding: '8px 24px', borderBottom: '1px solid #1e1e3a' }}>
          {currentSubCats.map(sc => (
            <button key={sc.key} onClick={() => setSubCat(sc.key)} style={{
              padding: '4px 12px', fontSize: 12, borderRadius: 99, cursor: 'pointer',
              background: subCat === sc.key ? '#1e1e4e' : 'transparent',
              border:     `1px solid ${subCat === sc.key ? '#6366f1' : '#2d2d4e'}`,
              color:      subCat === sc.key ? '#a5b4fc' : '#555',
            }}>{sc.label}</button>
          ))}
        </div>
      )}

      <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', minHeight: 0 }}>

        {/* ── 목록 ─────────────────────────────────────────────────────────── */}
        {viewMode === 'list' && (
          <div style={{ flex: 1, overflowY: 'auto', padding: '0 24px', minHeight: 0 }}>
            {tab !== 'all' && (
              <div style={{ padding: '12px 0', display: 'flex', justifyContent: 'flex-end' }}>
                <button onClick={handleClickCreate} className="overlay-btn-primary" style={{ fontSize: 13, padding: '6px 14px' }}>
                  <Plus size={13} style={{ display: 'inline', marginRight: 4 }} />글 작성
                </button>
              </div>
            )}
            {postsLoading ? (
              <div style={{ textAlign: 'center', padding: '60px 0', color: '#555' }}>불러오는 중...</div>
            ) : visiblePosts.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 0', color: '#555' }}>게시글이 없습니다</div>
            ) : (
              visiblePosts.map(post => (
                <div
                  key={post.id}
                  onClick={() => { setActivePost(post); setViewMode('detail'); }}
                  style={{
                    padding: '14px 0', borderBottom: '1px solid #1e1e3a',
                    cursor: 'pointer', display: 'flex', justifyContent: 'space-between',
                    alignItems: 'center', gap: 12,
                  }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                      {post.category === 'notice' && (
                        <span style={{ background: '#6366f1', color: '#fff', fontSize: 10, padding: '1px 6px', borderRadius: 4, fontWeight: 600 }}>공지</span>
                      )}
                      {post.imageUrls.length > 0 && (
                        <Image size={11} style={{ color: '#6366f1', flexShrink: 0 }} />
                      )}
                      <span style={{ fontSize: 14, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{post.title}</span>
                    </div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <span style={{ fontSize: 12, color: '#6366f1' }}>{post.authorName}</span>
                      <span style={{ fontSize: 11, color: '#555' }}>{new Date(post.createdAt).toLocaleDateString('ko-KR')}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ── 상세 ─────────────────────────────────────────────────────────── */}
        {viewMode === 'detail' && activePost && (
          <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px', minHeight: 0 }}>
            <div style={{ marginBottom: 20, paddingBottom: 16, borderBottom: '1px solid #1e1e3a' }}>
              <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>{activePost.title}</h3>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 8 }}>
                <span style={{ color: '#6366f1', fontSize: 13 }}>{activePost.authorName}</span>
                <span style={{ fontSize: 12, color: '#555' }}>{new Date(activePost.createdAt).toLocaleDateString('ko-KR')}</span>
                {activePost.updatedAt && <span style={{ fontSize: 11, color: '#444' }}>(수정됨)</span>}
              </div>
              {tab !== 'all' && (
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={() => requestAction('edit')}   style={{ background: 'transparent', border: '1px solid #2d2d4e', color: '#94a3b8', fontSize: 12, padding: '4px 10px', borderRadius: 6, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}><Pencil size={11} />수정</button>
                  <button onClick={() => requestAction('delete')} style={{ background: 'transparent', border: '1px solid #2d2d4e', color: '#f87171', fontSize: 12, padding: '4px 10px', borderRadius: 6, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}><Trash2 size={11} />삭제</button>
                </div>
              )}
            </div>

            <p style={{ color: '#cbd5e1', fontSize: 14, lineHeight: 1.8, marginBottom: 20, whiteSpace: 'pre-wrap' }}>
              {activePost.content}
            </p>

            {/* 게시글 이미지 */}
            {activePost.imageUrls.length > 0 && (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24 }}>
                {activePost.imageUrls.map((url, i) => (
                  <img
                    key={i}
                    src={url}
                    alt={`image-${i + 1}`}
                    style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 8, cursor: 'zoom-in', flexShrink: 0 }}
                    onClick={() => setLightboxUrl(url)}
                    title="클릭하면 크게 볼 수 있습니다"
                  />
                ))}
              </div>
            )}

            {/* 댓글 섹션 (독립 컴포넌트 — 내부에서 useComments 호출) */}
            <CommentsSection postId={activePost.id} />
          </div>
        )}

        {/* ── 작성 / 수정 폼 ───────────────────────────────────────────────── */}
        {(viewMode === 'create' || viewMode === 'edit') && (
          <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px', minHeight: 0 }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>{viewMode === 'create' ? '글 작성' : '글 수정'}</h3>

            {isAdminTab && (
              <div style={{ marginBottom: 12 }}>
                <label style={{ fontSize: 12, color: '#94a3b8', display: 'block', marginBottom: 4 }}>카테고리</label>
                <select value={formSubCat} onChange={e => setFormSubCat(e.target.value as PostSubCategory)} style={{ ...inputStyle, cursor: 'pointer' }}>
                  {currentFormCats.map(sc => <option key={sc.key} value={sc.key}>{sc.label}</option>)}
                </select>
              </div>
            )}

            {tab === 'guest' && viewMode === 'create' && (
              <div style={{ marginBottom: 12 }}>
                <label style={{ fontSize: 12, color: '#94a3b8', display: 'block', marginBottom: 4 }}>닉네임</label>
                <input type="text" value={guestNick} onChange={e => setGuestNick(e.target.value)} placeholder="닉네임 (선택)" style={inputStyle} />
              </div>
            )}

            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 12, color: '#94a3b8', display: 'block', marginBottom: 4 }}>제목</label>
              <input type="text" value={formTitle} onChange={e => setFormTitle(e.target.value)} placeholder="제목을 입력하세요" style={inputStyle} />
            </div>

            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 12, color: '#94a3b8', display: 'block', marginBottom: 4 }}>내용</label>
              <textarea value={formContent} onChange={e => setFormContent(e.target.value)} rows={8} placeholder="내용을 입력하세요" style={{ ...inputStyle, resize: 'vertical' }} />
            </div>

            {/* 이미지 업로드 (작성 시에만) */}
            {viewMode === 'create' && (
              <div style={{ marginBottom: 12 }}>
                <label style={{ fontSize: 12, color: '#94a3b8', display: 'block', marginBottom: 4 }}>이미지 (선택)</label>
                <label style={{ display: 'block', cursor: 'pointer' }}>
                  <div style={{
                    border: '1px dashed #2d2d4e', borderRadius: 8, padding: '10px 12px',
                    color: '#555', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6,
                  }}>
                    <Image size={14} style={{ flexShrink: 0 }} />
                    {formFiles.length > 0 ? `${formFiles.length}개 파일 선택됨` : '클릭하여 이미지 선택 (여러 장 가능)'}
                  </div>
                  <input ref={formFileRef} type="file" accept="image/*" multiple onChange={handleFormFiles} style={{ display: 'none' }} />
                </label>
                {formPreviews.length > 0 && (
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                    {formPreviews.map((src, i) => (
                      <div key={i} style={{ position: 'relative' }}>
                        <img src={src} alt={`preview-${i}`} style={{ width: 60, height: 60, objectFit: 'cover', borderRadius: 6 }} />
                        <button
                          onClick={() => removeFormFile(i)}
                          style={{ position: 'absolute', top: -4, right: -4, width: 16, height: 16, borderRadius: '50%', background: '#f87171', border: 'none', color: '#fff', cursor: 'pointer', fontSize: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'guest' && viewMode === 'create' && (
              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 12, color: '#94a3b8', display: 'block', marginBottom: 4 }}>비밀번호 (수정/삭제에 사용)</label>
                <input type="password" value={formPw} onChange={e => setFormPw(e.target.value)} placeholder="비밀번호 설정" style={inputStyle} />
              </div>
            )}

            {submitError && (
              <p style={{ color: '#f87171', fontSize: 13, marginBottom: 12, padding: '8px 12px', background: '#1a0a0a', borderRadius: 8 }}>{submitError}</p>
            )}

            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={viewMode === 'create' ? handleSubmitCreate : handleSubmitEdit}
                className="overlay-btn-primary"
                disabled={!formTitle.trim() || !formContent.trim() || submitting}>
                {submitting ? '처리 중...' : viewMode === 'create' ? '등록하기' : '수정하기'}
              </button>
              <button onClick={() => { setViewMode(activePost ? 'detail' : 'list'); setPendingAction(null); }} className="overlay-btn-secondary">
                취소
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── 어드민 비밀번호 설정 ─────────────────────────────────────────────── */}
      {showAdminSetup && (
        <AdminSetupModal
          adminKey={showAdminSetup}
          onDone={() => {
            setShowAdminSetup(null);
            if (pendingCreateAdmin) { setPendingCreateAdmin(null); openCreateForm(); }
          }}
          onCancel={() => { setShowAdminSetup(null); setPendingCreateAdmin(null); }}
        />
      )}

      {/* ── 비밀번호 확인 ────────────────────────────────────────────────────── */}
      {showPwModal && !showAdminSetup && (
        <PwModal
          title="비밀번호 입력"
          onConfirm={isAdminTab ? handleAdminPwConfirm : handleGuestPwConfirm}
          onCancel={() => { setShowPwModal(false); setPendingAction(null); }}
        />
      )}

      {/* ── 라이트박스 ───────────────────────────────────────────────────────── */}
      {lightboxUrl && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.92)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
          onClick={() => setLightboxUrl(null)}>
          <button
            style={{ position: 'absolute', top: 16, right: 16, width: 40, height: 40, borderRadius: '50%', background: 'rgba(255,255,255,0.12)', border: 'none', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            onClick={() => setLightboxUrl(null)}>
            <X size={20} />
          </button>
          <p style={{ position: 'absolute', bottom: 16, left: '50%', transform: 'translateX(-50%)', color: 'rgba(255,255,255,0.3)', fontSize: 12, whiteSpace: 'nowrap' }}>
            ESC 또는 클릭으로 닫기
          </p>
          <img
            src={lightboxUrl}
            alt=""
            style={{ maxWidth: '100%', maxHeight: '85vh', objectFit: 'contain', borderRadius: 8 }}
            onClick={e => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
