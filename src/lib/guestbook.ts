import { useState, useEffect } from 'react';
import {
  collection, addDoc, deleteDoc, doc,
  onSnapshot, serverTimestamp, query, orderBy,
  type Timestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import type { GuestEntry } from '../app/types';

const COL = 'guestbook';

// ── 글 추가 ──────────────────────────────────────────────────────────────────
export async function addGuestbook(nickname: string, message: string): Promise<void> {
  try {
    await addDoc(collection(db, COL), {
      nickname: nickname.trim() || '익명',
      message:  message.trim(),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    console.log('[guestbook] addDoc error:', err);
    throw err;
  }
}

// ── 글 삭제 ──────────────────────────────────────────────────────────────────
export async function deleteGuestbook(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, COL, id));
  } catch (err) {
    console.log('[guestbook] deleteDoc error:', err);
    throw err;
  }
}

// ── 실시간 목록 훅 (onSnapshot) ───────────────────────────────────────────────
export function useGuestbook() {
  const [entries, setEntries] = useState<GuestEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, COL), orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: GuestEntry[] = snapshot.docs.map(d => {
          const data = d.data();
          const ts   = data.createdAt as Timestamp | null;
          return {
            id:        d.id,
            nickname:  data.nickname ?? '익명',
            message:   data.message  ?? '',
            createdAt: ts ? ts.toDate().toISOString() : new Date().toISOString(),
          };
        });
        setEntries(list);
        setLoading(false);
      },
      (err) => {
        console.log('[guestbook] onSnapshot error:', err);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  return { entries, loading };
}
