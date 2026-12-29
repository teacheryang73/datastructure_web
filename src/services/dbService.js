import { initializeApp, getApps } from 'firebase/app';
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';

const LOCAL_STORAGE_KEY = 'pystruct_evaluations_v1';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    firebaseConfig.apiKey !== 'your_api_key' &&
    firebaseConfig.projectId !== 'your_project_id'
);

let dbInstance = null;

function getDb() {
  if (!isFirebaseConfigured) return null;
  if (dbInstance) return dbInstance;
  const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  dbInstance = getFirestore(app);
  return dbInstance;
}

/**
 * Hashes the 4-digit PIN using SHA-256 (Web Crypto API) so plaintext PIN is not stored.
 */
export async function hashPin(pin) {
  const data = new TextEncoder().encode(`pystruct:${String(pin).trim()}`);
  if (window.crypto?.subtle) {
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Minimal fallback for non-secure contexts
  return btoa(String(pin).trim());
}

function readLocalRecords() {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalRecords(records) {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(records));
}

/**
 * Saves a student's evaluation result to Firebase Firestore (or localStorage fallback).
 */
export async function submitEvaluationResult({
  studentId,
  studentName,
  pin,
  chapterId,
  chapterTitle,
  stage,
  earnedPoints,
  totalPoints,
  solvedCount,
  totalCount,
  details = [],
}) {
  const pinHash = await hashPin(pin);
  const nowIso = new Date().toISOString();
  const payload = {
    studentId: String(studentId).trim(),
    studentName: String(studentName).trim(),
    pinHash,
    chapterId,
    chapterTitle,
    stage,
    earnedPoints: Math.round(Number(earnedPoints || 0) * 10) / 10,
    totalPoints: Number(totalPoints || 0),
    scoreRate:
      totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 1000) / 10 : 0,
    solvedCount: Number(solvedCount || 0),
    totalCount: Number(totalCount || 0),
    details,
    submittedAtClient: nowIso,
  };

  const db = getDb();
  if (db) {
    const docRef = await addDoc(collection(db, 'evaluations'), {
      ...payload,
      submittedAt: serverTimestamp(),
    });
    return { id: docRef.id, mode: 'firestore', record: { id: docRef.id, ...payload } };
  }

  // Local fallback when Firebase env vars are not yet configured
  const id = `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const record = { id, ...payload, submittedAt: nowIso, storageMode: 'local' };
  const existing = readLocalRecords();
  writeLocalRecords([record, ...existing]);
  return { id, mode: 'local', record };
}

/**
 * Fetches all evaluation records for the teacher dashboard.
 */
export async function fetchEvaluationResults() {
  const db = getDb();
  if (db) {
    const q = query(collection(db, 'evaluations'), orderBy('submittedAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => {
      const data = d.data();
      const ts = data.submittedAt?.toDate?.()?.toISOString?.() || data.submittedAtClient || '';
      return {
        id: d.id,
        ...data,
        submittedAt: ts,
        storageMode: 'firestore',
      };
    });
  }

  return readLocalRecords().map((r) => ({ ...r, storageMode: 'local' }));
}

/**
 * Deletes a single evaluation record.
 */
export async function deleteEvaluationRecord(id, storageMode = 'local') {
  const db = getDb();
  if (db && storageMode === 'firestore') {
    await deleteDoc(doc(db, 'evaluations', id));
    return true;
  }

  const next = readLocalRecords().filter((r) => r.id !== id);
  writeLocalRecords(next);
  return true;
}
