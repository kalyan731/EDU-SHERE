'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import { getCertificate, saveCertificate } from '../../lib/progress';
import { getCourse } from '../../lib/courses';
import { getEnrollment } from '../../lib/enrollments';
import ProtectedRoute from '../../components/ProtectedRoute';
import Loading from '../../components/Loading';
import { Trophy, GraduationCap, CheckCircle, Award } from 'lucide-react';

function CertificateContent() {
  const { courseId } = useParams();
  const router = useRouter();
  const { user, profile } = useAuth();

  const [cert, setCert] = useState(null);
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    async function load() {
      const [c, e] = await Promise.all([
        getCourse(courseId),
        getEnrollment(user.uid, courseId),
      ]);

      if (!c) { router.push('/my-courses'); return; }
      if (!e || !e.completed) {
        setError('You have not completed this course yet.');
        setLoading(false);
        return;
      }

      setCourse(c);

      // Ensure certificate is saved (idempotent)
      await saveCertificate({
        learnerId: user.uid,
        courseId,
        courseTitle: c.title,
        learnerName: profile?.name || 'Learner',
      });

      const certificate = await getCertificate(user.uid, courseId);
      setCert(certificate);
      setLoading(false);
    }
    load().catch(() => { setError('Failed to load certificate.'); setLoading(false); });
  }, [user, courseId, profile, router]);

  if (loading) return <Loading text="Loading certificate…" />;

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4 text-center px-4">
        <Trophy className="w-12 h-12 text-slate-300" />
        <p className="text-slate-600">{error}</p>
        <Link href="/my-courses" className="text-indigo-600 font-medium hover:underline text-sm">← My Courses</Link>
      </div>
    );
  }

  const completedDate = cert?.completedAt?.toDate
    ? cert.completedAt.toDate().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    : new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  const learnerName = cert?.learnerName || profile?.name || 'Learner';
  const courseTitle = cert?.courseTitle || course?.title || '';

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-emerald-50 flex flex-col items-center justify-center px-4 py-12">
      {/* Back link */}
      <div className="w-full max-w-3xl mb-6">
        <Link href="/my-courses" className="text-slate-500 text-sm hover:text-indigo-600">← My Courses</Link>
      </div>

      {/* Certificate card */}
      <div className="w-full max-w-3xl bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden print:shadow-none">
        {/* Header band */}
        <div className="bg-indigo-600 px-8 py-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
            <GraduationCap className="w-7 h-7 text-white" />
          </div>
          <div>
            <p className="text-indigo-200 text-xs font-semibold uppercase tracking-widest">EduSphere</p>
            <p className="text-white font-bold text-lg leading-tight">Certificate of Completion</p>
          </div>
          <div className="ml-auto">
            <Trophy className="w-10 h-10 text-yellow-300" />
          </div>
        </div>

        {/* Body */}
        <div className="px-8 py-10 text-center">
          <p className="text-slate-500 text-sm mb-3">This certifies that</p>
          <h2 className="text-3xl md:text-4xl font-bold text-slate-800 mb-3 tracking-tight">{learnerName}</h2>

          <div className="w-16 h-0.5 bg-indigo-300 mx-auto mb-4" />

          <p className="text-slate-500 text-sm mb-2">has successfully completed</p>
          <h3 className="text-xl md:text-2xl font-semibold text-indigo-700 mb-6 px-4">{courseTitle}</h3>

          <div className="flex items-center justify-center gap-2 text-emerald-600 text-sm font-medium mb-8">
            <CheckCircle className="w-4 h-4" /> All lessons completed
          </div>

          {/* Decorative divider */}
          <div className="flex items-center gap-3 mb-8">
            <div className="flex-1 h-px bg-slate-200" />
            <Award className="w-4 h-4 text-slate-300" />
            <div className="flex-1 h-px bg-slate-200" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-center">
            <div>
              <p className="text-xs text-slate-400 uppercase tracking-wide mb-1">Issued by</p>
              <p className="font-semibold text-slate-700">{course?.instructorName || 'EduSphere'}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400 uppercase tracking-wide mb-1">Date</p>
              <p className="font-semibold text-slate-700">{completedDate}</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 border-t border-slate-200 px-8 py-4 flex items-center justify-between gap-4 flex-wrap">
          <p className="text-xs text-slate-400">EduSphere — Learn Skills. Build Your Future.</p>
          {cert?.id && (
            <p className="text-xs text-slate-400 font-mono">ID: {cert.id.slice(0, 12)}…</p>
          )}
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex gap-3 mt-6">
        <button
          onClick={() => window.print()}
          className="flex items-center gap-2 text-sm font-semibold text-slate-600 border border-slate-300 px-5 py-2.5 rounded-xl hover:bg-slate-50 transition-colors"
        >
          🖨️ Print / Save PDF
        </button>
        <Link
          href="/courses"
          className="flex items-center gap-2 text-sm font-semibold bg-indigo-600 text-white px-5 py-2.5 rounded-xl hover:bg-indigo-700 transition-colors"
        >
          Explore More Courses
        </Link>
      </div>
    </div>
  );
}

export default function CertificatePage() {
  return (
    <ProtectedRoute requiredRole="learner">
      <CertificateContent />
    </ProtectedRoute>
  );
}
