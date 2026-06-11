import { useEffect, useState } from 'react';
import {
  collection, addDoc, deleteDoc, doc,
  onSnapshot, serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import type { MemberId } from './members';

const COL = 'events';

export interface CalEvent {
  id: string;
  memberId: MemberId;
  title: string;
  /** YYYY-MM-DD */
  date: string;
  /** 기간 일정이면 종료일 (YYYY-MM-DD) */
  endDate: string | null;
  memo: string;
}

export async function addEvent(data: {
  memberId: MemberId;
  title: string;
  date: string;
  endDate: string | null;
  memo: string;
}): Promise<void> {
  await addDoc(collection(db, COL), { ...data, createdAt: serverTimestamp() });
}

export async function deleteEvent(id: string): Promise<void> {
  await deleteDoc(doc(db, COL, id));
}

/** 모든 일정 실시간 구독 (둘이 쓰는 사이트라 전체 구독으로 충분) */
export function useEvents() {
  const [events, setEvents] = useState<CalEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, COL),
      snap => {
        const mapped = snap.docs.map(d => {
          const v = d.data();
          return {
            id: d.id,
            memberId: (v.memberId as MemberId) ?? 'sangheon',
            title: v.title ?? '',
            date: v.date ?? '',
            endDate: v.endDate ?? null,
            memo: v.memo ?? '',
          } as CalEvent;
        });
        mapped.sort((a, b) => a.date.localeCompare(b.date));
        setEvents(mapped);
        setLoading(false);
      },
      err => { console.error('[events] onSnapshot error:', err); setLoading(false); },
    );
    return unsub;
  }, []);

  return { events, loading };
}

/** 특정 날짜(YYYY-MM-DD)에 걸치는 일정 필터 */
export function eventsOnDate(events: CalEvent[], dateStr: string): CalEvent[] {
  return events.filter(e =>
    e.endDate ? e.date <= dateStr && dateStr <= e.endDate : e.date === dateStr,
  );
}
