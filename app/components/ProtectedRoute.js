'use client';

import { useAuth } from '../context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Loading from './Loading';

export default function ProtectedRoute({ children, requiredRole }) {
  const { user, profile, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    if (requiredRole && profile?.role !== requiredRole) {
      router.replace('/');
    }
  }, [user, profile, loading, router, requiredRole]);

  if (loading) return <Loading text="Checking access…" />;
  if (!user) return null;
  if (requiredRole && profile?.role !== requiredRole) return null;
  return children;
}
