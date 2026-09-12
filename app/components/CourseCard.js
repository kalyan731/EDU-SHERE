'use client';

import Image from 'next/image';
import Link from 'next/link';
import { BookOpen, Clock, BarChart2, User } from 'lucide-react';

const DIFFICULTY_COLOR = {
  Beginner: 'bg-emerald-100 text-emerald-700',
  Intermediate: 'bg-amber-100 text-amber-700',
  Advanced: 'bg-red-100 text-red-700',
};

export default function CourseCard({ course, onEnroll, enrolling }) {
  const diffColor = DIFFICULTY_COLOR[course.difficulty] || 'bg-slate-100 text-slate-700';

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col hover:shadow-md transition-shadow">
      {/* Image */}
      <div className="relative h-44 w-full bg-slate-100">
        <Image
          src={course.imageUrl || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&q=80'}
          alt={course.title}
          fill
          className="object-cover"
          unoptimized
          onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&q=80'; }}
        />
        {/* Category badge */}
        <span className="absolute top-3 left-3 bg-indigo-600 text-white text-xs font-semibold px-2.5 py-1 rounded-full">
          {course.category}
        </span>
      </div>

      {/* Body */}
      <div className="p-4 flex flex-col flex-1 gap-2">
        <div className="flex items-center gap-2">
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${diffColor}`}>
            {course.difficulty}
          </span>
        </div>

        <h3 className="font-semibold text-slate-800 text-sm leading-snug line-clamp-2">
          {course.title}
        </h3>

        <p className="text-slate-500 text-xs line-clamp-2 flex-1">{course.description}</p>

        <div className="flex items-center gap-1 text-xs text-slate-500">
          <User className="w-3 h-3" />
          <span>{course.instructorName}</span>
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-500">
          <span className="flex items-center gap-1"><BookOpen className="w-3 h-3" />{course.lessonCount ?? '—'} Lessons</span>
          <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{course.duration}</span>
        </div>

        {/* Actions */}
        <div className="flex gap-2 mt-2">
          <Link
            href={`/courses/${course.id}`}
            className="flex-1 text-center text-xs font-medium border border-indigo-600 text-indigo-600 py-2 rounded-lg hover:bg-indigo-50 transition-colors"
          >
            View Course
          </Link>
          {onEnroll && (
            <button
              onClick={() => onEnroll(course)}
              disabled={enrolling}
              className="flex-1 text-center text-xs font-medium bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-60"
            >
              {enrolling ? 'Enrolling…' : 'Enroll'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
