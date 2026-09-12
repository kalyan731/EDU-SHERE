'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { getInstructorCourses } from '../lib/courses';
import { getLessons } from '../lib/lessons';
import ProtectedRoute from '../components/ProtectedRoute';
import Loading from '../components/Loading';
import { BookOpen, Users, PlusCircle, Edit, Layers } from 'lucide-react';

function DashboardContent() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [totalLearners, setTotalLearners] = useState(0);
  const [totalLessons, setTotalLessons] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    async function load() {
      const cs = await getInstructorCourses(user.uid);
      setCourses(cs);

      const learners = cs.reduce((sum, c) => sum + (c.enrollmentCount || 0), 0);
      setTotalLearners(learners);

      const lessonCounts = await Promise.all(cs.map((c) => getLessons(c.id)));
      setTotalLessons(lessonCounts.flat().length);
      setLoading(false);
    }
    load().catch(() => setLoading(false));
  }, [user]);

  if (loading) return <Loading text="Loading dashboard…" />;

  const stats = [
    { icon: <BookOpen className="w-5 h-5" />, label: 'Courses', value: courses.length, color: 'bg-indigo-50 text-indigo-600' },
    { icon: <Users className="w-5 h-5" />, label: 'Total Learners', value: totalLearners, color: 'bg-emerald-50 text-emerald-600' },
    { icon: <Layers className="w-5 h-5" />, label: 'Total Lessons', value: totalLessons, color: 'bg-violet-50 text-violet-600' },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 mb-1">Instructor Dashboard</h1>
          <p className="text-slate-500">Manage your courses and track learner progress</p>
        </div>
        <Link
          href="/instructor/courses/new"
          className="flex items-center gap-2 bg-indigo-600 text-white font-semibold px-5 py-2.5 rounded-xl hover:bg-indigo-700 transition-colors text-sm"
        >
          <PlusCircle className="w-4 h-4" /> New Course
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
        {stats.map((s) => (
          <div key={s.label} className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4">
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${s.color}`}>
              {s.icon}
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800">{s.value}</p>
              <p className="text-xs text-slate-500">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Course list */}
      <h2 className="text-lg font-bold text-slate-800 mb-4">Your Courses</h2>
      {courses.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 gap-4 text-center bg-white rounded-2xl border border-slate-200">
          <BookOpen className="w-10 h-10 text-slate-300" />
          <p className="text-slate-500">No courses yet. Create your first course!</p>
          <Link
            href="/instructor/courses/new"
            className="bg-indigo-600 text-white font-semibold px-5 py-2.5 rounded-xl hover:bg-indigo-700 transition-colors text-sm"
          >
            Create Course
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {courses.map((c) => (
            <div key={c.id} className="bg-white rounded-2xl border border-slate-200 px-5 py-4 flex items-center gap-4">
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-slate-800 truncate">{c.title}</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {c.category} · {c.difficulty} · {c.enrollmentCount || 0} learner{c.enrollmentCount !== 1 ? 's' : ''}
                </p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <Link
                  href={`/instructor/courses/${c.id}/lessons`}
                  className="flex items-center gap-1.5 text-xs font-medium text-slate-600 border border-slate-300 px-3 py-1.5 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  <Layers className="w-3 h-3" /> Lessons
                </Link>
                <Link
                  href={`/instructor/courses/${c.id}/edit`}
                  className="flex items-center gap-1.5 text-xs font-medium text-indigo-600 border border-indigo-200 px-3 py-1.5 rounded-lg hover:bg-indigo-50 transition-colors"
                >
                  <Edit className="w-3 h-3" /> Edit
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function InstructorPage() {
  return (
    <ProtectedRoute requiredRole="instructor">
      <DashboardContent />
    </ProtectedRoute>
  );
}
