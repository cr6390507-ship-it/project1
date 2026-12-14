import { Edit3, Search, Trash2, UserPlus } from 'lucide-react';
import React, { useState } from 'react';
import { Modal } from '../components/Modal';
import {
  getInstructorName,
  getStudentName,
  translations,
} from '../i18n/translations';
import { AcademicData, Lang, Student } from '../types/academic';

interface StudentsViewProps {
  data: AcademicData;
  lang: Lang;
  onSaveStudent: (
    payload: Omit<Student, 'id'>,
    editingId?: string
  ) => boolean;
  onDeleteStudent: (studentId: string) => void;
}

export function StudentsView({
  data,
  lang,
  onSaveStudent,
  onDeleteStudent,
}: StudentsViewProps) {
  const t = translations[lang];
  const { students, enrollments, offerings, courses, instructors } = data;

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  const [univId, setUnivId] = useState('');
  const [level, setLevel] = useState(3);
  const [nameAr, setNameAr] = useState('');
  const [nameEn, setNameEn] = useState('');

  const openAddModal = () => {
    setEditingStudent(null);
    setUnivId('');
    setLevel(3);
    setNameAr('');
    setNameEn('');
    setModalOpen(true);
  };

  const openEditModal = (std: Student) => {
    setEditingStudent(std);
    setUnivId(std.univId);
    setLevel(std.level);
    setNameAr(std.nameAr);
    setNameEn(std.nameEn);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = onSaveStudent(
      {
        univId: univId.trim(),
        level: Number(level),
        nameAr: nameAr.trim(),
        nameEn: nameEn.trim(),
      },
      editingStudent?.id
    );
    if (ok) {
      setModalOpen(false);
    }
  };

  const q = search.trim().toLowerCase();
  const filteredStudents = students.filter(
    (std) =>
      q === '' ||
      std.univId.toLowerCase().includes(q) ||
      std.nameAr.toLowerCase().includes(q) ||
      std.nameEn.toLowerCase().includes(q)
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
            placeholder={t.std_search}
            className="w-full rounded-lg border border-slate-300 bg-white py-2.5 ps-9 pe-3.5 text-sm text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-indigo-700"
        >
          <UserPlus className="h-4 w-4 shrink-0" />
          <span>{t.btn_add_student}</span>
        </button>
      </div>

      {/* Mobile card list */}
      <div className="space-y-3 md:hidden">
        {filteredStudents.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            {t.std_empty}
          </div>
        ) : (
          filteredStudents.map((std) => {
            const enrs = enrollments.filter((e) => e.studentId === std.id);
            return (
              <div
                key={std.id}
                className="rounded-xl border border-slate-200 bg-white p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-bold tabular-nums text-slate-700">
                        {std.univId}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className="tabular-nums">
                        {t.level_prefix} {std.level}
                      </span>
                    </div>
                    <h3 className="mt-1 text-sm font-bold text-slate-900">
                      {getStudentName(std, lang)}
                    </h3>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditModal(std)}
                      aria-label={`${t.edit} ${std.univId}`}
                      className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-indigo-50 hover:text-indigo-700"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteStudent(std.id)}
                      aria-label={`${t.delete} ${std.univId}`}
                      className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {enrs.length > 0 && (
                  <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-slate-100 pt-2.5 text-xs text-slate-600">
                    {enrs.map((e) => {
                      const off = offerings.find((o) => o.id === e.offeringId);
                      const c = off
                        ? courses.find((cr) => cr.id === off.courseId)
                        : undefined;
                      const i = off
                        ? instructors.find((ins) => ins.id === off.instructorId)
                        : undefined;
                      if (!c || !i) return null;
                      return (
                        <span key={e.id}>
                          <span className="font-mono font-bold text-emerald-700">
                            {c.code}
                          </span>{' '}
                          <span>({getInstructorName(i, lang)})</span>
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
                <th className="px-6 py-3.5 text-start">{t.std_id}</th>
                <th className="px-6 py-3.5 text-start">{t.std_name}</th>
                <th className="px-6 py-3.5 text-start">{t.std_level}</th>
                <th className="px-6 py-3.5 text-start">
                  {t.std_enrolled_courses}
                </th>
                <th className="px-6 py-3.5 text-end">{t.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-10 text-center text-sm text-slate-500"
                  >
                    {t.std_empty}
                  </td>
                </tr>
              ) : (
                filteredStudents.map((std) => {
                  const enrs = enrollments.filter(
                    (e) => e.studentId === std.id
                  );
                  return (
                    <tr key={std.id} className="hover:bg-slate-50/70">
                      <td className="px-6 py-3.5 font-mono font-semibold tabular-nums text-slate-700">
                        {std.univId}
                      </td>
                      <td className="px-6 py-3.5 font-semibold text-slate-900">
                        {getStudentName(std, lang)}
                      </td>
                      <td className="px-6 py-3.5 text-xs font-medium tabular-nums text-slate-600">
                        {t.level_prefix} {std.level}
                      </td>
                      <td className="px-6 py-3.5">
                        {enrs.length === 0 ? (
                          <span className="text-xs text-slate-400">—</span>
                        ) : (
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-700">
                            {enrs.map((e) => {
                              const off = offerings.find(
                                (o) => o.id === e.offeringId
                              );
                              const c = off
                                ? courses.find((cr) => cr.id === off.courseId)
                                : undefined;
                              const i = off
                                ? instructors.find(
                                    (ins) => ins.id === off.instructorId
                                  )
                                : undefined;
                              if (!c || !i) return null;
                              return (
                                <span key={e.id}>
                                  <span className="font-mono font-bold text-emerald-700">
                                    {c.code}
                                  </span>{' '}
                                  <span className="text-slate-600">
                                    ({getInstructorName(i, lang)})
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
                            onClick={() => openEditModal(std)}
                            aria-label={`${t.edit} ${std.univId}`}
                            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-indigo-50 hover:text-indigo-700"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteStudent(std.id)}
                            aria-label={`${t.delete} ${std.univId}`}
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
        title={editingStudent ? t.edit : t.btn_add_student}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">
                {t.std_id}
              </label>
              <input
                type="text"
                value={univId}
                onChange={(e) => setUnivId(e.target.value)}
                required
                dir="ltr"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 font-mono text-sm tabular-nums outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">
                {t.std_level}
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
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">
              {t.std_name_ar}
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
              {t.std_name_en}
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
