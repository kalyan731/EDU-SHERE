'use client';

import { useState } from 'react';
import Link from 'next/link';
import { resetPassword } from '../lib/auth';
import { GraduationCap, CheckCircle } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await resetPassword(email);
      setSent(true);
    } catch (err) {
      setError(err.code === 'auth/user-not-found' ? 'No account found with this email.' : 'Failed to send reset email. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-12">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 w-full max-w-md p-8">
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 bg-indigo-600 rounded-full flex items-center justify-center mb-3">
            <GraduationCap className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">Reset password</h1>
          <p className="text-slate-500 text-sm mt-1">We&apos;ll email you a reset link</p>
        </div>

        {sent ? (
          <div className="flex flex-col items-center gap-4 py-4">
            <CheckCircle className="w-12 h-12 text-emerald-500" />
            <p className="text-slate-700 font-medium text-center">Password reset email sent.</p>
            <p className="text-slate-500 text-sm text-center">Check your inbox at <strong>{email}</strong> and follow the link to reset your password.</p>
            <Link href="/login" className="mt-2 text-indigo-600 font-medium hover:underline text-sm">Back to Login</Link>
          </div>
        ) : (
          <>
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3 mb-5">
                {error}
              </div>
            )}
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="you@example.com"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-indigo-600 text-white font-semibold py-2.5 rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-60"
              >
                {loading ? 'Sending…' : 'Send Reset Email'}
              </button>
            </form>
            <p className="text-center text-sm text-slate-500 mt-6">
              Remembered it?{' '}
              <Link href="/login" className="text-indigo-600 font-medium hover:underline">Back to Login</Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
