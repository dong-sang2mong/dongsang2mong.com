import { useState, useEffect } from 'react';
import {
  collection, addDoc, deleteDoc, doc,
  onSnapshot, serverTimestamp, query, orderBy,
  type Timestamp,
} from 'firebase/firestore';
import { db } from './firebase';

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
}

const COL = 'contact';

export async function addContactMessage(
  data: Omit<ContactMessage, 'id' | 'createdAt'>,
): Promise<void> {
  try {
    await addDoc(collection(db, COL), { ...data, createdAt: serverTimestamp() });
  } catch (err) {
    console.log('[contact] addDoc error:', err);
    throw err;
  }
}

export async function deleteContactMessage(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, COL, id));
  } catch (err) {
    console.log('[contact] deleteDoc error:', err);
    throw err;
  }
}

export function useContactMessages() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    const q = query(collection(db, COL), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(
      q,
      snap => {
        setMessages(snap.docs.map(d => {
          const v  = d.data();
          const ts = v.createdAt as Timestamp | null;
          return {
            id:       d.id,
            name:     v.name    ?? '',
            email:    v.email   ?? '',
            message:  v.message ?? '',
            createdAt: ts ? ts.toDate().toISOString() : new Date().toISOString(),
          };
        }));
        setLoading(false);
      },
      err => { console.log('[contact] onSnapshot error:', err); setLoading(false); },
    );
    return unsub;
  }, []);

  return { messages, loading };
}
