# 배포 가이드

## 구성

| 역할 | 서비스 |
|---|---|
| 프론트엔드 (React/Vite) | Vercel |
| 멀티플레이 서버 (Socket.IO) | Render |
| DB / Storage | Firebase (별도 설정 불필요) |

---

## 1단계 — Render에 Socket.IO 서버 배포

1. [render.com](https://render.com) 접속 → **New → Web Service**
2. GitHub 저장소 연결 후 아래 설정 입력

   | 항목 | 값 |
   |---|---|
   | Root Directory | `server` |
   | Runtime | `Node` |
   | Build Command | `npm install` |
   | Start Command | `node index.js` |

3. **Environment Variables** 탭에서 추가:

   | 키 | 값 |
   |---|---|
   | `CLIENT_URL` | *(아직 Vercel URL 모름 — 2단계 후 다시 설정)* |

4. **Deploy** → 완료되면 서버 URL 메모  
   예: `https://dongsangimong-server.onrender.com`

---

## 2단계 — Vercel에 프론트엔드 배포

1. [vercel.com](https://vercel.com) 접속 → **New Project**
2. GitHub 저장소 연결
3. **Framework Preset**: Vite 선택
4. **Root Directory**: `/` (루트)
5. **Build Command**: `npm run build`
6. **Output Directory**: `dist`
7. **Environment Variables** 추가:

   | 키 | 값 |
   |---|---|
   | `VITE_SOCKET_URL` | `https://dongsang2mong.onrender.com` |

8. **Deploy** → 완료되면 Vercel URL 메모  
   예: `https://my-app.vercel.app`
   https://dongsang2mong.vercel.app/

---

## 3단계 — Render에서 CLIENT_URL 업데이트

1. Render 대시보드 → 서버 서비스 → **Environment**
2. `CLIENT_URL` 값을 Vercel URL로 업데이트  
   예: `https://my-app.vercel.app`
3. 서비스 자동 재시작 대기 (또는 **Manual Deploy**)

---

## 로컬 개발

`.env.example`을 복사해 `.env.local`을 만들고, 비워두면 자동으로 `localhost:3001`을 사용합니다.

```bash
cp .env.example .env.local
# VITE_SOCKET_URL 은 비워두거나 주석 처리
```

서버 실행:
```bash
cd server
npm run dev   # node --watch index.js
```

프론트 실행:
```bash
npm run dev   # vite (포트 5175)
```

---

## 환경변수 정리

### 프론트엔드 (Vercel)

| 변수 | 설명 | 예시 |
|---|---|---|
| `VITE_SOCKET_URL` | Render 서버 URL | `https://dongsangimong-server.onrender.com` |

### 서버 (Render)

| 변수 | 설명 | 예시 |
|---|---|---|
| `PORT` | Render 자동 설정 — 직접 입력 불필요 | `10000` |
| `CLIENT_URL` | Vercel 프론트 URL (CORS 허용) | `https://my-app.vercel.app` |

---

## 주의사항

- **Render 무료 플랜**: 일정 시간 미사용 시 서버가 슬립 상태가 됩니다. 첫 접속 시 멀티플레이 연결에 10~30초 지연이 발생할 수 있습니다. 슬립 방지가 필요하면 Render 유료 플랜 사용 또는 UptimeRobot 등 외부 핑 서비스를 이용하세요.
- **Firebase**: 별도 배포 없이 현재 `src/lib/firebase.ts`의 설정을 그대로 사용합니다.
- **빌드 전 확인**: `npm run build`로 로컬 빌드가 통과하는지 확인 후 배포하세요.
