# 동상이몽 — 콘텐츠 수정 매뉴얼

> 코드를 모르더라도 어떤 파일의 어느 줄을 바꾸면 되는지 파악할 수 있도록 작성했습니다.
> 각 항목은 **"무엇을 바꾸고 싶은가"** 기준으로 정리되어 있습니다.

---

## 목차

1. [About 페이지](#1-about-페이지)
2. [Contact 페이지](#2-contact-페이지)
3. [Home 랜딩 화면](#3-home-랜딩-화면)
4. [공통 레이아웃 (헤더 · 푸터 · 내비게이션)](#4-공통-레이아웃)
5. [Gallery / Project / Playground — 동적 콘텐츠](#5-gallery--project--playground--동적-콘텐츠)
6. [3D 공간 관련 파일](#6-3d-공간-관련-파일)
7. [Firebase 설정](#7-firebase-설정)
8. [전체 파일 구조 요약](#8-전체-파일-구조-요약)

---

## 1. About 페이지

### 1-1. 사이트 전체 소개 문구 (제목 · 부제 · 태그라인 · 설명)

**파일:** `src/app/data/aboutData.ts`

```ts
export const siteInfo = {
  title: '동상이몽',          // ← 메인 제목
  subtitle: '同床異夢',        // ← 한자 부제
  tagline: '같은 공간, 다른 꿈', // ← 한 줄 슬로건
  description:
    '동상이몽은 이상헌과 이동현이...',  // ← 소개 문단 (빈 줄 = 단락 구분)
};
```

### 1-2. 팀원 정보 (이름 · 역할 · 키워드 · 소개글)

**파일:** `src/app/data/aboutData.ts`

```ts
export const teamMembers: TeamMember[] = [
  {
    name: '이상헌',
    role: 'Co-Founder',          // 직함
    imageUrl: '/images/team/lee-sangheon.jpg',  // 사진 경로 (아래 참고)
    keywords: ['개발', '기획', '3D'],            // 태그 목록
    description: '기술로 세상을 읽고...',        // 소개 문단
  },
  {
    name: '이동현',
    ...
  },
];
```

### 1-3. 팀원 사진

사진 파일을 아래 경로에 넣으면 자동으로 표시됩니다.

```
public/
  images/
    team/
      lee-sangheon.jpg   ← 이상헌 사진 (세로형 권장, 3:4 비율)
      lee-donghyun.jpg   ← 이동현 사진
```

- 파일이 없어도 배경색 fallback으로 레이아웃이 깨지지 않습니다.
- 파일명을 바꾸고 싶으면 `aboutData.ts`의 `imageUrl` 값도 함께 수정하세요.

### 1-4. About 페이지 레이아웃 · 스타일

**파일:** `src/app/pages/About.tsx`
→ 웹 페이지(/about) 버전

**파일:** `src/app/components/overlays/AboutOverlay.tsx`
→ 3D 공간에서 열리는 오버레이 버전

두 파일 모두 `aboutData.ts`에서 데이터를 읽습니다. 문구만 바꾸려면 `aboutData.ts`만 수정하면 됩니다.

---

## 2. Contact 페이지

### 2-1. 연락처 정보 (이메일 · 전화 · 주소)

연락처는 두 곳에 **각각 하드코딩**되어 있습니다. 바꿀 때 두 파일을 모두 수정하세요.

**웹 페이지 버전** — `src/app/pages/Contact.tsx`
```ts
const CONTACT_INFO = [
  { icon: Mail,   label: '이메일', value: 'contact@dongsang.com' }, // ← 수정
  { icon: Phone,  label: '전화',   value: '02-1234-5678' },         // ← 수정
  { icon: MapPin, label: '주소',   value: '서울특별시 강남구' },     // ← 수정
];
```

**3D 오버레이 버전** — `src/app/components/overlays/ContactOverlay.tsx`
```ts
[
  { label: '이메일', value: 'contact@dongsang.com' }, // ← 수정
  { label: '전화',   value: '02-1234-5678' },
  { label: '주소',   value: '서울특별시 강남구' },
]
```

### 2-2. Contact 안내 문구

**파일:** `src/app/pages/Contact.tsx`

```tsx
<p className="text-sm text-zinc-500 ...">
  프로젝트 협업이나 궁금한 점이 있으시면 언제든 연락주세요.  {/* ← 수정 */}
</p>
```

---

## 3. Home 랜딩 화면

**파일:** `src/app/pages/Home.tsx`

### 3-1. 메인 타이틀 · 부제 · 접속 버튼

```tsx
<div style={{ fontSize: 13, ... }}>Welcome to</div>          {/* ← "Welcome to" 텍스트 */}
<h1 ...>동상이몽</h1>                                          {/* ← 메인 제목 */}
<p ...>이상헌과 이동현의 3D 인터랙티브 공간</p>               {/* ← 부제 */}

<button ...>동상이몽 세계로 접속</button>                     {/* ← 접속 버튼 텍스트 */}
<p ...>3D 공간에서 캐릭터를 조작하며 각 구역을 탐험하세요</p> {/* ← 버튼 아래 안내 */}
```

### 3-2. 캐릭터 설정 폼 문구

```tsx
<p ...>캐릭터 설정</p>          {/* 폼 제목 */}
<label ...>닉네임</label>       {/* 닉네임 라벨 */}
<label ...>캐릭터 색상</label>  {/* 색상 라벨 */}
<button ...>접속하기</button>   {/* 접속 버튼 */}
```

### 3-3. 캐릭터 선택 색상 목록

```ts
const PLAYER_COLORS = [
  '#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#ec4899', '#06b6d4',
  // ← 색상 코드 추가/제거 가능
];
```

### 3-4. 로딩 화면 문구

**파일:** `src/app/components/LoadingScreen.tsx`

```tsx
<h1 ...>동상이몽</h1>               {/* 로딩 타이틀 */}
<p ...>세계로 접속하는 중{dots}</p> {/* 로딩 메시지 */}
```

---

## 4. 공통 레이아웃

**파일:** `src/app/components/Layout.tsx`

### 4-1. 헤더 로고 텍스트

```tsx
<Link to="/" ...>동상이몽</Link>  {/* ← 좌상단 로고 */}
```

### 4-2. 내비게이션 메뉴 항목

```ts
const navItems = [
  { path: '/',           label: 'HOME'       },
  { path: '/project',    label: 'PROJECT'    },
  { path: '/gallery',    label: 'GALLERY'    },
  { path: '/playground', label: 'PLAYGROUND' },
  { path: '/contact',    label: 'CONTACT'    },
  { path: '/about',      label: 'ABOUT'      },
  // ← 항목 추가/제거 또는 label 텍스트 변경
];
```

### 4-3. 푸터 저작권 문구

```tsx
<span ...>동상이몽</span>
<p ...>© 2026 동상이몽. All rights reserved.</p>  {/* ← 연도·문구 수정 */}
```

---

## 5. Gallery / Project / Playground — 동적 콘텐츠

이 세 섹션의 **실제 콘텐츠(이미지, 글, 프로젝트)는 Firebase에 저장**됩니다.
코드 수정 없이 관리자 페이지에서 업로드/수정/삭제합니다.

### 5-1. 관리자 페이지

```
http://localhost:5173/admin   (개발)
https://your-domain.com/admin (배포 후)
```

| 탭 | 관리 내용 |
|---|---|
| Gallery | 이미지 업로드 · 삭제 |
| Projects | 프로젝트 등록 (제목/요약/내용/이미지/링크) · 삭제 |

> 관리자 비밀번호는 Firebase 환경변수 또는 서버에서 검증합니다.
> 프론트엔드 코드에 하드코딩되어 있지 않습니다.

### 5-2. Playground (게시판)

게시글은 Firebase Firestore에 실시간 저장됩니다.
- **이상헌 / 이동현 탭**: 관리자 비밀번호로 글 작성
- **Guest 탭**: 누구나 작성 가능, 글 작성 시 비밀번호 설정 (수정·삭제에 사용)

### 5-3. 각 섹션 상단 헤더 문구 수정

동적 콘텐츠 섹션이지만 페이지 상단 문구는 코드에 있습니다.

| 섹션 | 파일 |
|---|---|
| Gallery 페이지 헤더 | `src/app/pages/Gallery.tsx` |
| Project 페이지 헤더 | `src/app/pages/Project.tsx` |
| Playground 페이지 헤더 | `src/app/pages/Playground.tsx` |

### 5-4. Playground 게시판 카테고리 추가/제거

**파일:** `src/app/config/playgroundCategories.ts` (이 파일 하나만 수정하면 됩니다)

이상헌 / 이동현 탭의 카테고리(Notice, C.S, Life, Research, Running 등)를 작성자별로 따로 관리합니다.

```ts
export const PLAYGROUND_CATEGORIES = {
  sangheon: [
    { key: 'notice',   label: 'Notice'   },
    { key: 'cs',       label: 'C.S'      },
    { key: 'life',     label: 'Life'     },
    { key: 'research', label: 'Research' },
    { key: 'running',  label: 'Running'  },   // ← 이상헌 전용 카테고리
  ],
  donghyeon: [
    { key: 'notice',   label: 'Notice'   },
    { key: 'cs',       label: 'C.S'      },
    { key: 'life',     label: 'Life'     },
    { key: 'research', label: 'Research' },
    // ← 여기에 항목을 추가/제거하면 이동현 탭에만 반영됩니다
  ],
} as const;
```

**규칙:**
- `key`: 영문 소문자 식별자 (DB에 저장되는 값, 변경 시 기존 글의 카테고리 표시가 깨질 수 있음)
- `label`: 화면에 표시되는 텍스트 (자유롭게 수정 가능)
- `as const`로 인해 TypeScript 타입(`PostSubCategory`)에 자동 반영됩니다 — 별도 type 파일 수정 불필요
- 변경 사항은 `/playground` 웹 페이지와 3D 공간의 PlaygroundOverlay 양쪽에 동시 반영됨

**예시 — 이동현 탭에 'Photo' 카테고리 추가:**

```ts
  donghyeon: [
    { key: 'notice',   label: 'Notice'   },
    { key: 'cs',       label: 'C.S'      },
    { key: 'life',     label: 'Life'     },
    { key: 'research', label: 'Research' },
    { key: 'photo',    label: 'Photo'    },   // ← 이 줄 추가
  ],
```

**예시 — 이상헌 탭에서 'Running' 제거:**

해당 줄을 삭제하기만 하면 됩니다. 단, 기존에 `running` 카테고리로 작성된 글은 DB에 남아있으므로 필요 시 관리자 페이지나 Firestore에서 직접 정리하세요.

> **주의:** `general`은 Guest 탭 글의 기본 카테고리로 코드 내부에서 사용됩니다. `PLAYGROUND_CATEGORIES`에 넣지 마세요. Guest 탭에는 카테고리 선택 UI가 없습니다.

---

## 6. 3D 공간 관련 파일

### 6-1. 핵심 파일 목록

| 파일 | 역할 |
|---|---|
| `src/app/components/HomeScene.tsx` | 3D 씬 전체 (Three.js 엔진, 캐릭터, 카메라, 클릭 감지) |
| `src/app/config/modelConfig.ts` | 3D 오브젝트 배치 설정 |
| `public/models/*.glb` | 3D 모델 파일 (GLB 포맷) |

### 6-2. HomeScene.tsx 구조

```
HomeScene.tsx
├── Three.js 씬 초기화 (WebGLRenderer, Camera, Lights)
├── 바닥 · 별 배경 생성
├── GLB 모델 로드 (MODEL_CONFIGS 기반) + fallback 큐브
├── 캐릭터 생성 (큐브 + 이름 스프라이트)
├── 마우스 클릭 → 캐릭터 이동 (Raycasting)
├── 오브젝트 클릭 → onObjectClick 콜백 → Overlay 열림
├── 멀티플레이어 (Socket.io — 다른 유저 캐릭터 표시)
└── 나가기 버튼 → onExit 콜백
```

> **주의:** HomeScene.tsx는 Three.js 렌더링 루프를 직접 관리합니다.
> 잘못 수정하면 3D 씬 전체가 동작하지 않을 수 있습니다.

### 6-3. modelConfig.ts — 오브젝트 배치 수정

3D 오브젝트의 **위치, 크기, 라벨, fallback 색상**을 바꿀 수 있습니다.

```ts
// src/app/config/modelConfig.ts
export const MODEL_CONFIGS: ModelConfig[] = [
  {
    type: 'gallery',         // 오버레이 타입 (변경 금지)
    label: '갤러리',          // ← 3D 공간에 뜨는 라벨 텍스트
    path: '/models/gallery.glb', // ← GLB 파일 경로
    position: [-13, 0, -6],  // ← [x, y, z] 좌표
    scale: 1,                // ← 크기 배율
    labelOffset: 4,          // ← 라벨이 오브젝트 위로 뜨는 높이
    fallbackColor: 0xd46b9a, // ← GLB 없을 때 표시되는 큐브 색상 (hex)
    fallbackSize: [8, 3, 1], // ← fallback 큐브 크기 [가로, 세로, 깊이]
  },
  // ... 나머지 오브젝트들
];
```

**오브젝트 종류 및 연결된 오버레이:**

| type | 라벨 | 위치 | 연결 오버레이 |
|---|---|---|---|
| `about_sh` | 이상헌 동상 | (4, 0, -8) | PersonAboutOverlay (이상헌) |
| `about_dh` | 이동현 동상 | (-4, 0, -8) | PersonAboutOverlay (이동현) |
| `gallery` | 갤러리 | (-13, 0, -6) | GalleryOverlay |
| `project` | 프로젝트 | (13, 0, -6) | ProjectOverlay |
| `playground` | 술집 (게시판) | (0, 0, 14) | PlaygroundOverlay |
| `contact` | 연락처 | (12, 0, 6) | ContactOverlay |
| `guestbook` | 방명록 | (0, 0, -8) | GuestBookOverlay |

### 6-4. GLB 모델 교체

`public/models/` 폴더에 같은 이름으로 GLB 파일을 덮어쓰면 됩니다.

```
public/
  models/
    statue_sh.glb    ← 이상헌 동상 모델
    statue_dh.glb    ← 이동현 동상 모델
    gallery.glb      ← 갤러리 건물
    project.glb      ← 프로젝트 건물
    pub.glb          ← 술집 (Playground)
    contact.glb      ← 연락처 오브젝트
    guestbook.glb    ← 방명록 오브젝트
```

GLB 파일이 없으면 `fallbackColor`와 `fallbackSize`로 정의된 색깔 큐브로 자동 대체됩니다.

### 6-5. 오버레이 UI 파일

3D 공간에서 오브젝트를 클릭했을 때 열리는 UI입니다.

```
src/app/components/overlays/
  AboutOverlay.tsx         ← 동상이몽 전체 소개
  PersonAboutOverlay.tsx   ← 동상 클릭 시 개인 소개
  GalleryOverlay.tsx       ← 갤러리
  ProjectOverlay.tsx       ← 프로젝트 목록
  PlaygroundOverlay.tsx    ← 게시판
  ContactOverlay.tsx       ← 연락하기
  GuestBookOverlay.tsx     ← 방명록
```

---

## 7. Firebase 설정

**파일:** `src/lib/firebase.ts`

Firebase 프로젝트 키(apiKey, projectId 등)가 있습니다.
Firebase Console에서 프로젝트를 변경할 경우 이 파일의 `firebaseConfig` 객체를 교체하세요.

---

## 8. 전체 파일 구조 요약

```
src/
├── app/
│   ├── config/
│   │   ├── modelConfig.ts      ← 3D 오브젝트 배치 설정
│   │   └── playgroundCategories.ts ← 게시판 카테고리 (작성자별)
│   ├── data/
│   │   └── aboutData.ts        ← About 정적 데이터 (팀원 소개 등)
│   ├── components/
│   │   ├── HomeScene.tsx        ← 3D 씬 엔진 (Three.js)
│   │   ├── Layout.tsx           ← 헤더 · 푸터 · 네비게이션
│   │   ├── LoadingScreen.tsx    ← 로딩 화면
│   │   └── overlays/            ← 3D 오버레이 UI 컴포넌트들
│   └── pages/
│       ├── Home.tsx             ← 랜딩 화면 + 3D 진입
│       ├── About.tsx            ← About 웹 페이지
│       ├── Contact.tsx          ← Contact 웹 페이지
│       ├── Gallery.tsx          ← Gallery 웹 페이지
│       ├── Project.tsx          ← Project 웹 페이지
│       ├── Playground.tsx       ← 게시판 웹 페이지
│       └── Admin.tsx            ← 관리자 페이지 (/admin)
├── lib/
│   ├── firebase.ts              ← Firebase 초기화 설정
│   ├── gallery.ts               ← Gallery Firebase 연동
│   ├── projects.ts              ← Project Firebase 연동
│   ├── posts.ts                 ← Playground 게시글 Firebase 연동
│   ├── comments.ts              ← 댓글 Firebase 연동
│   ├── contact.ts               ← Contact 메시지 Firebase 연동
│   └── guestbook.ts             ← 방명록 Firebase 연동
public/
├── images/
│   └── team/                    ← 팀원 사진 (About에서 사용)
│       ├── lee-sangheon.jpg
│       └── lee-donghyun.jpg
└── models/                      ← 3D GLB 모델 파일들
    ├── statue_sh.glb
    ├── statue_dh.glb
    ├── gallery.glb
    ├── project.glb
    ├── pub.glb
    ├── contact.glb
    └── guestbook.glb
```

---

## 빠른 참조 — 자주 바꾸는 항목

| 바꾸고 싶은 것 | 파일 |
|---|---|
| About 소개 문구 | `src/app/data/aboutData.ts` |
| 팀원 이름/역할/소개 | `src/app/data/aboutData.ts` |
| 팀원 사진 | `public/images/team/` |
| 연락처 (이메일/전화/주소) | `src/app/pages/Contact.tsx` + `overlays/ContactOverlay.tsx` |
| Home 메인 타이틀 · 버튼 | `src/app/pages/Home.tsx` |
| 로딩 화면 문구 | `src/app/components/LoadingScreen.tsx` |
| 헤더 로고 · 메뉴 · 푸터 | `src/app/components/Layout.tsx` |
| Gallery/Project 콘텐츠 | `/admin` 페이지에서 관리 |
| 게시판 글 | `/playground` 페이지에서 직접 작성 |
| 게시판 카테고리 (작성자별) | `src/app/config/playgroundCategories.ts` |
| 3D 오브젝트 위치 · 라벨 | `src/app/config/modelConfig.ts` |
| 3D 모델 파일 교체 | `public/models/*.glb` |
| 3D 씬 동작 수정 | `src/app/components/HomeScene.tsx` |
