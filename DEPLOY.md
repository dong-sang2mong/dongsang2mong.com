# 배포 가이드

## 구성

| 역할 | 서비스 |
|---|---|
| 프론트엔드 (React/Vite) | Vercel (git push 시 자동 배포) |
| DB / Storage | Firebase (별도 설정 불필요) |

> 3D 멀티플레이(Socket.IO/Render) 서버는 제거되었습니다. Render 배포는 더 이상 필요 없습니다.

---

## Vercel

1. GitHub 저장소가 Vercel에 연결되어 있으면 `git push`만 하면 자동 배포됩니다.
2. Framework Preset: **Vite** / Build Command: `pnpm build` / Output: `dist`
3. SPA 라우팅은 `vercel.json`의 rewrites가 처리합니다.

새 의존성(TipTap)이 추가되었으므로 로컬에서는 한 번 `pnpm install`을 실행하세요.

---

## Firebase

- Firestore 컬렉션: `blogPosts`, `events`, `work`, `members`, `projects`, `gallery`, `posts`, `comments`, `contact`
- Storage 폴더: `blog/`, `work/`, `gallery/` 등
- 현재 테스트 모드 규칙을 사용 중이라면 그대로 동작합니다.
  배포 후 실사용 시 보안 규칙 강화를 권장합니다.

### 멤버 로그인

- 사이트에서 처음 로그인할 때 멤버별 비밀번호를 설정합니다 (Firestore `members/{id}`에 해시 저장).
- 비밀번호를 잊으면 Firebase Console에서 `members/{id}` 문서를 삭제하면 다시 설정할 수 있습니다.
