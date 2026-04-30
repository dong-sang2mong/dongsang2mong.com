import { useState, useEffect } from 'react';
import {
  collection, addDoc, deleteDoc, doc,
  onSnapshot, serverTimestamp, query, orderBy,
  type Timestamp,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { db, storage } from './firebase';

export interface GalleryItem {
  id: string;
  title: string;
  description?: string;
  imageUrl: string;
  storagePath: string;
  createdAt: string;
}

const COL = 'gallery';

function withTimeout<T>(promise: Promise<T>, ms: number, msg: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error(msg)), ms),
    ),
  ]);
}

export async function uploadGalleryItem(
  file: File,
  title: string,
  description?: string,
): Promise<void> {
  const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const path = `gallery/${Date.now()}_${safeFileName}`;
  const storageRef = ref(storage, path);

  const snapshot = await withTimeout(
    uploadBytes(storageRef, file),
    30_000,
    'Firebase Storage 업로드 타임아웃 (30초). Storage 활성화 및 규칙을 확인하세요.',
  );
  const imageUrl = await withTimeout(
    getDownloadURL(snapshot.ref),
    10_000,
    'Download URL 가져오기 타임아웃',
  );

  await addDoc(collection(db, COL), {
    title,
    description: description ?? '',
    imageUrl,
    storagePath: path,
    createdAt: serverTimestamp(),
  });
}

export async function deleteGalleryItem(id: string, storagePath: string): Promise<void> {
  await deleteDoc(doc(db, COL, id));
  await deleteObject(ref(storage, storagePath)).catch(() => {
    // Storage 파일이 이미 없어도 Firestore 삭제는 완료된 상태
  });
}

export function useGallery() {
  const [items,   setItems]   = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, COL), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(
      q,
      snap => {
        setItems(snap.docs.map(d => {
          const v  = d.data();
          const ts = v.createdAt as Timestamp | null;
          return {
            id:          d.id,
            title:       v.title       ?? '',
            description: v.description ?? undefined,
            imageUrl:    v.imageUrl    ?? '',
            storagePath: v.storagePath ?? '',
            createdAt:   ts ? ts.toDate().toISOString() : new Date().toISOString(),
          };
        }));
        setLoading(false);
      },
      err => { console.error('[gallery] onSnapshot error:', err); setLoading(false); },
    );
    return unsub;
  }, []);

  return { items, loading };
}
