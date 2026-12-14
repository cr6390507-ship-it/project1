import { Edit3, Search, Trash2, UserPlus } from 'lucide-react';
import React, { useState } from 'react';
import { Modal } from '../components/Modal';
import {
  getInstructorDegree,
  getInstructorName,
  getInstructorSpec,
  translations,
} from '../i18n/translations';
import { AcademicData, Instructor, Lang } from '../types/academic';

interface InstructorsViewProps {
  data: AcademicData;
  lang: Lang;
  onSaveInstructor: (
    payload: Omit<Instructor, 'id'>,
    editingId?: string
  ) => boolean;
  onDeleteInstructor: (instructorId: string) => void;
}

export function InstructorsView({
  data,
  lang,
  onSaveInstructor,
  onDeleteInstructor,
}: InstructorsViewProps) {
  const t = translations[lang];
  const { instructors, offerings } = data;

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingIns, setEditingIns] = useState<Instructor | null>(null);

  const [nameAr, setNameAr] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [degreeAr, setDegreeAr] = useState('أستاذ مساعد');
  const [degreeEn, setDegreeEn] = useState('Assistant Professor');
  const [email, setEmail] = useState('');
  const [specAr, setSpecAr] = useState('');
  const [specEn, setSpecEn] = useState('');

  const openAddModal = () => {
    setEditingIns(null);
    setNameAr('');
    setNameEn('');
    setDegreeAr('أستاذ مساعد');
    setDegreeEn('Assistant Professor');
    setEmail('');
    setSpecAr('');
    setSpecEn('');
    setModalOpen(true);
  };

  const openEditModal = (ins: Instructor) => {
    setEditingIns(ins);
    setNameAr(ins.nameAr);
    setNameEn(ins.nameEn);
    setDegreeAr(ins.degreeAr);
    setDegreeEn(ins.degreeEn);
    setEmail(ins.email);
    setSpecAr(ins.specAr);
    setSpecEn(ins.specEn);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = onSaveInstructor(
      {
        nameAr: nameAr.trim(),
        nameEn: nameEn.trim(),
        degreeAr: degreeAr.trim(),
        degreeEn: degreeEn.trim(),
        email: email.trim(),
        specAr: specAr.trim(),
        specEn: specEn.trim(),
      },
      editingIns?.id
    );
    if (ok) {
      setModalOpen(false);
    }
  };

  const q = search.trim().toLowerCase();
  const filteredInstructors = instructors.filter(
    (ins) =>
      q === '' ||
      ins.nameAr.toLowerCase().includes(q) ||
      ins.nameEn.toLowerCase().includes(q) ||
      ins.specAr.toLowerCase().includes(q) ||
      ins.specEn.toLowerCase().includes(q) ||
      ins.email.toLowerCase().includes(q)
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
            placeholder={t.ins_search}
            className="w-full rounded-lg border border-slate-300 bg-white py-2.5 ps-9 pe-3.5 text-sm text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-indigo-700"
        >
          <UserPlus className="h-4 w-4 shrink-0" />
          <span>{t.btn_add_instructor}</span>
        </button>
      </div>

      {/* Mobile card list */}
      <div className="space-y-3 md:hidden">
        {filteredInstructors.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            {t.ins_empty}
          </div>
        ) : (
          filteredInstructors.map((ins) => {
            const sectionCount = offerings.filter(
              (o) => o.instructorId === ins.id
            ).length;
            return (
              <div
                key={ins.id}
                className="rounded-xl border border-slate-200 bg-white p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-slate-900">
                      {getInstructorName(ins, lang)}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-semibold text-emerald-700">
                        {getInstructorDegree(ins, lang)}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className="font-mono tabular-nums text-indigo-700">
                        {sectionCount} {t.dash_sections_count}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditModal(ins)}
                      aria-label={`${t.edit} ${getInstructorName(ins, lang)}`}
                      className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-indigo-50 hover:text-indigo-700"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteInstructor(ins.id)}
                      aria-label={`${t.delete} ${getInstructorName(ins, lang)}`}
                      className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-3 space-y-1 border-t border-slate-100 pt-2.5 text-xs text-slate-600">
                  <div>{getInstructorSpec(ins, lang)}</div>
                  <div className="font-mono text-slate-500">{ins.email}</div>
                </div>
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
                <th className="px-6 py-3.5 text-start">{t.ins_name}</th>
                <th className="px-6 py-3.5 text-start">{t.ins_degree}</th>
                <th className="px-6 py-3.5 text-start">{t.ins_spec}</th>
                <th className="px-6 py-3.5 text-start">{t.ins_email}</th>
                <th className="px-6 py-3.5 text-start">
                  {t.ins_courses_count}
                </th>
                <th className="px-6 py-3.5 text-end">{t.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredInstructors.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-10 text-center text-sm text-slate-500"
                  >
                    {t.ins_empty}
                  </td>
                </tr>
              ) : (
                filteredInstructors.map((ins) => {
                  const sectionCount = offerings.filter(
                    (o) => o.instructorId === ins.id
                  ).length;
                  return (
                    <tr key={ins.id} className="hover:bg-slate-50/70">
                      <td className="px-6 py-3.5 font-semibold text-slate-900">
                        {getInstructorName(ins, lang)}
                      </td>
                      <td className="px-6 py-3.5 text-xs font-semibold text-emerald-700">
                        {getInstructorDegree(ins, lang)}
                      </td>
                      <td className="px-6 py-3.5 text-slate-600">
                        {getInstructorSpec(ins, lang)}
                      </td>
                      <td className="px-6 py-3.5 font-mono text-xs text-slate-500">
                        {ins.email}
                      </td>
                      <td className="px-6 py-3.5 font-mono font-bold tabular-nums text-indigo-700">
                        {sectionCount}
                      </td>
                      <td className="px-6 py-3.5 text-end">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditModal(ins)}
                            aria-label={`${t.edit} ${getInstructorName(
                              ins,
                              lang
                            )}`}
                            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-indigo-50 hover:text-indigo-700"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteInstructor(ins.id)}
                            aria-label={`${t.delete} ${getInstructorName(
                              ins,
                              lang
                            )}`}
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
        title={editingIns ? t.edit : t.btn_add_instructor}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">
                {t.ins_name_ar}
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
                {t.ins_name_en}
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
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">
                {t.ins_degree_ar}
              </label>
              <input
                type="text"
                value={degreeAr}
                onChange={(e) => setDegreeAr(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">
                {t.ins_degree_en}
              </label>
              <input
                type="text"
                value={degreeEn}
                onChange={(e) => setDegreeEn(e.target.value)}
                required
                dir="ltr"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">
              {t.ins_email}
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              dir="ltr"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">
                {t.ins_spec_ar}
              </label>
              <input
                type="text"
                value={specAr}
                onChange={(e) => setSpecAr(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">
                {t.ins_spec_en}
              </label>
              <input
                type="text"
                value={specEn}
                onChange={(e) => setSpecEn(e.target.value)}
                required
                dir="ltr"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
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
