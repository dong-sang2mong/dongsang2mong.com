# 전체 폴더 구조 및 역할

## 루트 레벨 주요 폴더/파일

| 폴더/파일 | 역할 |
|-----------|------|
| `src/` | 프론트엔드 소스 전체 (메인 작업 공간) |
| `server/` | Socket.IO 멀티플레이 전용 서버 (Node.js, 별도 프로세스) |
| `public/` | 정적 파일 (3D 모델 .glb, 팀 이미지) |
| `dist/` | 빌드 결과물 (자동 생성, 수정 불필요) |
| `vite.config.ts` | Vite 빌드 설정 + Tailwind + Socket.IO 프록시 |
| `vercel.json` | Vercel SPA 라우팅 설정 |
| `.env.example` | 환경변수 템플릿 (`VITE_SOCKET_URL`, `CLIENT_URL`) |

---

## public/ 내부 구조

빌드 없이 그대로 서빙되는 정적 파일 폴더. Vite가 `public/` 안의 파일을 루트 경로(`/`)로 노출함.

```
public/
├── models/          ← 3D 씬에서 사용하는 GLB 모델 파일 (현재 비어 있음 — 추가 예정)
│   └── *.glb        ← modelConfig.ts의 path 값과 파일명이 일치해야 함
└── images/
    └── team/        ← 팀원 프로필 사진 (aboutData.ts의 photo 경로와 매핑)
```

> 3D 모델이나 팀 사진을 교체할 때는 이 폴더의 파일만 바꾸면 됨.

---

## server/ 내부 구조

프론트엔드와 완전히 분리된 별도 Node.js 서버. 멀티플레이 기능만 담당.

```
server/
├── index.js          ← 서버 전체 로직 (Express + Socket.IO)
│                        - join: 플레이어 입장 처리
│                        - move: 위치 동기화 브로드캐스트
│                        - chat: 채팅 메시지 + 10초 TTL
│                        - disconnect: 퇴장 처리
│                        - CORS 설정 (로컬 5173, 5175 + CLIENT_URL 환경변수)
├── package.json      ← 서버 전용 의존성 (express, socket.io)
└── package-lock.json
```

> Firebase DB 로직은 넣지 않음. DB는 클라이언트(src/lib/)에서 직접 처리.

---

## src/ 내부 구조

```
src/
├── app/
│   ├── pages/          ← 일반 웹 페이지 (Home, About, Project, Gallery, Playground, Contact, Admin)
│   ├── components/
│   │   ├── HomeScene.tsx       ← 3D 씬 핵심 엔진 (Three.js + Socket.IO 통합)
│   │   ├── Layout.tsx          ← 공통 헤더/푸터
│   │   ├── LoadingScreen.tsx   ← 3D 진입 로딩 화면
│   │   ├── AdminAuth.tsx       ← 관리자 인증 UI
│   │   ├── overlays/           ← 3D에서 건물 클릭 시 뜨는 모달 (7개)
│   │   └── ui/                 ← Shadcn UI 컴포넌트 라이브러리 (60+개)
│   ├── data/
│   │   └── aboutData.ts        ← 팀원 정적 데이터 (단일 source of truth)
│   ├── config/
│   │   └── modelConfig.ts      ← 3D 오브젝트 위치/크기/.glb 경로 설정
│   ├── store/
│   │   └── dataStore.ts        ← 로컬스토리지 기반 레거시 상태 관리
│   ├── types/index.ts          ← TypeScript 타입 전체
│   ├── routes.ts               ← URL 라우팅 설정
│   └── App.tsx
│
├── lib/               ← Firebase 연동 로직 (CRUD + 실시간 Hook)
│   ├── firebase.ts    ← Firebase 초기화
│   ├── gallery.ts / projects.ts / posts.ts / comments.ts / guestbook.ts / contact.ts
│
└── styles/            ← CSS
    ├── theme.css      ← 색상 변수 (라이트/다크)
    ├── index.css      ← 메인 CSS + Overlay 공통 스타일
    ├── fonts.css
    └── tailwind.css
```

---

## 작업 유형별 수정 위치 가이드

### 디자인/UI 수정

| 수정 내용 | 수정 위치 |
|-----------|-----------|
| 색상 테마 (Primary, Background 등) | `src/styles/theme.css` |
| 폰트 | `src/styles/fonts.css` |
| 공통 CSS, Overlay 스타일 | `src/styles/index.css` |
| 버튼/인풋 등 공통 컴포넌트 | `src/app/components/ui/` |
| 헤더/푸터/네비게이션 | `src/app/components/Layout.tsx` |
| 로딩 화면 | `src/app/components/LoadingScreen.tsx` |
| 각 일반 페이지 레이아웃 | `src/app/pages/` 해당 파일 |
| 3D 씬 위 Overlay 팝업 디자인 | `src/app/components/overlays/` 해당 파일 |

### 3D HomeScene 수정

| 수정 내용 | 수정 위치 |
|-----------|-----------|
| 3D 씬 전체 로직 (조명, 카메라, 플레이어, 이동) | `src/app/components/HomeScene.tsx` |
| 3D 오브젝트 위치/크기/GLB 파일 경로 | `src/app/config/modelConfig.ts` |
| 3D 모델 파일 교체 | `public/models/*.glb` |
| 팀원 사진 | `public/images/team/` |

### 서버(멀티플레이) 수정

| 수정 내용 | 수정 위치 |
|-----------|-----------|
| join/move/chat/disconnect 로직 | `server/index.js` |
| CORS, 포트 설정 | `server/index.js` 상단 |
| 서버 의존성 추가 | `server/package.json` |

### 데이터/DB 수정

| 데이터 | 수정 위치 |
|--------|-----------|
| 팀원 소개 텍스트/사진 경로 | `src/app/data/aboutData.ts` |
| Gallery/Project/Contact 내용 | Firebase Console 또는 `/admin` 페이지 |
| Firebase 연동 로직 변경 | `src/lib/` 폴더 내 각 파일 |
| Firebase API 키 등 설정 | `src/lib/firebase.ts` + `.env` |

### Figma → 코드 반영 시

Figma에서 디자인을 수정하고 코드에 적용하려면:

1. 색상/변수 → `src/styles/theme.css`
2. 페이지 레이아웃 → `src/app/pages/` 해당 파일
3. 공통 컴포넌트 → `src/app/components/ui/`
4. Overlay 팝업 UI → `src/app/components/overlays/`
5. 헤더/네비 → `src/app/components/Layout.tsx`

---

## 배포 구조

| 역할 | 서비스 |
|------|--------|
| 프론트엔드 (React/Vite) | Vercel (`vercel.json`으로 SPA 라우팅) |
| 멀티플레이 서버 | Render (`server/` 폴더, `node index.js` 실행) |
| DB + 이미지 Storage | Firebase Console |
