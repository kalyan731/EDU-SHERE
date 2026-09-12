'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { getCourses } from '../lib/courses';
import { enrollInCourse } from '../lib/enrollments';
import { useAuth } from '../context/AuthContext';
import CourseCard from '../components/CourseCard';
import Loading from '../components/Loading';
import { Search, SlidersHorizontal } from 'lucide-react';

const CATEGORIES = ['All', 'Web Development', 'Programming', 'Data Science', 'Design', 'AI/ML', 'Cloud Computing', 'Cyber Security'];
const DIFFICULTIES = ['All', 'Beginner', 'Intermediate', 'Advanced'];

function CoursesInner() {
  const { user, profile } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();

  const [all, setAll] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [difficulty, setDifficulty] = useState('All');
  const [enrollingId, setEnrollingId] = useState(null);
  const [toast, setToast] = useState('');

  useEffect(() => {
    getCourses()
      .then(setAll)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = all.filter((c) => {
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      c.title?.toLowerCase().includes(q) ||
      c.instructorName?.toLowerCase().includes(q) ||
      c.category?.toLowerCase().includes(q);
    const matchCat = category === 'All' || c.category === category;
    const matchDiff = difficulty === 'All' || c.difficulty === difficulty;
    return matchSearch && matchCat && matchDiff;
  });

  const handleEnroll = async (course) => {
    if (!user) { router.push('/login'); return; }
    if (profile?.role !== 'learner') { setToast('Only learners can enroll.'); setTimeout(() => setToast(''), 3000); return; }
    setEnrollingId(course.id);
    try {
      await enrollInCourse(user.uid, course.id, course.title);
      setToast(`Enrolled in "${course.title}"!`);
      setTimeout(() => setToast(''), 3000);
    } catch {
      setToast('Enrollment failed. Please try again.');
      setTimeout(() => setToast(''), 3000);
    } finally {
      setEnrollingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 mb-1">Course Catalogue</h1>
        <p className="text-slate-500">Browse and enroll in expert-led courses</p>
      </div>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-indigo-600 text-white px-5 py-3 rounded-xl shadow-lg text-sm">
          {toast}
        </div>
      )}

      {/* Search + Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search courses, instructors, categories…"
            className="w-full border border-slate-300 rounded-lg pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div className="flex gap-3 items-center">
          <SlidersHorizontal className="w-4 h-4 text-slate-400 hidden md:block" />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
          >
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
          >
            {DIFFICULTIES.map((d) => <option key={d}>{d}</option>)}
          </select>
        </div>
      </div>

      {/* Results count */}
      <p className="text-sm text-slate-500 mb-5">{filtered.length} course{filtered.length !== 1 ? 's' : ''} found</p>

      {loading ? (
        <Loading text="Loading courses…" />
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-slate-400 text-lg mb-2">No courses found.</p>
          <p className="text-slate-400 text-sm">Try adjusting your search or filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              onEnroll={profile?.role === 'learner' ? handleEnroll : undefined}
              enrolling={enrollingId === course.id}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function CoursesPage() {
  return (
    <Suspense fallback={<Loading text="Loading courses…" />}>
      <CoursesInner />
    </Suspense>
  );
}
