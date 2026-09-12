'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { getCourse } from '../../lib/courses';
import { getLessons } from '../../lib/lessons';
import { getEnrollment, enrollInCourse } from '../../lib/enrollments';
import { useAuth } from '../../context/AuthContext';
import Loading from '../../components/Loading';
import { BookOpen, Clock, BarChart2, Users, User, ChevronRight } from 'lucide-react';

export default function CourseDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user, profile } = useAuth();

  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [enrollment, setEnrollment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const [c, l] = await Promise.all([getCourse(id), getLessons(id)]);
        if (!c) { setError('Course not found.'); setLoading(false); return; }
        setCourse(c);
        setLessons(l);
        if (user) {
          const e = await getEnrollment(user.uid, id);
          setEnrollment(e);
        }
      } catch {
        setError('Failed to load course.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id, user]);

  const handleEnroll = async () => {
    if (!user) { router.push('/login'); return; }
    if (profile?.role !== 'learner') { setToast('Only learners can enroll.'); setTimeout(() => setToast(''), 3000); return; }
    setEnrolling(true);
    try {
      const e = await enrollInCourse(user.uid, id, course.title);
      setEnrollment(e);
      setToast('Successfully enrolled!');
      setTimeout(() => setToast(''), 3000);
    } catch {
      setToast('Enrollment failed. Please try again.');
      setTimeout(() => setToast(''), 3000);
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) return <Loading text="Loading course…" />;
  if (error) return <div className="text-center py-20 text-slate-500">{error}</div>;

  const DIFF_COLOR = { Beginner: 'bg-emerald-100 text-emerald-700', Intermediate: 'bg-amber-100 text-amber-700', Advanced: 'bg-red-100 text-red-700' };

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-indigo-600 text-white px-5 py-3 rounded-xl shadow-lg text-sm">
          {toast}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main */}
        <div className="lg:col-span-2">
          <div className="relative h-56 md:h-72 w-full rounded-2xl overflow-hidden bg-slate-200 mb-6">
            <Image
              src={course.imageUrl || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=80'}
              alt={course.title}
              fill
              className="object-cover"
              unoptimized
            />
          </div>

          <div className="flex flex-wrap gap-2 mb-4">
            <span className="bg-indigo-100 text-indigo-700 text-xs font-semibold px-3 py-1 rounded-full">{course.category}</span>
            <span className={`text-xs font-semibold px-3 py-1 rounded-full ${DIFF_COLOR[course.difficulty] || 'bg-slate-100 text-slate-700'}`}>
              {course.difficulty}
            </span>
          </div>

          <h1 className="text-2xl md:text-3xl font-bold text-slate-800 mb-3">{course.title}</h1>

          <div className="flex items-center gap-2 text-slate-500 text-sm mb-4">
            <User className="w-4 h-4" />
            <span>by {course.instructorName}</span>
          </div>

          <p className="text-slate-600 leading-relaxed mb-6">{course.description}</p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              { icon: <BookOpen className="w-4 h-4" />, label: 'Lessons', val: lessons.length },
              { icon: <Clock className="w-4 h-4" />, label: 'Duration', val: course.duration },
              { icon: <BarChart2 className="w-4 h-4" />, label: 'Level', val: course.difficulty },
              { icon: <Users className="w-4 h-4" />, label: 'Enrolled', val: course.enrollmentCount || 0 },
            ].map((stat) => (
              <div key={stat.label} className="bg-slate-50 rounded-xl p-3 flex flex-col gap-1 border border-slate-200">
                <div className="flex items-center gap-1.5 text-slate-500 text-xs">{stat.icon} {stat.label}</div>
                <span className="font-semibold text-slate-800 text-sm">{stat.val}</span>
              </div>
            ))}
          </div>

          {/* Lesson list */}
          <h2 className="text-lg font-bold text-slate-800 mb-4">Course Curriculum</h2>
          {lessons.length === 0 ? (
            <p className="text-slate-400 text-sm">No lessons added yet.</p>
          ) : (
            <div className="flex flex-col gap-2">
              {lessons.map((lesson, i) => (
                <div key={lesson.id} className="flex items-center gap-3 bg-white border border-slate-200 rounded-xl px-4 py-3">
                  <span className="w-6 h-6 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">
                    {i + 1}
                  </span>
                  <span className="text-slate-700 text-sm flex-1">{lesson.title}</span>
                  <span className="text-slate-400 text-xs">{lesson.duration}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sticky top-24">
            <p className="text-2xl font-bold text-slate-800 mb-1">Free</p>
            <p className="text-slate-500 text-sm mb-5">Full lifetime access</p>

            {enrollment ? (
              <Link
                href={`/learn/${id}`}
                className="block w-full text-center bg-emerald-600 text-white font-semibold py-3 rounded-xl hover:bg-emerald-700 transition-colors"
              >
                Continue Learning
              </Link>
            ) : (
              <button
                onClick={handleEnroll}
                disabled={enrolling}
                className="w-full bg-indigo-600 text-white font-semibold py-3 rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-60"
              >
                {enrolling ? 'Enrolling…' : 'Enroll Now'}
              </button>
            )}

            <ul className="mt-5 flex flex-col gap-2 text-sm text-slate-600">
              <li className="flex items-center gap-2"><ChevronRight className="w-4 h-4 text-indigo-600" />{lessons.length} lessons</li>
              <li className="flex items-center gap-2"><ChevronRight className="w-4 h-4 text-indigo-600" />{course.duration} total</li>
              <li className="flex items-center gap-2"><ChevronRight className="w-4 h-4 text-indigo-600" />Certificate of completion</li>
              <li className="flex items-center gap-2"><ChevronRight className="w-4 h-4 text-indigo-600" />Learn at your own pace</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
