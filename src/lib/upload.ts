import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from './firebase';

export interface UploadedImage {
  url: string;
  storagePath: string;
}

/** 이미지를 Firebase Storage에 업로드하고 URL/경로 반환 */
export async function uploadImage(file: File, folder: string): Promise<UploadedImage> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storagePath = `${folder}/${Date.now()}_${safeName}`;
  const storageRef = ref(storage, storagePath);
  await uploadBytes(storageRef, file);
  const url = await getDownloadURL(storageRef);
  return { url, storagePath };
}

/** Storage 이미지 삭제 (실패해도 무시) */
export async function deleteImage(storagePath: string): Promise<void> {
  await deleteObject(ref(storage, storagePath)).catch(() => {});
}
