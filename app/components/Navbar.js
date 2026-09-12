'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { BookOpen, Menu, X, GraduationCap } from 'lucide-react';

export default function Navbar() {
  const { user, profile, logout } = useAuth();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    router.push('/');
    setMenuOpen(false);
  };

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 font-bold text-xl text-indigo-600">
            <GraduationCap className="w-7 h-7" />
            EduSphere
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link href="/" className="text-slate-600 hover:text-indigo-600 text-sm font-medium transition-colors">
              Home
            </Link>
            <Link href="/courses" className="text-slate-600 hover:text-indigo-600 text-sm font-medium transition-colors">
              Courses
            </Link>
            {user && profile?.role === 'learner' && (
              <Link href="/my-courses" className="text-slate-600 hover:text-indigo-600 text-sm font-medium transition-colors">
                My Courses
              </Link>
            )}
            {user && profile?.role === 'instructor' && (
              <Link href="/instructor" className="text-slate-600 hover:text-indigo-600 text-sm font-medium transition-colors">
                Dashboard
              </Link>
            )}
            {user ? (
              <>
                <Link href="/profile" className="text-slate-600 hover:text-indigo-600 text-sm font-medium transition-colors">
                  Profile
                </Link>
                <button
                  onClick={handleLogout}
                  className="bg-indigo-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="text-slate-600 hover:text-indigo-600 text-sm font-medium transition-colors">
                  Login
                </Link>
                <Link
                  href="/signup"
                  className="bg-indigo-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden p-2 text-slate-600"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 flex flex-col gap-3">
          <Link href="/" onClick={() => setMenuOpen(false)} className="text-slate-700 text-sm font-medium">Home</Link>
          <Link href="/courses" onClick={() => setMenuOpen(false)} className="text-slate-700 text-sm font-medium">Courses</Link>
          {user && profile?.role === 'learner' && (
            <Link href="/my-courses" onClick={() => setMenuOpen(false)} className="text-slate-700 text-sm font-medium">My Courses</Link>
          )}
          {user && profile?.role === 'instructor' && (
            <Link href="/instructor" onClick={() => setMenuOpen(false)} className="text-slate-700 text-sm font-medium">Dashboard</Link>
          )}
          {user ? (
            <>
              <Link href="/profile" onClick={() => setMenuOpen(false)} className="text-slate-700 text-sm font-medium">Profile</Link>
              <button onClick={handleLogout} className="text-left text-red-600 text-sm font-medium">Logout</button>
            </>
          ) : (
            <>
              <Link href="/login" onClick={() => setMenuOpen(false)} className="text-slate-700 text-sm font-medium">Login</Link>
              <Link href="/signup" onClick={() => setMenuOpen(false)} className="text-slate-700 text-sm font-medium">Sign Up</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
