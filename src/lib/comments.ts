import { useState, useEffect } from 'react';
import {
  collection, addDoc, deleteDoc, doc, query, where,
  onSnapshot, serverTimestamp, type Timestamp,
} from 'firebase/firestore';
import { db } from './firebase';

export interface Comment {
  id: string;
  postId: string;
  authorName: string;
  content: string;
  password: string;
  createdAt: string;
}

const COL = 'comments';

export async function addComment(data: {
  postId: string;
  authorName: string;
  content: string;
  password: string;
}): Promise<void> {
  await addDoc(collection(db, COL), { ...data, createdAt: serverTimestamp() });
}

export async function deleteComment(id: string): Promise<void> {
  await deleteDoc(doc(db, COL, id));
}

export function useComments(postId: string | null) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    if (!postId) { setComments([]); setLoading(false); return; }

    // orderBy 제거 → 복합 인덱스 불필요 / 클라이언트에서 createdAt 정렬
    const q = query(collection(db, COL), where('postId', '==', postId));
    const unsub = onSnapshot(
      q,
      snapshot => {
        const mapped = snapshot.docs.map(d => {
          const v  = d.data();
          const ts = v.createdAt as Timestamp | null;
          return {
            id:         d.id,
            postId:     v.postId     ?? '',
            authorName: v.authorName ?? '익명',
            content:    v.content    ?? '',
            password:   v.password   ?? '',
            createdAt:  ts ? ts.toDate().toISOString() : new Date().toISOString(),
          };
        });
        mapped.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
        setComments(mapped);
        setLoading(false);
      },
      err => { console.error('[comments] onSnapshot error:', err); setLoading(false); },
    );
    return unsub;
  }, [postId]);

  return { comments, loading };
}
