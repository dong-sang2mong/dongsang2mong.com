import type {
  AdminKey, Post, PostComment, GalleryItem,
  ProjectItem, ContactMessage, AboutContent,
} from '../types';

// NOT cryptographic security — placeholder until server-side validation is added
function encodePw(pw: string, salt: string): string {
  return btoa(unescape(encodeURIComponent(pw + '::' + salt)));
}

export const dataStore = {
  // ── Admin auth ──────────────────────────────────────────────
  isAdminPasswordSet(key: AdminKey): boolean {
    return localStorage.getItem(`admin_pw_${key}`) !== null;
  },

  setAdminPassword(key: AdminKey, pw: string): void {
    localStorage.setItem(`admin_pw_${key}`, encodePw(pw, key));
  },

  verifyAdminPassword(key: AdminKey, pw: string): boolean {
    const stored = localStorage.getItem(`admin_pw_${key}`);
    if (!stored) return false;
    return stored === encodePw(pw, key);
  },

  verifyAnyAdminPassword(pw: string): boolean {
    return this.verifyAdminPassword('sangheon', pw) || this.verifyAdminPassword('donghyeon', pw);
  },

  // ── Posts ───────────────────────────────────────────────────
  getPosts(): Post[] {
    const s = localStorage.getItem('posts');
    return s ? JSON.parse(s) : [];
  },

  savePosts(posts: Post[]): void {
    localStorage.setItem('posts', JSON.stringify(posts));
  },

  addPost(post: Omit<Post, 'id' | 'createdAt' | 'comments'>): Post {
    const id = Date.now().toString();
    const newPost: Post = { ...post, id, createdAt: new Date().toISOString(), comments: [] };
    this.savePosts([...this.getPosts(), newPost]);
    return newPost;
  },

  updatePost(id: string, update: Partial<Omit<Post, 'id' | 'comments'>>): void {
    const posts = this.getPosts().map(p =>
      p.id === id ? { ...p, ...update, updatedAt: new Date().toISOString() } : p
    );
    this.savePosts(posts);
  },

  deletePost(id: string): void {
    this.savePosts(this.getPosts().filter(p => p.id !== id));
  },

  verifyPostPassword(postId: string, pw: string): boolean {
    const post = this.getPosts().find(p => p.id === postId);
    if (!post?.passwordHash) return false;
    return post.passwordHash === encodePw(pw, postId);
  },

  hashPostPassword(pw: string, postId: string): string {
    return encodePw(pw, postId);
  },

  addComment(postId: string, comment: Omit<PostComment, 'id' | 'createdAt'>): boolean {
    const posts = this.getPosts();
    const post = posts.find(p => p.id === postId);
    if (!post) return false;
    const newComment: PostComment = {
      ...comment,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };
    post.comments.push(newComment);
    this.savePosts(posts);
    return true;
  },

  deleteComment(postId: string, commentId: string): void {
    const posts = this.getPosts().map(p =>
      p.id === postId
        ? { ...p, comments: p.comments.filter(c => c.id !== commentId) }
        : p
    );
    this.savePosts(posts);
  },

  // ── Gallery ─────────────────────────────────────────────────
  getGalleryItems(): GalleryItem[] {
    const s = localStorage.getItem('gallery-v2');
    return s ? JSON.parse(s) : [];
  },

  addGalleryItem(item: Omit<GalleryItem, 'id' | 'uploadedAt'>): GalleryItem {
    const newItem: GalleryItem = {
      ...item,
      id: Date.now().toString(),
      uploadedAt: new Date().toISOString(),
    };
    localStorage.setItem('gallery-v2', JSON.stringify([...this.getGalleryItems(), newItem]));
    return newItem;
  },

  deleteGalleryItem(id: string): void {
    localStorage.setItem('gallery-v2', JSON.stringify(this.getGalleryItems().filter(i => i.id !== id)));
  },

  // ── Projects ────────────────────────────────────────────────
  getProjects(): ProjectItem[] {
    const s = localStorage.getItem('projects-v2');
    if (s) return JSON.parse(s);
    return [
      { id: '1', title: '프로젝트 A', description: '혁신적인 웹 플랫폼 개발', year: '2026', tags: ['Web', 'React'] },
      { id: '2', title: '프로젝트 B', description: '모바일 애플리케이션 구축', year: '2025', tags: ['Mobile'] },
      { id: '3', title: '프로젝트 C', description: 'AI 기반 솔루션 연구', year: '2025', tags: ['AI'] },
    ];
  },

  addProject(project: Omit<ProjectItem, 'id'>): ProjectItem {
    const newItem: ProjectItem = { ...project, id: Date.now().toString() };
    localStorage.setItem('projects-v2', JSON.stringify([...this.getProjects(), newItem]));
    return newItem;
  },

  deleteProject(id: string): void {
    localStorage.setItem('projects-v2', JSON.stringify(this.getProjects().filter(p => p.id !== id)));
  },

  // ── GuestBook → Firebase Firestore に移行済み (src/lib/guestbook.ts) ─────────

  // ── Contact ─────────────────────────────────────────────────
  addContactMessage(msg: Omit<ContactMessage, 'id' | 'createdAt'>): ContactMessage {
    const newMsg: ContactMessage = {
      ...msg,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };
    const stored = localStorage.getItem('contact-messages');
    const all = stored ? JSON.parse(stored) : [];
    localStorage.setItem('contact-messages', JSON.stringify([...all, newMsg]));
    return newMsg;
  },

  // ── About (공통 비전/미션) ──────────────────────────────────
  getAbout(): AboutContent | null {
    const s = localStorage.getItem('about-content');
    return s ? JSON.parse(s) : null;
  },

  saveAbout(content: AboutContent): void {
    localStorage.setItem('about-content', JSON.stringify(content));
  },

  // ── 개인 소개 ───────────────────────────────────────────────
  getPersonAbout(key: 'sangheon' | 'donghyeon'): { bio: string; updatedAt?: string } | null {
    const s = localStorage.getItem(`about-person-${key}`);
    return s ? JSON.parse(s) : null;
  },

  savePersonAbout(key: 'sangheon' | 'donghyeon', bio: string): void {
    localStorage.setItem(`about-person-${key}`, JSON.stringify({ bio, updatedAt: new Date().toISOString() }));
  },
};
