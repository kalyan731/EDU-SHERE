'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../../../context/AuthContext';
import { getCourse, updateCourse } from '../../../../lib/courses';
import { getLessons, addLesson, updateLesson, deleteLesson } from '../../../../lib/lessons';
import ProtectedRoute from '../../../../components/ProtectedRoute';
import Loading from '../../../../components/Loading';
import { PlusCircle, Trash2, Edit, X, Check, GripVertical } from 'lucide-react';

const emptyLesson = { title: '', content: '', duration: '', lessonOrder: 0 };

function ManageLessonsContent() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();

  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // inline editor state
  const [editingId, setEditingId] = useState(null); // null = not editing; 'new' = add form
  const [editForm, setEditForm] = useState(emptyLesson);

  useEffect(() => {
    if (!user) return;
    async function load() {
      const c = await getCourse(id);
      if (!c) { router.push('/instructor'); return; }
      if (c.instructorId !== user.uid) { router.push('/instructor'); return; }
      setCourse(c);
      const l = await getLessons(id);
      setLessons(l);
      setLoading(false);
    }
    load().catch(() => setLoading(false));
  }, [id, user, router]);

  const setField = (field) => (e) => setEditForm((f) => ({ ...f, [field]: e.target.value }));

  const openNew = () => {
    setEditingId('new');
    setEditForm({ ...emptyLesson, lessonOrder: lessons.length + 1 });
    setError('');
  };

  const openEdit = (lesson) => {
    setEditingId(lesson.id);
    setEditForm({
      title: lesson.title || '',
      content: lesson.content || '',
      duration: lesson.duration || '',
      lessonOrder: lesson.lessonOrder || 0,
    });
    setError('');
  };

  const cancelEdit = () => { setEditingId(null); setEditForm(emptyLesson); setError(''); };

  const handleSaveNew = async () => {
    if (!editForm.title.trim()) { setError('Lesson title is required.'); return; }
    setSaving(true);
    setError('');
    try {
      await addLesson({ ...editForm, courseId: id, lessonOrder: lessons.length + 1 });
      const updated = await getLessons(id);
      setLessons(updated);
      await updateCourse(id, { lessonCount: updated.length });
      setEditingId(null);
      setEditForm(emptyLesson);
    } catch (err) {
      console.error(err);
      setError('Failed to add lesson.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveEdit = async () => {
    if (!editForm.title.trim()) { setError('Lesson title is required.'); return; }
    setSaving(true);
    setError('');
    try {
      await updateLesson(editingId, editForm);
      const updated = await getLessons(id);
      setLessons(updated);
      setEditingId(null);
      setEditForm(emptyLesson);
    } catch (err) {
      console.error(err);
      setError('Failed to update lesson.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (lessonId) => {
    if (!confirm('Delete this lesson? This cannot be undone.')) return;
    try {
      await deleteLesson(lessonId);
      const updated = await getLessons(id);
      setLessons(updated);
      await updateCourse(id, { lessonCount: updated.length });
    } catch (err) {
      console.error(err);
      setError('Failed to delete lesson.');
    }
  };

  if (loading) return <Loading text="Loading lessons…" />;

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="mb-8">
        <Link href="/instructor" className="text-slate-500 text-sm hover:text-indigo-600">← Dashboard</Link>
        <div className="flex items-center justify-between mt-2">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Manage Lessons</h1>
            <p className="text-slate-500 text-sm mt-0.5">{course?.title}</p>
          </div>
          <Link
            href={`/instructor/courses/${id}/edit`}
            className="text-xs font-medium text-slate-500 border border-slate-300 px-3 py-1.5 rounded-lg hover:bg-slate-50 transition-colors"
          >
            Edit Course Info
          </Link>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3 mb-5">
          {error}
        </div>
      )}

      {/* Lesson list */}
      <div className="flex flex-col gap-3 mb-6">
        {lessons.length === 0 && editingId !== 'new' && (
          <div className="text-center py-10 text-slate-400 bg-white rounded-2xl border border-slate-200">
            No lessons yet — add your first lesson below.
          </div>
        )}

        {lessons.map((lesson, i) => (
          <div key={lesson.id} className="bg-white rounded-2xl border border-slate-200">
            {editingId === lesson.id ? (
              /* Inline edit form */
              <div className="p-5 flex flex-col gap-4">
                <h3 className="text-sm font-semibold text-slate-700">Edit Lesson {i + 1}</h3>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Title <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    value={editForm.title}
                    onChange={setField('title')}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Duration</label>
                  <input
                    type="text"
                    value={editForm.duration}
                    onChange={setField('duration')}
                    placeholder="e.g. 15 min"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Content</label>
                  <textarea
                    value={editForm.content}
                    onChange={setField('content')}
                    rows={6}
                    placeholder="Write the lesson content here…"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleSaveEdit}
                    disabled={saving}
                    className="flex items-center gap-1.5 bg-indigo-600 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-60"
                  >
                    <Check className="w-3.5 h-3.5" /> {saving ? 'Saving…' : 'Save'}
                  </button>
                  <button
                    onClick={cancelEdit}
                    className="flex items-center gap-1.5 text-sm text-slate-500 border border-slate-300 px-4 py-2 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" /> Cancel
                  </button>
                </div>
              </div>
            ) : (
              /* Collapsed row */
              <div className="flex items-center gap-3 px-5 py-4">
                <span className="w-6 h-6 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 truncate">{lesson.title}</p>
                  {lesson.duration && <p className="text-xs text-slate-400">{lesson.duration}</p>}
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button
                    onClick={() => openEdit(lesson)}
                    className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                    title="Edit lesson"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(lesson.id)}
                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete lesson"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}

        {/* New lesson form */}
        {editingId === 'new' && (
          <div className="bg-white rounded-2xl border border-indigo-200 p-5 flex flex-col gap-4">
            <h3 className="text-sm font-semibold text-slate-700">New Lesson {lessons.length + 1}</h3>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Title <span className="text-red-500">*</span></label>
              <input
                type="text"
                value={editForm.title}
                onChange={setField('title')}
                autoFocus
                placeholder="e.g. Introduction to Variables"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Duration</label>
              <input
                type="text"
                value={editForm.duration}
                onChange={setField('duration')}
                placeholder="e.g. 15 min"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Content</label>
              <textarea
                value={editForm.content}
                onChange={setField('content')}
                rows={6}
                placeholder="Write the lesson content here…"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y"
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleSaveNew}
                disabled={saving}
                className="flex items-center gap-1.5 bg-indigo-600 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-60"
              >
                <Check className="w-3.5 h-3.5" /> {saving ? 'Saving…' : 'Add Lesson'}
              </button>
              <button
                onClick={cancelEdit}
                className="flex items-center gap-1.5 text-sm text-slate-500 border border-slate-300 px-4 py-2 rounded-lg hover:bg-slate-50 transition-colors"
              >
                <X className="w-3.5 h-3.5" /> Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {editingId !== 'new' && (
        <button
          onClick={openNew}
          className="flex items-center gap-2 text-sm font-semibold text-indigo-600 border-2 border-dashed border-indigo-200 w-full py-3 rounded-2xl hover:bg-indigo-50 hover:border-indigo-400 transition-colors justify-center"
        >
          <PlusCircle className="w-4 h-4" /> Add Lesson
        </button>
      )}
    </div>
  );
}

export default function ManageLessonsPage() {
  return (
    <ProtectedRoute requiredRole="instructor">
      <ManageLessonsContent />
    </ProtectedRoute>
  );
}
