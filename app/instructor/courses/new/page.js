'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../../context/AuthContext';
import { createCourse } from '../../../lib/courses';
import ProtectedRoute from '../../../components/ProtectedRoute';

const CATEGORIES = ['Web Development', 'Programming', 'Data Science', 'Design', 'AI/ML', 'Cloud Computing', 'Cyber Security', 'Other'];
const DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced'];

function CreateCourseContent() {
  const { user, profile } = useAuth();
  const router = useRouter();

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: CATEGORIES[0],
    difficulty: DIFFICULTIES[0],
    duration: '',
    imageUrl: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim()) {
      setError('Title and description are required.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const id = await createCourse({
        ...form,
        instructorId: user.uid,
        instructorName: profile?.name || 'Instructor',
        lessonCount: 0,
      });
      router.push(`/instructor/courses/${id}/lessons`);
    } catch (err) {
      console.error(err);
      setError('Failed to create course. Please try again.');
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="mb-8">
        <Link href="/instructor" className="text-slate-500 text-sm hover:text-indigo-600">← Dashboard</Link>
        <h1 className="text-2xl font-bold text-slate-800 mt-2">Create New Course</h1>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3 mb-5">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Course Title <span className="text-red-500">*</span></label>
            <input
              type="text"
              value={form.title}
              onChange={set('title')}
              required
              placeholder="e.g. Complete React Developer Bootcamp"
              className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Description <span className="text-red-500">*</span></label>
            <textarea
              value={form.description}
              onChange={set('description')}
              required
              rows={4}
              placeholder="What will learners gain from this course?"
              className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
              <select
                value={form.category}
                onChange={set('category')}
                className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              >
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Difficulty</label>
              <select
                value={form.difficulty}
                onChange={set('difficulty')}
                className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              >
                {DIFFICULTIES.map((d) => <option key={d}>{d}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Total Duration</label>
            <input
              type="text"
              value={form.duration}
              onChange={set('duration')}
              placeholder="e.g. 6 hours"
              className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Cover Image URL</label>
            <input
              type="url"
              value={form.imageUrl}
              onChange={set('imageUrl')}
              placeholder="https://images.unsplash.com/…"
              className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <p className="text-xs text-slate-400 mt-1">Leave blank to use the default placeholder image.</p>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 bg-indigo-600 text-white font-semibold py-2.5 rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-60"
            >
              {saving ? 'Creating…' : 'Create Course & Add Lessons'}
            </button>
            <Link
              href="/instructor"
              className="px-5 py-2.5 border border-slate-300 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function NewCoursePage() {
  return (
    <ProtectedRoute requiredRole="instructor">
      <CreateCourseContent />
    </ProtectedRoute>
  );
}
