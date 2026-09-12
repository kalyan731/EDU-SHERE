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
  serverTimestamp,
  increment,
} from 'firebase/firestore';
import { db } from './firebase';

export async function getCourses() {
  const snap = await getDocs(collection(db, 'courses'));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function getCourse(id) {
  const snap = await getDoc(doc(db, 'courses', id));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function getInstructorCourses(instructorId) {
  const q = query(collection(db, 'courses'), where('instructorId', '==', instructorId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function createCourse(data) {
  const ref = await addDoc(collection(db, 'courses'), {
    ...data,
    enrollmentCount: 0,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateCourse(id, data) {
  await updateDoc(doc(db, 'courses', id), { ...data, updatedAt: serverTimestamp() });
}

export async function deleteCourse(id) {
  await deleteDoc(doc(db, 'courses', id));
}

export async function incrementEnrollment(courseId) {
  await updateDoc(doc(db, 'courses', courseId), { enrollmentCount: increment(1) });
}
