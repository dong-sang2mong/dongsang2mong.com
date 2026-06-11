import { useEffect, useState } from 'react';
import {
  collection, addDoc, updateDoc, deleteDoc, doc, query, orderBy,
  onSnapshot, serverTimestamp, arrayUnion, type Timestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import type { MemberId } from './members';

const COL = 'work';

export type WorkStatus = 'planning' | 'ongoing' | 'done';

export const WORK_STATUS_LABEL: Record<WorkStatus, string> = {
  planning: '기획',
  ongoing: '진행 중',
  done: '완료',
};

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
  /** 담당 멤버 (없으면 공동) */
  memberId: MemberId | null;
}

/** 진행 로그 — 같이 하면서 남기는 기록/추억 */
export interface WorkLog {
  id: string;
  memberId: MemberId;
  text: string;
  imageUrls: string[];
  storagePaths: string[];
  createdAt: string;
}

export interface WorkPhoto {
  url: string;
  storagePath: string;
}

export interface WorkProject {
  id: string;
  title: string;
  /** 한 줄 소개 (예: 2026 ○○ 공모전) */
  subtitle: string;
  /** 계획/메모 (자유 텍스트) */
  plan: string;
  status: WorkStatus;
  /** YYYY-MM-DD or '' */
  deadline: string;
  checklist: ChecklistItem[];
  photos: WorkPhoto[];
  logs: WorkLog[];
  createdAt: string;
}

function mapDoc(id: string, v: Record<string, unknown>): WorkProject {
  const ts = v.createdAt as Timestamp | null;
  return {
    id,
    title: (v.title as string) ?? '',
    subtitle: (v.subtitle as string) ?? '',
    plan: (v.plan as string) ?? '',
    status: (v.status as WorkStatus) ?? 'planning',
    deadline: (v.deadline as string) ?? '',
    checklist: (v.checklist as ChecklistItem[]) ?? [],
    photos: (v.photos as WorkPhoto[]) ?? [],
    logs: ((v.logs as WorkLog[]) ?? []).slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    createdAt: ts ? ts.toDate().toISOString() : new Date().toISOString(),
  };
}

export async function addWorkProject(data: {
  title: string;
  subtitle: string;
  deadline: string;
}): Promise<string> {
  const refDoc = await addDoc(collection(db, COL), {
    ...data,
    plan: '',
    status: 'planning',
    checklist: [],
    photos: [],
    logs: [],
    createdAt: serverTimestamp(),
  });
  return refDoc.id;
}

export async function updateWorkProject(
  id: string,
  data: Partial<Pick<WorkProject, 'title' | 'subtitle' | 'plan' | 'status' | 'deadline' | 'checklist' | 'photos'>>,
): Promise<void> {
  await updateDoc(doc(db, COL, id), data);
}

export async function deleteWorkProject(id: string): Promise<void> {
  await deleteDoc(doc(db, COL, id));
}

export async function addWorkLog(id: string, log: WorkLog): Promise<void> {
  await updateDoc(doc(db, COL, id), { logs: arrayUnion(log) });
}

export async function removeWorkLog(project: WorkProject, logId: string): Promise<void> {
  const logs = project.logs.filter(l => l.id !== logId);
  await updateDoc(doc(db, COL, project.id), { logs });
}

/** 체크리스트 기반 진행률 (0~100) */
export function workProgress(p: WorkProject): number {
  if (p.checklist.length === 0) return p.status === 'done' ? 100 : 0;
  return Math.round((p.checklist.filter(c => c.done).length / p.checklist.length) * 100);
}

/** 단일 프로젝트 실시간 구독 */
export function useWorkProject(id: string | undefined) {
  const [project, setProject] = useState<WorkProject | null | undefined>(undefined);

  useEffect(() => {
    if (!id) { setProject(null); return; }
    const unsub = onSnapshot(
      doc(db, COL, id),
      snap => setProject(snap.exists() ? mapDoc(snap.id, snap.data()) : null),
      err => { console.error('[work] doc onSnapshot error:', err); setProject(null); },
    );
    return unsub;
  }, [id]);

  return project;
}

export function useWorkProjects() {
  const [projects, setProjects] = useState<WorkProject[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, COL), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(
      q,
      snap => {
        setProjects(snap.docs.map(d => mapDoc(d.id, d.data())));
        setLoading(false);
      },
      err => { console.error('[work] onSnapshot error:', err); setLoading(false); },
    );
    return unsub;
  }, []);

  return { projects, loading };
}
