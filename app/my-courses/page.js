'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '../context/AuthContext';
import { getLearnerEnrollments } from '../lib/enrollments';
import { getCourse } from '../lib/courses';
import ProtectedRoute from '../components/ProtectedRoute';
import ProgressBar from '../components/ProgressBar';
import Loading from '../components/Loading';
import { BookOpen, Play } from 'lucide-react';

function MyCourseCard({ enrollment, course }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      <div className="relative h-40 bg-slate-100">
        <Image
          src={course.imageUrl || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&q=80'}
          alt={course.title}
          fill
          className="object-cover"
          unoptimized
        />
        {enrollment.completed && (
          <div className="absolute inset-0 bg-emerald-600/80 flex items-center justify-center">
            <span className="text-white font-bold text-sm">🏆 Completed</span>
          </div>
        )}
      </div>
      <div className="p-4 flex flex-col gap-3">
        <h3 className="font-semibold text-slate-800 text-sm leading-snug">{course.title}</h3>
        <p className="text-slate-500 text-xs">by {course.instructorName}</p>
        <ProgressBar percent={enrollment.progress || 0} />
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span className="flex items-center gap-1"><BookOpen className="w-3 h-3" />{course.lessonCount ?? '—'} lessons</span>
          <span>{Math.round(enrollment.progress || 0)}% complete</span>
        </div>
        {enrollment.completed ? (
          <Link
            href={`/certificate/${enrollment.courseId}`}
            className="flex items-center justify-center gap-2 text-xs font-medium bg-emerald-600 text-white py-2 rounded-lg hover:bg-emerald-700 transition-colors"
          >
            🏆 View Certificate
          </Link>
        ) : (
          <Link
            href={`/learn/${enrollment.courseId}`}
            className="flex items-center justify-center gap-2 text-xs font-medium bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <Play className="w-3 h-3" /> Continue Learning
          </Link>
        )}
      </div>
    </div>
  );
}

function MyCoursesContent() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    async function load() {
      const enrollments = await getLearnerEnrollments(user.uid);
      const withCourses = await Promise.all(
        enrollments.map(async (e) => {
          const course = await getCourse(e.courseId);
          return course ? { enrollment: e, course } : null;
        })
      );
      setItems(withCourses.filter(Boolean));
      setLoading(false);
    }
    load().catch(() => setLoading(false));
  }, [user]);

  if (loading) return <Loading text="Loading your courses…" />;

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 mb-1">My Courses</h1>
        <p className="text-slate-500">Continue where you left off</p>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
          <BookOpen className="w-12 h-12 text-slate-300" />
          <p className="text-slate-500 text-lg">You haven&apos;t enrolled in any courses yet.</p>
          <Link
            href="/courses"
            className="bg-indigo-600 text-white font-semibold px-6 py-2.5 rounded-xl hover:bg-indigo-700 transition-colors text-sm"
          >
            Explore Courses
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map(({ enrollment, course }) => (
            <MyCourseCard key={enrollment.id} enrollment={enrollment} course={course} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function MyCoursesPage() {
  return (
    <ProtectedRoute requiredRole="learner">
      <MyCoursesContent />
    </ProtectedRoute>
  );
}
