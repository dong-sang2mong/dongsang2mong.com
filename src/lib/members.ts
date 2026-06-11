import { useEffect, useState } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from './firebase';

/** ── 멤버 정의 ─────────────────────────────────────────────── */
export type MemberId = 'sangheon' | 'donghyeon';

export interface Member {
  id: MemberId;
  name: string;
  short: string;       // 이니셜 뱃지용
  color: string;       // 멤버 고유 색 (캘린더/뱃지)
  imageUrl: string;
}

export const MEMBERS: Record<MemberId, Member> = {
  sangheon: {
    id: 'sangheon',
    name: '이상헌',
    short: 'SH',
    color: '#ff4d00',
    imageUrl: '/images/team/sangheon2.jpg',
  },
  donghyeon: {
    id: 'donghyeon',
    name: '이동현',
    short: 'DH',
    color: '#2547ff',
    imageUrl: '/images/team/lee-donghyun.jpg',
  },
};

export const MEMBER_LIST: Member[] = [MEMBERS.sangheon, MEMBERS.donghyeon];

/** ── 비밀번호 (Firestore members/{id}.passwordHash) ─────────── */
async function sha256(text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buf))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

/** 비밀번호가 설정돼 있는지 확인 */
export async function isPasswordSet(id: MemberId): Promise<boolean> {
  const snap = await getDoc(doc(db, 'members', id));
  return snap.exists() && !!snap.data().passwordHash;
}

/** 최초 1회 비밀번호 설정 */
export async function setPassword(id: MemberId, pw: string): Promise<void> {
  const hash = await sha256(pw);
  await setDoc(doc(db, 'members', id), { passwordHash: hash }, { merge: true });
}

/** 비밀번호 검증 */
export async function verifyPassword(id: MemberId, pw: string): Promise<boolean> {
  const snap = await getDoc(doc(db, 'members', id));
  if (!snap.exists() || !snap.data().passwordHash) return false;
  return (await sha256(pw)) === snap.data().passwordHash;
}

/** ── 로그인 세션 (localStorage) ─────────────────────────────── */
const KEY = 'ds2m_member';
type Listener = () => void;
const listeners = new Set<Listener>();

function readSession(): MemberId | null {
  const v = localStorage.getItem(KEY);
  return v === 'sangheon' || v === 'donghyeon' ? v : null;
}

export function loginSession(id: MemberId) {
  localStorage.setItem(KEY, id);
  listeners.forEach(l => l());
}

export function logoutSession() {
  localStorage.removeItem(KEY);
  listeners.forEach(l => l());
}

/** 현재 로그인한 멤버 (없으면 null) */
export function useMember(): Member | null {
  const [id, setId] = useState<MemberId | null>(readSession);

  useEffect(() => {
    const update = () => setId(readSession());
    listeners.add(update);
    window.addEventListener('storage', update);
    return () => {
      listeners.delete(update);
      window.removeEventListener('storage', update);
    };
  }, []);

  return id ? MEMBERS[id] : null;
}
