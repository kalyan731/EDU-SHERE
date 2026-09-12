'use client';

import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import ProtectedRoute from '../components/ProtectedRoute';
import Loading from '../components/Loading';
import { User, Mail, Shield, Calendar } from 'lucide-react';

function ProfileContent() {
  const { user, profile, loading } = useAuth();
  const [copied, setCopied] = useState(false);

  if (loading) return <Loading text="Loading profile…" />;

  const handleCopyUid = () => {
    navigator.clipboard.writeText(user?.uid || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const roleLabel = profile?.role === 'instructor' ? 'Instructor' : 'Learner';
  const roleBg = profile?.role === 'instructor'
    ? 'bg-violet-100 text-violet-700'
    : 'bg-indigo-100 text-indigo-700';

  const joinedAt = profile?.createdAt?.toDate
    ? profile.createdAt.toDate().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    : null;

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-slate-800 mb-8">My Profile</h1>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Avatar strip */}
        <div className="bg-indigo-600 h-24 relative" />
        <div className="px-6 pb-6">
          <div className="w-20 h-20 rounded-full bg-white border-4 border-white shadow-md -mt-10 mb-4 flex items-center justify-center bg-indigo-100">
            <span className="text-3xl font-bold text-indigo-600 select-none">
              {(profile?.name || user?.email || 'U')[0].toUpperCase()}
            </span>
          </div>

          <div className="flex items-center gap-3 mb-1">
            <h2 className="text-xl font-bold text-slate-800">{profile?.name || 'Anonymous'}</h2>
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${roleBg}`}>{roleLabel}</span>
          </div>

          <p className="text-slate-500 text-sm mb-6">{user?.email}</p>

          <dl className="flex flex-col gap-4">
            <div className="flex items-start gap-3">
              <User className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
              <div>
                <dt className="text-xs text-slate-400 font-medium uppercase tracking-wide mb-0.5">Full name</dt>
                <dd className="text-sm text-slate-700">{profile?.name || '—'}</dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
              <div>
                <dt className="text-xs text-slate-400 font-medium uppercase tracking-wide mb-0.5">Email</dt>
                <dd className="text-sm text-slate-700">{user?.email || '—'}</dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Shield className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
              <div>
                <dt className="text-xs text-slate-400 font-medium uppercase tracking-wide mb-0.5">Role</dt>
                <dd className="text-sm text-slate-700">{roleLabel}</dd>
              </div>
            </div>

            {joinedAt && (
              <div className="flex items-start gap-3">
                <Calendar className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                <div>
                  <dt className="text-xs text-slate-400 font-medium uppercase tracking-wide mb-0.5">Member since</dt>
                  <dd className="text-sm text-slate-700">{joinedAt}</dd>
                </div>
              </div>
            )}
          </dl>
        </div>
      </div>

      <p className="text-center text-xs text-slate-400 mt-6">
        To update your name or email, please contact support.
      </p>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <ProfileContent />
    </ProtectedRoute>
  );
}
