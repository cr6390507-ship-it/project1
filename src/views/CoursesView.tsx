import { Edit3, Plus, Search, Trash2 } from 'lucide-react';
import React, { useState } from 'react';
import { Modal } from '../components/Modal';
import {
  getCourseName,
  getInstructorName,
  translations,
} from '../i18n/translations';
import { AcademicData, Course, Lang } from '../types/academic';

interface CoursesViewProps {
  data: AcademicData;
  lang: Lang;
  onSaveCourse: (
    payload: Omit<Course, 'id'>,
    editingId?: string
  ) => boolean;
  onDeleteCourse: (courseId: string) => void;
}

export function CoursesView({
  data,
  lang,
  onSaveCourse,
  onDeleteCourse,
}: CoursesViewProps) {
  const t = translations[lang];
  const { courses, instructors, offerings } = data;

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);

  const [code, setCode] = useState('');
  const [credits, setCredits] = useState(3);
  const [nameAr, setNameAr] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [level, setLevel] = useState(3);

  const openAddModal = () => {
    setEditingCourse(null);
    setCode('');
    setCredits(3);
    setNameAr('');
    setNameEn('');
    setLevel(3);
    setModalOpen(true);
  };

  const openEditModal = (course: Course) => {
    setEditingCourse(course);
    setCode(course.code);
    setCredits(course.credits);
    setNameAr(course.nameAr);
    setNameEn(course.nameEn);
    setLevel(course.level);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = onSaveCourse(
      {
        code: code.trim().toUpperCase(),
        credits: Number(credits),
        nameAr: nameAr.trim(),
        nameEn: nameEn.trim(),
        level: Number(level),
      },
      editingCourse?.id
    );
    if (ok) {
      setModalOpen(false);
    }
  };

  const q = search.trim().toLowerCase();
  const filteredCourses = courses.filter(
    (c) =>
      q === '' ||
      c.code.toLowerCase().includes(q) ||
      c.nameAr.toLowerCase().includes(q) ||
      c.nameEn.toLowerCase().includes(q)
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.crs_search}
            className="w-full rounded-lg border border-slate-300 bg-white py-2.5 ps-9 pe-3.5 text-sm text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4 shrink-0" />
          <span>{t.btn_add_course}</span>
        </button>
      </div>

      {/* Mobile card list */}
      <div className="space-y-3 md:hidden">
        {filteredCourses.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            {t.crs_empty}
          </div>
        ) : (
          filteredCourses.map((course) => {
            const courseOfferings = offerings.filter(
              (o) => o.courseId === course.id
            );
            return (
              <div
                key={course.id}
                className="rounded-xl border border-slate-200 bg-white p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-indigo-700">
                        {course.code}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className="text-xs tabular-nums text-slate-500">
                        {course.credits} {t.credits_unit}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className="text-xs tabular-nums text-slate-500">
                        {t.level_prefix} {course.level}
                      </span>
                    </div>
                    <h3 className="mt-1 text-sm font-bold text-slate-900">
                      {getCourseName(course, lang)}
                    </h3>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditModal(course)}
                      aria-label={`${t.edit} ${course.code}`}
                      className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-indigo-50 hover:text-indigo-700"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteCourse(course.id)}
                      aria-label={`${t.delete} ${course.code}`}
                      className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {courseOfferings.length > 0 && (
                  <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-slate-100 pt-2.5 text-xs text-slate-600">
                    {courseOfferings.map((o) => {
                      const ins = instructors.find(
                        (i) => i.id === o.instructorId
                      );
                      if (!ins) return null;
                      return (
                        <span key={o.id}>
                          {getInstructorName(ins, lang)}{' '}
                          <span className="font-mono text-indigo-700">
                            ({o.section})
                          </span>
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Tablet & Desktop table */}
      <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
              <tr>
                <th className="px-6 py-3.5 text-start">{t.crs_code}</th>
                <th className="px-6 py-3.5 text-start">{t.crs_name}</th>
                <th className="px-6 py-3.5 text-start">{t.crs_credits}</th>
                <th className="px-6 py-3.5 text-start">{t.crs_level}</th>
                <th className="px-6 py-3.5 text-start">
                  {t.crs_instructors_assigned}
                </th>
                <th className="px-6 py-3.5 text-end">{t.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCourses.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-10 text-center text-sm text-slate-500"
                  >
                    {t.crs_empty}
                  </td>
                </tr>
              ) : (
                filteredCourses.map((course) => {
                  const courseOfferings = offerings.filter(
                    (o) => o.courseId === course.id
                  );
                  return (
                    <tr key={course.id} className="hover:bg-slate-50/70">
                      <td className="px-6 py-3.5 font-mono font-bold text-indigo-700">
                        {course.code}
                      </td>
                      <td className="px-6 py-3.5 font-semibold text-slate-900">
                        {getCourseName(course, lang)}
                      </td>
                      <td className="px-6 py-3.5 tabular-nums text-slate-600">
                        {course.credits} {t.credits_unit}
                      </td>
                      <td className="px-6 py-3.5 text-xs font-medium tabular-nums text-slate-600">
                        {t.level_prefix} {course.level}
                      </td>
                      <td className="px-6 py-3.5">
                        {courseOfferings.length === 0 ? (
                          <span className="text-xs text-slate-400">—</span>
                        ) : (
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-700">
                            {courseOfferings.map((o) => {
                              const ins = instructors.find(
                                (i) => i.id === o.instructorId
                              );
                              if (!ins) return null;
                              return (
                                <span key={o.id}>
                                  {getInstructorName(ins, lang)}{' '}
                                  <span className="font-mono text-indigo-700">
                                    ({o.section})
                                  </span>
                                </span>
                              );
                            })}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-3.5 text-end">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditModal(course)}
                            aria-label={`${t.edit} ${course.code}`}
                            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-indigo-50 hover:text-indigo-700"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteCourse(course.id)}
                            aria-label={`${t.delete} ${course.code}`}
                            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={modalOpen}
        title={editingCourse ? t.edit : t.btn_add_course}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">
                {t.crs_code}
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 font-mono text-sm uppercase outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">
                {t.crs_credits}
              </label>
              <input
                type="number"
                min={1}
                max={6}
                value={credits}
                onChange={(e) => setCredits(Number(e.target.value))}
                required
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm tabular-nums outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">
              {t.crs_name_ar}
            </label>
            <input
              type="text"
              value={nameAr}
              onChange={(e) => setNameAr(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">
              {t.crs_name_en}
            </label>
            <input
              type="text"
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
              required
              dir="ltr"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">
              {t.crs_level}
            </label>
            <input
              type="number"
              min={1}
              max={10}
              value={level}
              onChange={(e) => setLevel(Number(e.target.value))}
              required
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm tabular-nums outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="whitespace-nowrap rounded-lg bg-indigo-600 px-5 py-2 text-sm font-bold text-white hover:bg-indigo-700"
            >
              {t.save}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
