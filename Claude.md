# CLAUDE.md

## 프로젝트 개요

이 프로젝트는 “동상이몽” 웹사이트이다.

기본 웹사이트 구조는 다음과 같다.

- Home
- Project
- Gallery
- Playground
- About
- Contact
- Admin
- 3D Home Scene

Home은 일반 웹 랜딩 페이지이며, 사용자가 버튼을 누르면 Three.js 기반 3D 공간으로 진입한다.

3D 공간은 기존 웹페이지의 정보를 3D 오브젝트와 연결해서 보여주는 인터랙션 허브이다.  
3D 공간에서 오브젝트를 클릭하면 페이지 이동이 아니라 overlay 형태로 관련 정보를 보여준다.

---

## 핵심 기술 스택

- React / Vite / TypeScript
- Three.js
- Socket.IO multiplayer server
- Firebase Firestore
- Firebase Storage
- CSS 기반 UI
- 관리자 페이지는 `/admin`

---

## 전체 구조 원칙

### 1. 3D Scene은 웹페이지의 대체가 아니라 인터랙션 허브이다

3D Scene은 다음 역할만 담당한다.

- 캐릭터 이동
- 멀티플레이 유저 표시
- 채팅 말풍선
- 오브젝트 클릭 감지
- overlay 열기

3D Scene 안에서 게시판/갤러리/프로젝트 UI를 직접 새로 만들지 않는다.  
가능하면 기존 페이지/overlay 컴포넌트와 같은 데이터 소스를 사용한다.

---

### 2. 일반 페이지와 3D Overlay는 반드시 같은 데이터 소스를 사용한다

다음 데이터는 일반 페이지와 3D Overlay가 항상 동기화되어야 한다.

- About 페이지 ↔ AboutOverlay ↔ 3D 동상 개인 소개
- Project 페이지 ↔ ProjectOverlay
- Gallery 페이지 ↔ GalleryOverlay
- Contact 페이지 ↔ ContactOverlay
- Playground 페이지/Overlay
- Guestbook Overlay

같은 정보를 두 곳에 하드코딩하지 않는다.

예:
- About 데이터는 `src/app/data/aboutData.ts`를 단일 source of truth로 사용한다.
- Project 데이터는 Firestore `projects` 컬렉션을 사용한다.
- Gallery 데이터는 Firestore `gallery` 컬렉션을 사용한다.
- Contact 메시지는 Firestore `contact` 또는 `contacts` 컬렉션을 사용한다.
- Playground posts/comments는 Firestore를 사용한다.
- Guestbook은 Firestore `guestbook` 컬렉션을 사용한다.

---

## 데이터 관리 원칙

### Firestore 사용 영역

Firestore를 사용하는 동적 데이터:

- Guestbook
- Playground posts
- Playground comments
- Project
- Gallery
- Contact messages

### Firebase Storage 사용 영역

이미지 파일 업로드가 필요한 곳:

- Gallery 이미지
- Project 이미지
- Playground 게시글 이미지

원칙:

- 이미지 파일 자체를 Firestore에 저장하지 않는다.
- base64 이미지를 Firestore에 저장하지 않는다.
- 이미지는 Firebase Storage에 저장한다.
- Firestore에는 `imageUrl`, `imageUrls`, `storagePath`, `storagePaths`만 저장한다.

---

## 관리자 페이지 원칙

`/admin`은 일반 nav에 노출하지 않는다.

관리자 페이지 역할:

- Project 추가/수정/삭제
- Gallery 추가/삭제
- Contact 메시지 확인/삭제
- 필요 시 Playground 관리자 글 관리

현재 인증은 개발용 비밀번호/sessionStorage 기반이다.  
Firebase Auth는 아직 사용하지 않는다.

관리자 기능을 일반 사용자 페이지에 노출하지 않는다.

---

## 페이지별 규칙

### Home

- 일반 랜딩 페이지이다.
- “동상이몽 세계로 접속” 버튼을 통해 3D Scene으로 진입한다.
- 3D 진입 시 로딩 화면을 보여준다.

### 3D Home Scene

주의:
- 멀티플레이 이동/채팅 로직을 불필요하게 수정하지 않는다.
- HomeScene 수정 시 반드시 기존 기능을 확인한다.
  - 입장 이름/색상 선택
  - 다른 유저 표시
  - 클릭 이동
  - 말풍선 채팅
  - 오브젝트 클릭 overlay
  - 나가기 버튼

3D 오브젝트와 연결되는 overlay:

- 이상헌/이동현 동상 → aboutData.ts의 teamMembers 데이터
- Project 오브젝트 → ProjectOverlay
- Gallery 오브젝트 → GalleryOverlay
- Playground 오브젝트 → PlaygroundOverlay
- Contact 오브젝트 → ContactOverlay
- Guestbook 오브젝트 → GuestBookOverlay

3D에 하드코딩된 개인 설명/프로젝트/갤러리 데이터가 있으면 제거하고 공통 데이터 소스를 사용한다.

### About

- About 페이지와 AboutOverlay는 `src/app/data/aboutData.ts`를 사용한다.
- 각 팀원 동상 클릭 시에도 같은 `teamMembers` 데이터를 사용해야 한다.
- 인물 사진 경로는 `public/images/team/` 기준이다.

### Project

- Project 데이터는 Firestore `projects` 컬렉션을 사용한다.
- 일반 Project 페이지는 읽기 전용이다.
- ProjectOverlay도 읽기 전용이다.
- 작성/수정/삭제는 `/admin`에서만 한다.
- 프로젝트는 상세 글 구조를 가진다.
  - title
  - summary
  - content
  - imageUrls
  - storagePaths
  - links
  - createdAt
  - updatedAt optional
- 프로젝트 상세에서는 이미지가 잘리지 않게 보여야 한다.
- 이미지 클릭 시 큰 이미지 모달로 볼 수 있어야 한다.

### Gallery

- Gallery 데이터는 Firestore `gallery` 컬렉션을 사용한다.
- 이미지 파일은 Firebase Storage에 저장한다.
- Firestore에는 imageUrl/storagePath만 저장한다.
- 일반 Gallery 페이지와 GalleryOverlay는 읽기 전용이다.
- 업로드/삭제는 `/admin`에서만 한다.
- 이미지 클릭 시 큰 이미지 모달로 볼 수 있어야 한다.

### Playground

- posts와 comments는 Firestore 기반이어야 한다.
- comments는 반드시 postId 기준으로 불러온다.
- `posts.map()` 안에서 React hook을 직접 호출하지 않는다.
- 댓글은 별도 `CommentsSection` 같은 컴포넌트에서 `useComments(postId)`를 호출한다.
- 게시글/댓글 삭제는 작성 시 입력한 임시 비밀번호와 일치할 때만 허용한다.
- Playground 게시글 이미지는 Firebase Storage에 저장하고 Firestore에는 imageUrls/storagePaths만 저장한다.

### Contact

- 사용자는 Contact 페이지/ContactOverlay에서 메시지를 보낼 수 있다.
- 메시지는 Firestore에 저장한다.
- 관리자는 `/admin`에서 Contact 메시지를 확인/삭제한다.

### Guestbook

- 3D 전용 방명록이다.
- Firestore `guestbook` 컬렉션을 사용한다.
- 다른 사용자가 접속해도 동일한 방명록을 볼 수 있어야 한다.

---

## 멀티플레이 서버 규칙

Socket.IO 서버는 다음 역할만 담당한다.

- 플레이어 접속/퇴장
- 플레이어 위치 동기화
- 채팅 메시지 브로드캐스트
- 말풍선 TTL 처리

주의:
- 게시판/Gallery/Project/Contact DB 로직을 Socket.IO 서버에 넣지 않는다.
- DB는 Firebase 클라이언트 SDK를 사용한다.
- 멀티플레이 서버를 수정할 때는 기존 join/move/chat/disconnect 동작을 깨지 않는다.

---

## Firebase 규칙

### Firestore

Firestore는 현재 개발 단계에서는 테스트 모드일 수 있다.  
배포 전에는 반드시 보안 규칙을 강화해야 한다.

### Storage

Storage는 현재 개발 단계에서 테스트 모드를 사용할 수 있다.  
배포 전에는 반드시 관리자 인증 기반 규칙으로 바꿔야 한다.

주의:
- Storage rules와 Firestore rules를 혼동하지 않는다.
- 이미지 업로드 문제는 Storage rules와 관련될 수 있다.
- 문서 저장 문제는 Firestore rules와 관련될 수 있다.

---

## 절대 하지 말 것

- 관련 없는 대규모 리팩토링 금지
- 기존 UI/라우팅 구조를 임의로 갈아엎지 말 것
- 멀티플레이 서버와 Firebase DB 책임을 섞지 말 것
- 같은 데이터를 여러 파일에 중복 하드코딩하지 말 것
- Firestore에 이미지 base64 저장 금지
- 일반 사용자 페이지에 관리자 작성/삭제 UI 노출 금지
- `posts.map()` 내부에서 `useComments()` 같은 hook 호출 금지
- Firebase Auth를 임의로 추가하지 말 것
- HomeScene의 이동/채팅/입장 로직을 요청 없이 수정하지 말 것

---

## 수정 전 확인 절차

코드 수정 전 반드시 확인한다.

1. 관련 파일 위치 확인
2. 동일 데이터가 일반 페이지와 overlay에서 같이 쓰이는지 확인
3. 기존 localStorage/dataStore 의존성이 남아 있는지 확인
4. Firebase 컬렉션 이름이 기존 코드와 일치하는지 확인
5. 수정 범위가 요청된 기능에만 한정되는지 확인

---

## 수정 후 확인 절차

수정 후 반드시 확인한다.

1. TypeScript/Vite build 통과
2. 일반 페이지에서 데이터 표시 확인
3. 3D Overlay에서 같은 데이터 표시 확인
4. 관리자 페이지 기능 확인
5. Firestore/Storage에 실제 데이터 저장 확인
6. 멀티플레이 입장/이동/채팅이 깨지지 않았는지 확인

---

## 작업 방식

복잡한 작업은 한 번에 전체를 갈아엎지 말고 다음 순서로 진행한다.

1. 현재 구조 읽기
2. 최소 수정 계획 작성
3. 필요한 파일만 수정
4. 빌드 확인
5. 변경 요약 제공

불확실하면 새 구조를 만들기보다 기존 구조를 유지하고 최소 변경한다.