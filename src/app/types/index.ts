export type AdminKey = 'sangheon' | 'donghyeon';
export type PostAuthor = AdminKey | 'guest';
export type PostSubCategory = 'notice' | 'cs' | 'life' | 'research' | 'general';
export type OverlayType = 'about_sh' | 'about_dh' | 'gallery' | 'project' | 'playground' | 'contact' | 'guestbook';

export interface PostComment {
  id: string;
  authorName: string;
  content: string;
  createdAt: string;
  passwordHash?: string;
}

export interface Post {
  id: string;
  author: PostAuthor;
  subCategory: PostSubCategory;
  title: string;
  content: string;
  authorName: string;
  createdAt: string;
  updatedAt?: string;
  passwordHash?: string;
  comments: PostComment[];
}

export interface GalleryItem {
  id: string;
  title: string;
  description: string;
  url: string;
  uploadedAt: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  description: string;
  year: string;
  tags: string[];
}

export interface GuestEntry {
  id: string;
  nickname: string;
  message: string;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
}

export interface AboutContent {
  vision: string;
  mission: string;
  updatedAt: string;
}
