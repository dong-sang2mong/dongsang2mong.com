import { useState, useEffect } from 'react';
import {
  collection, addDoc, updateDoc, deleteDoc, doc,
  onSnapshot, serverTimestamp, query, orderBy,
  type Timestamp,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { db, storage } from './firebase';

export interface Project {
  id: string;
  title: string;
  summary: string;
  content: string;
  imageUrls: string[];
  storagePaths: string[];
  links: string[];
  createdAt: string;
  updatedAt?: string;
}

const COL = 'projects';

function withTimeout<T>(promise: Promise<T>, ms: number, msg: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error(msg)), ms),
    ),
  ]);
}

async function uploadFiles(files: File[], prefix: string): Promise<{ imageUrls: string[]; storagePaths: string[] }> {
  const imageUrls: string[] = [];
  const storagePaths: string[] = [];
  const ts = Date.now();

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const path = `${prefix}/${ts}_${i}_${safeName}`;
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

export async function addProject(
  data: { title: string; summary: string; content: string; links: string[] },
  files: File[],
): Promise<string> {
  const { imageUrls, storagePaths } = await uploadFiles(files, 'projects');
  const docRef = await addDoc(collection(db, COL), {
    ...data,
    imageUrls,
    storagePaths,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function updateProject(
  id: string,
  data: { title?: string; summary?: string; content?: string; links?: string[]; imageUrls?: string[]; storagePaths?: string[] },
  newFiles?: File[],
): Promise<void> {
  const updates: Record<string, unknown> = { ...data, updatedAt: serverTimestamp() };

  if (newFiles && newFiles.length > 0) {
    const { imageUrls: newUrls, storagePaths: newPaths } = await uploadFiles(newFiles, 'projects');
    updates.imageUrls    = [...(data.imageUrls    ?? []), ...newUrls];
    updates.storagePaths = [...(data.storagePaths ?? []), ...newPaths];
  }

  await updateDoc(doc(db, COL, id), updates);
}

export async function deleteProject(id: string, storagePaths: string[]): Promise<void> {
  await deleteDoc(doc(db, COL, id));
  await Promise.all(
    storagePaths.map(path =>
      deleteObject(ref(storage, path)).catch(() => {}),
    ),
  );
}

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    const q = query(collection(db, COL), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(
      q,
      snap => {
        setProjects(snap.docs.map(d => {
          const v     = d.data();
          const ts    = v.createdAt as Timestamp | null;
          const updTs = v.updatedAt as Timestamp | null;
          // 구 데이터 호환: imageUrl(단일) → imageUrls 배열로 변환
          const imageUrls: string[] = v.imageUrls ?? (v.imageUrl ? [v.imageUrl] : []);
          return {
            id:          d.id,
            title:       v.title   ?? '',
            summary:     v.summary ?? v.description ?? '',
            content:     v.content ?? '',
            imageUrls,
            storagePaths: v.storagePaths ?? [],
            links:       v.links ?? (v.link ? [v.link] : []),
            createdAt:   ts    ? ts.toDate().toISOString()    : new Date().toISOString(),
            updatedAt:   updTs ? updTs.toDate().toISOString() : undefined,
          };
        }));
        setLoading(false);
      },
      err => { console.error('[projects] onSnapshot error:', err); setLoading(false); },
    );
    return unsub;
  }, []);

  return { projects, loading };
}
