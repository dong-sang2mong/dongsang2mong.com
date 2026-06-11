import { useState, useEffect } from 'react';
import {
  collection, addDoc, updateDoc, deleteDoc, doc,
  onSnapshot, serverTimestamp, query, orderBy,
  type Timestamp,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { db, storage } from './firebase';

export interface Post {
  id: string;
  title: string;
  /** 플레인 텍스트 (목록 미리보기 / 레거시 글 본문) */
  content: string;
  /** 리치 에디터(TipTap) HTML — 있으면 이걸 본문으로 렌더 */
  contentHtml: string;
  /** "이상헌" | "이동현" | "guest" */
  author: string;
  authorName: string;
  /** "notice" | "cs" | "life" | "research" | "general" */
  category: string;
  password: string;
  imageUrls: string[];
  storagePaths: string[];
  createdAt: string;
  updatedAt?: string;
}

const COL = 'posts';

function withTimeout<T>(promise: Promise<T>, ms: number, msg: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) => setTimeout(() => reject(new Error(msg)), ms)),
  ]);
}

async function uploadFiles(files: File[]): Promise<{ imageUrls: string[]; storagePaths: string[] }> {
  const imageUrls: string[] = [];
  const storagePaths: string[] = [];
  const ts = Date.now();
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const path = `posts/${ts}_${i}_${safeName}`;
    const storageRef = ref(storage, path);
    const snapshot = await withTimeout(
      uploadBytes(storageRef, file),
      30_000,
      `파일 ${i + 1} 업로드 타임아웃. Firebase Storage 규칙을 확인하세요.`,
    );
    const url = await withTimeout(
      getDownloadURL(snapshot.ref),
      10_000,
      `파일 ${i + 1} URL 가져오기 타임아웃`,
    );
    imageUrls.push(url);
    storagePaths.push(path);
  }
  return { imageUrls, storagePaths };
}

export async function addPost(
  data: Omit<Post, 'id' | 'createdAt' | 'updatedAt' | 'imageUrls' | 'storagePaths'>
    & Partial<Pick<Post, 'imageUrls' | 'storagePaths'>>,
  files: File[] = [],
): Promise<string> {
  try {
    const { imageUrls, storagePaths } = await uploadFiles(files);
    const extra = data as Partial<Pick<Post, 'imageUrls' | 'storagePaths'>>;
    const docRef = await addDoc(collection(db, COL), {
      ...data,
      imageUrls: [...(extra.imageUrls ?? []), ...imageUrls],
      storagePaths: [...(extra.storagePaths ?? []), ...storagePaths],
      createdAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (err) {
    console.error('[posts] addPost error:', err);
    throw err;
  }
}

export async function updatePost(
  id: string,
  data: Partial<Omit<Post, 'id' | 'createdAt'>>,
): Promise<void> {
  try {
    await updateDoc(doc(db, COL, id), { ...data, updatedAt: serverTimestamp() });
  } catch (err) {
    console.error('[posts] updatePost error:', err);
    throw err;
  }
}

export async function deletePost(id: string, storagePaths?: string[]): Promise<void> {
  try {
    await deleteDoc(doc(db, COL, id));
    if (storagePaths?.length) {
      await Promise.all(storagePaths.map(p => deleteObject(ref(storage, p)).catch(() => {})));
    }
  } catch (err) {
    console.error('[posts] deletePost error:', err);
    throw err;
  }
}

export function usePosts() {
  const [posts,   setPosts]   = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, COL), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(
      q,
      snapshot => {
        setPosts(snapshot.docs.map(d => {
          const v   = d.data();
          const ts  = v.createdAt as Timestamp | null;
          const upd = v.updatedAt as Timestamp | null;
          return {
            id:          d.id,
            title:       v.title        ?? '',
            content:     v.content      ?? '',
            contentHtml: v.contentHtml  ?? '',
            author:      v.author       ?? 'guest',
            authorName:  v.authorName   ?? '익명',
            category:    v.category     ?? 'general',
            password:    v.password     ?? '',
            imageUrls:   v.imageUrls    ?? [],
            storagePaths: v.storagePaths ?? [],
            createdAt:   ts  ? ts.toDate().toISOString()  : new Date().toISOString(),
            updatedAt:   upd ? upd.toDate().toISOString() : undefined,
          };
        }));
        setLoading(false);
      },
      err => { console.error('[posts] onSnapshot error:', err); setLoading(false); },
    );
    return unsub;
  }, []);

  return { posts, loading };
}
