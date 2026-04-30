import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// ──────────────────────────────────────────────────────────────────────────────
// Firebase Storage Security Rules (개발 테스트용)
//
// Firebase Console → Storage → Rules 에서 아래 규칙을 적용하면 업로드가 동작합니다.
//
//   rules_version = '2';
//   service firebase.storage {
//     match /b/{bucket}/o {
//       match /{allPaths=**} {
//         allow read, write: if true;  // 개발 전용 — 프로덕션에서는 반드시 제거
//       }
//     }
//   }
//
// ⚠️  프로덕션 배포 전에는 반드시 관리자 인증 기반 규칙으로 교체해야 합니다.
//     예: allow write: if request.auth != null && request.auth.token.admin == true;
// ──────────────────────────────────────────────────────────────────────────────

const firebaseConfig = {
  apiKey: "AIzaSyBWtinklZ4KTduFPsEdt4P6nwB9FDousSo",
  authDomain: "dongsang2mong-cf1fd.firebaseapp.com",
  projectId: "dongsang2mong-cf1fd",
  storageBucket: "dongsang2mong-cf1fd.firebasestorage.app",
  messagingSenderId: "213080186070",
  appId: "1:213080186070:web:86f34f0d87247394b67d77",
};

const app = initializeApp(firebaseConfig);

export const db      = getFirestore(app);
export const storage = getStorage(app);

