import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  doc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';

export async function getLessons(courseId) {
  const q = query(
    collection(db, 'lessons'),
    where('courseId', '==', courseId),
    orderBy('lessonOrder', 'asc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function addLesson(data) {
  const ref = await addDoc(collection(db, 'lessons'), {
    ...data,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateLesson(id, data) {
  await updateDoc(doc(db, 'lessons', id), data);
}

export async function deleteLesson(id) {
  await deleteDoc(doc(db, 'lessons', id));
}
