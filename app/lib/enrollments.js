import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { incrementEnrollment } from './courses';

export async function getEnrollment(learnerId, courseId) {
  const q = query(
    collection(db, 'enrollments'),
    where('learnerId', '==', learnerId),
    where('courseId', '==', courseId)
  );
  const snap = await getDocs(q);
  return snap.empty ? null : { id: snap.docs[0].id, ...snap.docs[0].data() };
}

export async function getLearnerEnrollments(learnerId) {
  const q = query(collection(db, 'enrollments'), where('learnerId', '==', learnerId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function enrollInCourse(learnerId, courseId, courseTitle) {
  const existing = await getEnrollment(learnerId, courseId);
  if (existing) return existing;
  const ref = await addDoc(collection(db, 'enrollments'), {
    learnerId,
    courseId,
    courseTitle,
    enrolledAt: serverTimestamp(),
    progress: 0,
    completed: false,
    completedAt: null,
  });
  await incrementEnrollment(courseId);
  return { id: ref.id, learnerId, courseId, progress: 0, completed: false };
}
