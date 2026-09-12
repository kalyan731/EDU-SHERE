'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../../../context/AuthContext';
import { getCourse, updateCourse, deleteCourse } from '../../../../lib/courses';
import ProtectedRoute from '../../../../components/ProtectedRoute';
import Loading from '../../../../components/Loading';

const CATEGORIES = ['Web Development', 'Programming', 'Data Science', 'Design', 'AI/ML', 'Cloud Computing', 'Cyber Security', 'Other'];
const DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced'];

function EditCourseContent() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();

  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!user) return;
    getCourse(id).then((c) => {
      if (!c) { router.push('/instructor'); return; }
      if (c.instructorId !== user.uid) { router.push('/instructor'); return; }
      setForm({
        title: c.title || '',
        description: c.description || '',
        category: c.category || CATEGORIES[0],
        difficulty: c.difficulty || DIFFICULTIES[0],
        duration: c.duration || '',
        imageUrl: c.imageUrl || '',
      });
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [id, user, router]);

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) { setError('Title is required.'); return; }
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await updateCourse(id, form);
      setSuccess('Course updated successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error(err);
      setError('Failed to update. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteCourse(id);
      router.push('/instructor');
    } catch (err) {
      console.error(err);
      setError('Failed to delete course.');
      setDeleting(false);
    }
  };

  if (loading) return <Loading text="Loading course…" />;
  if (!form) return null;

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="mb-8">
        <Link href="/instructor" className="text-slate-500 text-sm hover:text-indigo-600">← Dashboard</Link>
        <h1 className="text-2xl font-bold text-slate-800 mt-2">Edit Course</h1>
      </div>

      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm rounded-lg px-4 py-3 mb-5">
          {success}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3 mb-5">
            {error}
          </div>
        )}
        <form onSubmit={handleSave} className="flex flex-col gap-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Course Title <span className="text-red-500">*</span></label>
            <input
              type="text"
              value={form.title}
              onChange={set('title')}
              required
              className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
            <textarea
              value={form.description}
              onChange={set('description')}
              rows={4}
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
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 bg-indigo-600 text-white font-semibold py-2.5 rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
            <Link
              href={`/instructor/courses/${id}/lessons`}
              className="px-5 py-2.5 border border-slate-300 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
            >
              Manage Lessons
            </Link>
          </div>
        </form>
      </div>

      {/* Danger zone */}
      <div className="mt-8 bg-white rounded-2xl border border-red-200 p-6">
        <h2 className="text-sm font-semibold text-red-600 mb-1">Danger Zone</h2>
        <p className="text-slate-500 text-xs mb-4">Permanently delete this course. This action cannot be undone.</p>
        {confirmDelete ? (
          <div className="flex items-center gap-3">
            <p className="text-sm text-slate-700 flex-1">Are you sure?</p>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="bg-red-600 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-60"
            >
              {deleting ? 'Deleting…' : 'Yes, Delete'}
            </button>
            <button
              onClick={() => setConfirmDelete(false)}
              className="text-sm text-slate-500 hover:text-slate-700"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            onClick={() => setConfirmDelete(true)}
            className="text-sm font-semibold text-red-600 border border-red-300 px-4 py-2 rounded-lg hover:bg-red-50 transition-colors"
          >
            Delete Course
          </button>
        )}
      </div>
    </div>
  );
}

export default function EditCoursePage() {
  return (
    <ProtectedRoute requiredRole="instructor">
      <EditCourseContent />
    </ProtectedRoute>
  );
}
