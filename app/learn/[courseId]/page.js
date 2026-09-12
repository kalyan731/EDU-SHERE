'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import { getCourse } from '../../lib/courses';
import { getLessons } from '../../lib/lessons';
import { getEnrollment, getLearnerEnrollments } from '../../lib/enrollments';
import { getLessonProgress, markLessonComplete, updateEnrollmentProgress, saveCertificate } from '../../lib/progress';
import ProtectedRoute from '../../components/ProtectedRoute';
import ProgressBar from '../../components/ProgressBar';
import Loading from '../../components/Loading';
import { CheckCircle, Circle, ChevronRight, Trophy, BookOpen } from 'lucide-react';

function LearningContent() {
  const { courseId } = useParams();
  const router = useRouter();
  const { user, profile } = useAuth();

  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [currentLesson, setCurrentLesson] = useState(null);
  const [completedIds, setCompletedIds] = useState(new Set());
  const [enrollment, setEnrollment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [progress, setProgress] = useState(0);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    if (!user) return;
    async function load() {
      const [c, l, e] = await Promise.all([
        getCourse(courseId),
        getLessons(courseId),
        getEnrollment(user.uid, courseId),
      ]);
      if (!c) { router.push('/my-courses'); return; }
      if (!e) { router.push(`/courses/${courseId}`); return; }
      setCourse(c);
      setLessons(l);
      setEnrollment(e);
      setCompleted(e.completed || false);

      const prog = await getLessonProgress(user.uid, courseId);
      const ids = new Set(prog.map((p) => p.lessonId));
      setCompletedIds(ids);

      const pct = l.length > 0 ? (ids.size / l.length) * 100 : 0;
      setProgress(pct);
      setCurrentLesson(l[0] || null);
      setLoading(false);
    }
    load().catch(() => setLoading(false));
  }, [user, courseId, router]);

  const handleMarkComplete = async () => {
    if (!currentLesson || !enrollment) return;
    if (completedIds.has(currentLesson.id)) return;
    setSaving(true);
    try {
      await markLessonComplete(user.uid, courseId, currentLesson.id);
      const newIds = new Set([...completedIds, currentLesson.id]);
      setCompletedIds(newIds);
      const newPct = lessons.length > 0 ? (newIds.size / lessons.length) * 100 : 0;
      setProgress(newPct);
      const isComplete = newIds.size === lessons.length;
      await updateEnrollmentProgress(enrollment.id, newPct, isComplete);
      if (isComplete) {
        setCompleted(true);
        await saveCertificate({
          learnerId: user.uid,
          courseId,
          courseTitle: course.title,
          learnerName: profile?.name || 'Learner',
        });
      } else {
        // Auto-advance to next lesson
        const idx = lessons.findIndex((l) => l.id === currentLesson.id);
        if (idx < lessons.length - 1) setCurrentLesson(lessons[idx + 1]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loading text="Loading course content…" />;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top bar */}
      <div className="bg-white border-b border-slate-200 px-4 py-3 flex items-center gap-4">
        <Link href="/my-courses" className="text-slate-500 hover:text-indigo-600 text-sm">← My Courses</Link>
        <div className="flex-1">
          <p className="text-sm font-semibold text-slate-800 truncate">{course?.title}</p>
        </div>
        <div className="w-32 hidden md:block">
          <ProgressBar percent={progress} />
        </div>
      </div>

      {/* 100% — show completion banner */}
      {completed && (
        <div className="bg-emerald-600 text-white text-center py-3 text-sm font-medium flex items-center justify-center gap-2">
          <Trophy className="w-4 h-4" />
          Course Completed! 🎉
          <Link href={`/certificate/${courseId}`} className="ml-3 bg-white text-emerald-700 font-semibold px-3 py-1 rounded-lg text-xs hover:bg-emerald-50 transition-colors">
            View Certificate
          </Link>
        </div>
      )}

      <div className="max-w-6xl mx-auto flex flex-col md:flex-row h-full">
        {/* Sidebar — lesson list */}
        <aside className="w-full md:w-72 bg-white border-b md:border-b-0 md:border-r border-slate-200 flex flex-col">
          <div className="p-4 border-b border-slate-100">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Course Content</p>
            <p className="text-xs text-slate-400 mt-1">{completedIds.size} / {lessons.length} lessons completed</p>
          </div>
          <div className="flex flex-col overflow-y-auto">
            {lessons.map((lesson, i) => {
              const done = completedIds.has(lesson.id);
              const active = currentLesson?.id === lesson.id;
              return (
                <button
                  key={lesson.id}
                  onClick={() => setCurrentLesson(lesson)}
                  className={`flex items-center gap-3 px-4 py-3 text-left text-sm border-b border-slate-100 transition-colors ${
                    active ? 'bg-indigo-50 border-l-4 border-l-indigo-600' : 'hover:bg-slate-50'
                  }`}
                >
                  {done ? (
                    <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-300 flex-shrink-0" />
                  )}
                  <span className={`flex-1 leading-snug ${done ? 'text-slate-400 line-through' : 'text-slate-700'} ${active ? 'font-medium text-indigo-700 no-underline' : ''}`}>
                    {i + 1}. {lesson.title}
                  </span>
                  <span className="text-xs text-slate-400">{lesson.duration}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Main — lesson content */}
        <main className="flex-1 p-6 md:p-10">
          {!currentLesson ? (
            <div className="flex flex-col items-center justify-center h-48 text-slate-400">
              <BookOpen className="w-10 h-10 mb-3" />
              <p>Select a lesson to begin</p>
            </div>
          ) : (
            <div className="max-w-2xl">
              <p className="text-xs text-indigo-600 font-semibold uppercase tracking-wide mb-2">
                Lesson {lessons.findIndex((l) => l.id === currentLesson.id) + 1} of {lessons.length}
              </p>
              <h2 className="text-2xl font-bold text-slate-800 mb-1">{currentLesson.title}</h2>
              <p className="text-slate-400 text-sm mb-6">{currentLesson.duration}</p>
              <div className="prose prose-slate max-w-none text-slate-700 leading-relaxed text-sm whitespace-pre-line mb-8 bg-white p-6 rounded-2xl border border-slate-200">
                {currentLesson.content}
              </div>

              {completedIds.has(currentLesson.id) ? (
                <div className="flex items-center gap-2 text-emerald-600 font-medium text-sm">
                  <CheckCircle className="w-5 h-5" /> Lesson completed
                </div>
              ) : (
                <button
                  onClick={handleMarkComplete}
                  disabled={saving}
                  className="flex items-center gap-2 bg-indigo-600 text-white font-semibold px-6 py-3 rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-60"
                >
                  <CheckCircle className="w-4 h-4" />
                  {saving ? 'Saving…' : 'Mark Lesson Complete'}
                </button>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default function LearnPage() {
  return (
    <ProtectedRoute requiredRole="learner">
      <LearningContent />
    </ProtectedRoute>
  );
}
