import { Trash2, XCircle } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import {
  getCourseName,
  getInstructorName,
  getStudentName,
  translations,
} from '../i18n/translations';
import { AcademicData, Lang } from '../types/academic';

interface OfferingsViewProps {
  data: AcademicData;
  lang: Lang;
  onCreateOffering: (
    courseId: string,
    instructorId: string,
    section: string
  ) => void;
  onEnrollStudent: (studentId: string, offeringId: string) => void;
  onRemoveEnrollment: (enrollmentId: string) => void;
  onDeleteOffering: (offeringId: string) => void;
}

export function OfferingsView({
  data,
  lang,
  onCreateOffering,
  onEnrollStudent,
  onRemoveEnrollment,
  onDeleteOffering,
}: OfferingsViewProps) {
  const t = translations[lang];
  const { courses, instructors, students, offerings, enrollments } = data;

  const [courseId, setCourseId] = useState(courses[0]?.id ?? '');
  const [instructorId, setInstructorId] = useState(instructors[0]?.id ?? '');
  const [section, setSection] = useState('S1');

  const [studentId, setStudentId] = useState(students[0]?.id ?? '');
  const [offeringId, setOfferingId] = useState(offerings[0]?.id ?? '');

  useEffect(() => {
    if (!courses.some((c) => c.id === courseId)) {
      setCourseId(courses[0]?.id ?? '');
    }
  }, [courses, courseId]);

  useEffect(() => {
    if (!instructors.some((i) => i.id === instructorId)) {
      setInstructorId(instructors[0]?.id ?? '');
    }
  }, [instructors, instructorId]);

  useEffect(() => {
    if (!students.some((s) => s.id === studentId)) {
      setStudentId(students[0]?.id ?? '');
    }
  }, [students, studentId]);

  useEffect(() => {
    if (!offerings.some((o) => o.id === offeringId)) {
      setOfferingId(offerings[0]?.id ?? '');
    }
  }, [offerings, offeringId]);

  const handleAssignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseId || !instructorId || !section.trim()) return;
    onCreateOffering(courseId, instructorId, section.trim().toUpperCase());
  };

  const handleEnrollSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId || !offeringId) return;
    onEnrollStudent(studentId, offeringId);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Form 1: Assign Course to Faculty Member */}
        <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
          <h2 className="mb-4 text-sm font-bold text-slate-900">
            {t.sec_assign_instructor}
          </h2>
          <form onSubmit={handleAssignSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="assign-course"
                className="mb-1.5 block text-xs font-bold text-slate-600"
              >
                {t.select_course}
              </label>
              <select
                id="assign-course"
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                required
                className="w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20"
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} — {getCourseName(c, lang)}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label
                  htmlFor="assign-instructor"
                  className="mb-1.5 block text-xs font-bold text-slate-600"
                >
                  {t.select_instructor}
                </label>
                <select
                  id="assign-instructor"
                  value={instructorId}
                  onChange={(e) => setInstructorId(e.target.value)}
                  required
                  className="w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20"
                >
                  {instructors.map((i) => (
                    <option key={i.id} value={i.id}>
                      {getInstructorName(i, lang)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="assign-section"
                  className="mb-1.5 block text-xs font-bold text-slate-600"
                >
                  {t.section_code}
                </label>
                <input
                  id="assign-section"
                  type="text"
                  value={section}
                  onChange={(e) => setSection(e.target.value)}
                  required
                  maxLength={10}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm uppercase text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={courses.length === 0 || instructors.length === 0}
              className="min-h-[42px] w-full whitespace-nowrap rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {t.btn_create_offering}
            </button>
          </form>
        </section>

        {/* Form 2: Enroll Student */}
        <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
          <h2 className="mb-4 text-sm font-bold text-slate-900">
            {t.sec_enroll_student}
          </h2>
          <form onSubmit={handleEnrollSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="enroll-student"
                className="mb-1.5 block text-xs font-bold text-slate-600"
              >
                {t.select_student}
              </label>
              <select
                id="enroll-student"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                required
                className="w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20"
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.univId} — {getStudentName(s, lang)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="enroll-offering"
                className="mb-1.5 block text-xs font-bold text-slate-600"
              >
                {t.select_offering}
              </label>
              <select
                id="enroll-offering"
                value={offeringId}
                onChange={(e) => setOfferingId(e.target.value)}
                required
                className="w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20"
              >
                {offerings.map((o) => {
                  const c = courses.find((cr) => cr.id === o.courseId);
                  const i = instructors.find((ins) => ins.id === o.instructorId);
                  if (!c || !i) return null;
                  return (
                    <option key={o.id} value={o.id}>
                      {c.code} ({getCourseName(c, lang)}) — [{o.section}]{' '}
                      {getInstructorName(i, lang)}
                    </option>
                  );
                })}
              </select>
            </div>

            <button
              type="submit"
              disabled={students.length === 0 || offerings.length === 0}
              className="min-h-[42px] w-full whitespace-nowrap rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {t.btn_enroll}
            </button>
          </form>
        </section>
      </div>

      {/* Active Offerings List */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 bg-slate-50 px-4 py-4 sm:px-6">
          <h2 className="text-sm font-bold text-slate-900">
            {t.active_offerings_list}
          </h2>
        </div>

        <div className="divide-y divide-slate-100">
          {offerings.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              {t.no_offerings_yet}
            </div>
          ) : (
            offerings.map((off) => {
              const c = courses.find((cr) => cr.id === off.courseId);
              const i = instructors.find((ins) => ins.id === off.instructorId);
              if (!c || !i) return null;
              const offEnrolls = enrollments.filter(
                (e) => e.offeringId === off.id
              );

              return (
                <div key={off.id} className="p-4 sm:p-6">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="rounded bg-indigo-50 px-2 py-0.5 font-mono text-xs font-bold text-indigo-700">
                        {c.code}
                      </span>
                      <span className="font-bold text-slate-900">
                        {getCourseName(c, lang)}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className="font-mono text-xs font-bold text-slate-700">
                        {t.section_label} {off.section}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className="font-semibold text-indigo-700">
                        {getInstructorName(i, lang)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onDeleteOffering(off.id)}
                      className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>{t.delete_offering}</span>
                    </button>
                  </div>

                  {offEnrolls.length === 0 ? (
                    <p className="text-xs text-slate-400">
                      {t.no_students_in_section}
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {offEnrolls.map((enr) => {
                        const s = students.find((st) => st.id === enr.studentId);
                        if (!s) return null;
                        return (
                          <div
                            key={enr.id}
                            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800"
                          >
                            <span className="font-semibold">
                              {getStudentName(s, lang)}
                            </span>
                            <span className="font-mono tabular-nums text-slate-500">
                              {s.univId}
                            </span>
                            <button
                              type="button"
                              onClick={() => onRemoveEnrollment(enr.id)}
                              title={t.remove_student}
                              aria-label={`${t.remove_student}: ${getStudentName(
                                s,
                                lang
                              )}`}
                              className="p-0.5 text-slate-400 transition-colors hover:text-rose-600"
                            >
                              <XCircle className="h-4 w-4" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
