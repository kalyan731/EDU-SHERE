'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getCourses } from './lib/courses';
import CourseCard from './components/CourseCard';
import { BookOpen, Users, Award, Zap, Globe, TrendingUp } from 'lucide-react';

const CATEGORIES = [
  { name: 'Web Development', icon: '🌐', color: 'bg-blue-50 text-blue-700 border-blue-200' },
  { name: 'Programming', icon: '💻', color: 'bg-violet-50 text-violet-700 border-violet-200' },
  { name: 'Data Science', icon: '📊', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  { name: 'Design', icon: '🎨', color: 'bg-pink-50 text-pink-700 border-pink-200' },
  { name: 'AI/ML', icon: '🤖', color: 'bg-amber-50 text-amber-700 border-amber-200' },
  { name: 'Cyber Security', icon: '🔐', color: 'bg-red-50 text-red-700 border-red-200' },
];

const BENEFITS = [
  { icon: <BookOpen className="w-6 h-6 text-indigo-600" />, title: 'Expert-Led Courses', desc: 'Learn from industry professionals with real-world experience.' },
  { icon: <Zap className="w-6 h-6 text-indigo-600" />, title: 'Learn at Your Pace', desc: 'Start, pause, and resume any time. Progress is always saved.' },
  { icon: <Award className="w-6 h-6 text-indigo-600" />, title: 'Earn Certificates', desc: 'Receive verified certificates upon course completion.' },
  { icon: <Globe className="w-6 h-6 text-indigo-600" />, title: 'Any Device', desc: 'Learn on desktop, tablet, or mobile — wherever you are.' },
  { icon: <Users className="w-6 h-6 text-indigo-600" />, title: 'Growing Community', desc: 'Join thousands of learners building their futures.' },
  { icon: <TrendingUp className="w-6 h-6 text-indigo-600" />, title: 'Track Progress', desc: 'Visual dashboards keep you motivated and on track.' },
];

export default function Home() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCourses()
      .then((data) => setCourses(data.slice(0, 3)))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-700 text-white py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 leading-tight">
            Learn Skills.<br />Build Your Future.
          </h1>
          <p className="text-indigo-200 text-lg md:text-xl mb-8 max-w-2xl mx-auto">
            Discover expert-led courses and learn at your own pace. From beginner to advanced — EduSphere has a path for you.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link
              href="/courses"
              className="bg-white text-indigo-700 font-semibold px-6 py-3 rounded-xl hover:bg-indigo-50 transition-colors"
            >
              Explore Courses
            </Link>
            <Link
              href="/signup"
              className="bg-indigo-500 text-white font-semibold px-6 py-3 rounded-xl border border-indigo-400 hover:bg-indigo-400 transition-colors"
            >
              Start Learning
            </Link>
          </div>
          <div className="flex flex-wrap gap-8 justify-center mt-12 text-indigo-200 text-sm">
            <span><strong className="text-white text-2xl block">1000+</strong> Students</span>
            <span><strong className="text-white text-2xl block">50+</strong> Courses</span>
            <span><strong className="text-white text-2xl block">20+</strong> Instructors</span>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-14 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold text-slate-800 mb-2 text-center">Browse by Category</h2>
          <p className="text-slate-500 text-center mb-8">Find courses in your area of interest</p>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.name}
                href={`/courses?category=${encodeURIComponent(cat.name)}`}
                className={`flex flex-col items-center gap-2 p-4 rounded-xl border text-sm font-medium hover:shadow-sm transition-shadow ${cat.color}`}
              >
                <span className="text-2xl">{cat.icon}</span>
                <span className="text-center leading-tight">{cat.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Courses */}
      <section className="py-14 px-4 bg-slate-50">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-slate-800">Featured Courses</h2>
              <p className="text-slate-500 text-sm mt-1">Handpicked courses to get you started</p>
            </div>
            <Link href="/courses" className="text-indigo-600 text-sm font-medium hover:underline">
              View all →
            </Link>
          </div>
          {loading ? (
            <p className="text-slate-400 text-center py-8">Loading courses…</p>
          ) : courses.length === 0 ? (
            <p className="text-slate-400 text-center py-8">No courses yet. Check back soon!</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Why EduSphere */}
      <section className="py-14 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold text-slate-800 mb-2 text-center">Why EduSphere?</h2>
          <p className="text-slate-500 text-center mb-10">Everything you need to learn effectively</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {BENEFITS.map((b) => (
              <div key={b.title} className="flex gap-4 p-5 rounded-xl border border-slate-200">
                <div className="mt-0.5">{b.icon}</div>
                <div>
                  <h3 className="font-semibold text-slate-800 text-sm mb-1">{b.title}</h3>
                  <p className="text-slate-500 text-sm">{b.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-14 px-4 bg-indigo-600 text-white text-center">
        <h2 className="text-2xl font-bold mb-3">Ready to start learning?</h2>
        <p className="text-indigo-200 mb-6">Join thousands of learners already building their futures on EduSphere.</p>
        <Link
          href="/signup"
          className="inline-block bg-white text-indigo-700 font-semibold px-8 py-3 rounded-xl hover:bg-indigo-50 transition-colors"
        >
          Create Free Account
        </Link>
      </section>
    </div>
  );
}
