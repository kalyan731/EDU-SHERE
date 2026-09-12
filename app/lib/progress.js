import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  updateDoc,
  doc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';

export async function getLessonProgress(learnerId, courseId) {
  const q = query(
    collection(db, 'lessonProgress'),
    where('learnerId', '==', learnerId),
    where('courseId', '==', courseId)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function markLessonComplete(learnerId, courseId, lessonId) {
  // Check for existing progress doc
  const q = query(
    collection(db, 'lessonProgress'),
    where('learnerId', '==', learnerId),
    where('courseId', '==', courseId),
    where('lessonId', '==', lessonId)
  );
  const snap = await getDocs(q);
  if (!snap.empty) {
    // Already marked
    return snap.docs[0].id;
  }
  const ref = await addDoc(collection(db, 'lessonProgress'), {
    learnerId,
    courseId,
    lessonId,
    completed: true,
    completedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateEnrollmentProgress(enrollmentId, progress, completed) {
  const updates = { progress };
  if (completed) {
    updates.completed = true;
    updates.completedAt = serverTimestamp();
  }
  await updateDoc(doc(db, 'enrollments', enrollmentId), updates);
}

export async function saveCertificate(data) {
  // Check whether certificate already exists
  const q = query(
    collection(db, 'certificates'),
    where('learnerId', '==', data.learnerId),
    where('courseId', '==', data.courseId)
  );
  const snap = await getDocs(q);
  if (!snap.empty) return snap.docs[0].id;
  const ref = await addDoc(collection(db, 'certificates'), {
    ...data,
    completedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function getCertificate(learnerId, courseId) {
  const q = query(
    collection(db, 'certificates'),
    where('learnerId', '==', learnerId),
    where('courseId', '==', courseId)
  );
  const snap = await getDocs(q);
  return snap.empty ? null : { id: snap.docs[0].id, ...snap.docs[0].data() };
}
