# CLAUDE.md

## 프로젝트 개요

이 프로젝트는 "동상이몽" 웹사이트이다.
이상헌, 이동현 두 사람이 함께 기록하고 추억을 쌓는 공간이다.

웹사이트 구조:

- Home — 랜딩 (최근 글 / 다가오는 일정 / 진행 중 프로젝트 미리보기, 스크롤 애니메이션)
- Calendar — 공유 캘린더 (멤버별 색상)
- Work — 프로젝트 관리 보드 (공모전 등: 계획/체크리스트/사진/진행 기록)
- Project — 완성 작업 포트폴리오 (읽기 전용, /admin에서 관리)
- Gallery — 사진 갤러리 (읽기 전용, /admin에서 관리)
- Playground — 게시판 (멤버/게스트 글 모두 TipTap 리치 에디터로 작성)
- About / Contact
- Admin (`/admin`, nav 비노출)

※ 3D Scene / Socket.IO 멀티플레이 기능은 제거되었다. 다시 추가하지 않는다.

---

## 핵심 기술 스택

- React / Vite / TypeScript
- React Router
- Firebase Firestore + Storage (클라이언트 SDK)
- TipTap (게시글 리치 에디터)
- Tailwind CSS v4 + CSS 변수 (`src/styles/site.css`)

---

## 디자인 시스템

poolside.ai 무드의 미니멀 에디토리얼 스타일. 토큰은 `src/styles/site.css`에 정의.

- `--paper` 크림 배경 / `--ink` 잉크 텍스트 / `--sub` 보조 / `--line` 라인
- `--accent` #ff4d00 (이상헌 색) / `--accent2` #2547ff (이동현 색)
- 모노스페이스 라벨(`.ds-label`), → 화살표, 직각 모서리(rounded 최소화)
- 공통 클래스: `.ds-input`, `.ds-btn`, `.ds-btn-ghost`, `.ds-prose`(블로그 본문), `.ds-editor`

새 UI는 이 토큰/클래스를 사용하고 임의 색상을 하드코딩하지 않는다.

---

## 멤버 시스템

- 멤버 2명: `sangheon`(이상헌), `donghyeon`(이동현) — `src/lib/members.ts`가 단일 source of truth
- 로그인: 프로필 선택 + 비밀번호 (`MemberAuth.tsx`)
  - 비밀번호 해시는 Firestore `members/{id}.passwordHash` (SHA-256)
  - 최초 로그인 시 비밀번호 설정
  - 세션은 localStorage (`ds2m_member`)
- Firebase Auth는 사용하지 않는다 (임의 추가 금지)

---

## 데이터 관리 원칙

### Firestore 컬렉션

- `events` — 캘린더 일정 (memberId, title, date, endDate, memo)
- `work` — 프로젝트 보드 (plan, status, deadline, checklist[], photos[], logs[])
- `members` — 멤버 비밀번호 해시
- `projects` — 포트폴리오 (admin 관리)
- `gallery` — 갤러리 (admin 관리)
- `posts` / `comments` — Playground (posts.contentHtml = 리치 에디터 HTML, content = 플레인 텍스트 미리보기)
- `contact` — 문의 메시지

### Firebase Storage

- 이미지 파일은 반드시 Storage에 저장 (`posts/`, `work/{id}/`, `gallery/` 등)
- Firestore에는 URL과 storagePath만 저장 — base64 저장 금지
- 글/프로젝트 삭제 시 storagePaths로 Storage 이미지도 정리

### 데이터 레이어

Firestore 접근은 `src/lib/*.ts` (posts.ts, events.ts, work.ts, members.ts, upload.ts 등)에만 둔다.
컴포넌트에서 Firestore SDK를 직접 호출하지 않는다.

---

## 페이지별 규칙

### Calendar
- 모든 일정은 두 사람 모두에게 보인다 (전체 구독)
- 일정 색상은 멤버 색 (`MEMBERS[id].color`)
- 본인 일정만 삭제 가능

### Work
- 체크리스트 완료 비율 = 진행률
- 진행 기록(logs)은 타임라인으로, 사진 첨부 가능 — 추억 기록 목적
- 삭제 시 연결된 Storage 이미지 정리

### Project / Gallery
- 일반 페이지는 읽기 전용, 작성/삭제는 `/admin`에서만
- 이미지 클릭 시 큰 이미지 모달

### Playground
- 글 작성은 TipTap 리치 에디터 (`RichEditor.tsx`) — H2/H3, bold, 리스트, 인용, 구분선, 이미지(Storage `posts/` 업로드)
- 멤버 탭(이상헌/이동현) 글 작성은 멤버 로그인 필요, guest 탭은 닉네임+임시 비밀번호
- 로그인한 멤버는 본인 글 수정/삭제 + guest 글/댓글 삭제 가능
- guest 글/댓글 삭제는 작성 시 임시 비밀번호 일치 시에도 가능
- `posts.map()` 안에서 React hook 직접 호출 금지 (`useComments(postId)`는 별도 컴포넌트에서)
- 별도 Blog 시스템은 제거됨 — 다시 만들지 않는다

---

## Firebase 규칙

Firestore/Storage 모두 현재 개발 단계 테스트 모드일 수 있다.
배포 전 보안 규칙 강화 필요. Storage rules와 Firestore rules를 혼동하지 않는다.

---

## 절대 하지 말 것

- 3D Scene / Socket.IO 멀티플레이 재도입 금지
- 관련 없는 대규모 리팩토링 금지
- 같은 데이터를 여러 파일에 중복 하드코딩 금지
- Firestore에 이미지 base64 저장 금지
- 일반 페이지에 관리자 UI 노출 금지
- Firebase Auth 임의 추가 금지

---

## 작업 방식

1. 현재 구조 읽기 → 2. 최소 수정 계획 → 3. 필요한 파일만 수정 → 4. `pnpm build` 통과 확인 → 5. 변경 요약

수정 후 확인: 빌드 통과, 페이지 데이터 표시, Firestore/Storage 실제 저장, 멤버 로그인 동작.

배포: git push → Vercel 자동 배포. 패키지 매니저는 pnpm.
