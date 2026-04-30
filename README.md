# 동상이몽 프로젝트

This is a code bundle for 동상이몽 프로젝트. The original project is available at https://www.figma.com/design/n3SI6UX0JkWa3jZgKxmoMp/%EB%8F%99%EC%83%81%EC%9D%B4%EB%AA%BD-%ED%94%84%EB%A1%9C%EC%A0%9D%ED%8A%B8.

## Running the code

Run `npm i` to install the dependencies.

Run `npm run dev` to start the development server.

- render.com 주소- https://dongsang2mong.onrender.com
- vercel 주소 - https://dongsang2mong.vercel.app/

# 📌 Collaboration Rules

## 1. Git Workflow
- main 브랜치는 배포용이며 직접 수정 금지
- 모든 작업은 feature 브랜치에서 진행
- 작업 완료 후 Pull Request(PR) 생성
- 코드 확인 후 main에 merge
- merge 시 Vercel 자동 배포됨

### Branch Naming Convention
feature/{기능명}
fix/{버그명}
refactor/{리팩토링명}

예:
feature/gallery-layout
feature/firebase-comments
fix/socket-connection

## 2. Development Workflow
1. 최신 코드 가져오기
   git checkout main
   git pull origin main

2. 새로운 브랜치 생성
   git checkout -b feature/{작업명}

3. 개발 진행 후 commit & push
   git add .
   git commit -m "작업 내용"
   git push origin feature/{작업명}

4. GitHub에서 Pull Request 생성

5. 리뷰 후 main에 merge

## 3. Deployment (Vercel)
- main 브랜치에 merge되면 자동 배포
- 별도 배포 명령 필요 없음
- Preview URL은 각 브랜치별로 자동 생성됨

## 4. Realtime Server (Render)
- Socket.IO 기반 멀티플레이 서버는 Render에서 실행
- 서버 주소는 환경변수로 관리

예:
VITE_SOCKET_SERVER_URL=https://your-render-server.onrender.com

## 5. Firebase Usage
- Firestore: 게시글 / 댓글 / 실시간 데이터
- Storage: 이미지 업로드
- Auth: 사용자 인증
- Firebase 프로젝트는 팀원에게 권한 부여하여 공동 사용

## 6. Environment Variables
- .env 파일은 GitHub에 업로드 금지
- .env.example 파일을 참고하여 각자 생성

필수 변수 예시:
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_SOCKET_SERVER_URL=

## 7. Security Rules
- API Key, Service Account Key 등 민감 정보는 절대 GitHub에 업로드 금지
- Firebase 보안은 Firestore Rules / Storage Rules로 관리
- 환경변수는 Vercel / Render에 직접 등록

## 8. General Rules
- 작업 전 항상 최신 코드 pull
- main 브랜치 직접 push 금지
- 기능 단위로 작은 PR 생성
- 충돌 발생 시 PR 단계에서 해결

## 🔥 Summary
GitHub → 코드 관리
Vercel → 프론트 배포
