import { useEffect, useState } from 'react';
import {
  collection, addDoc, doc, getDoc, onSnapshot,
  query, orderBy, limit, serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import type { MemberId } from './members';

// 카구야 플래너(조성현) 쪽에서 쓰는 것과 동일한 Firestore 프로젝트를 공유한다.
// 컬렉션은 plannerFriend 전용이라 이 파일이 관리한다 — 이 사이트의 다른 컬렉션과 섞지 않음.
const PROGRESS_COL = 'planner_progress';
const CHEERS_COL = 'planner_cheers';

export interface PlannerProgress {
  /** YYYY-MM-DD, 문서 id와 동일 */
  date: string;
  studiedMinutes: number;
  streakDays: number;
  treeStageLabel: string;
  treeStageEmoji: string;
}

export interface PlannerCheer {
  id: string;
  fromMemberId: MemberId;
  text: string;
  createdAt: number | null;
}

/** 최근 진행상황 하루치(오늘) — 플래너가 앱을 열 때마다 밀어넣는 문서 */
export function useTodayProgress(dateStr: string) {
  const [progress, setProgress] = useState<PlannerProgress | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    getDoc(doc(db, PROGRESS_COL, dateStr))
      .then(snap => {
        if (!alive) return;
        setProgress(snap.exists() ? (snap.data() as PlannerProgress) : null);
      })
      .catch(err => console.error('[plannerFriend] progress fetch error:', err))
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [dateStr]);

  return { progress, loading };
}

/** 보낸 응원 메시지 실시간 구독 (최근 20개) */
export function useCheers() {
  const [cheers, setCheers] = useState<PlannerCheer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, CHEERS_COL), orderBy('createdAt', 'desc'), limit(20));
    const unsub = onSnapshot(
      q,
      snap => {
        setCheers(snap.docs.map(d => {
          const v = d.data();
          return {
            id: d.id,
            fromMemberId: (v.fromMemberId as MemberId) ?? 'sangheon',
            text: v.text ?? '',
            createdAt: v.createdAt?.toMillis ? v.createdAt.toMillis() : null,
          };
        }));
        setLoading(false);
      },
      err => { console.error('[plannerFriend] cheers onSnapshot error:', err); setLoading(false); },
    );
    return unsub;
  }, []);

  return { cheers, loading };
}

export async function sendCheer(fromMemberId: MemberId, text: string): Promise<void> {
  await addDoc(collection(db, CHEERS_COL), {
    fromMemberId,
    text,
    createdAt: serverTimestamp(),
  });
}
