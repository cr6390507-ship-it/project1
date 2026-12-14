import { Download, Printer, RotateCcw, SearchX, UserCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  getCourseName,
  getInstructorDegree,
  getInstructorName,
  getStudentName,
  translations,
} from '../i18n/translations';
import { AcademicData, Lang } from '../types/academic';

interface ReportsViewProps {
  data: AcademicData;
  lang: Lang;
  initialCourseFilter?: string;
  onTriggerPrint: () => void;
}

export function ReportsView({
  data,
  lang,
  initialCourseFilter = 'all',
  onTriggerPrint,
}: ReportsViewProps) {
  const [filterCourse, setFilterCourse] = useState<string>(initialCourseFilter);
  const [filterInstructor, setFilterInstructor] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    setFilterCourse(initialCourseFilter);
  }, [initialCourseFilter]);

  const t = translations[lang];
  const { courses, instructors, students, offerings, enrollments } = data;
  const trimmedSearch = searchQuery.trim().toLowerCase();

  const filteredOfferings = offerings.filter((off) => {
    if (filterCourse !== 'all' && off.courseId !== filterCourse) return false;
    if (filterInstructor !== 'all' && off.instructorId !== filterInstructor)
      return false;

    if (trimmedSearch !== '') {
      const hasMatch = enrollments
        .filter((e) => e.offeringId === off.id)
        .some((e) => {
          const student = students.find((s) => s.id === e.studentId);
          return (
            student &&
            (student.univId.toLowerCase().includes(trimmedSearch) ||
              student.nameAr.toLowerCase().includes(trimmedSearch) ||
              student.nameEn.toLowerCase().includes(trimmedSearch))
          );
        });
      if (!hasMatch) return false;
    }

    return true;
  });

  const handleExportCsv = () => {
    const headers =
      lang === 'ar'
        ? [
            'رمز المقرر',
            'اسم المقرر',
            'الشعبة',
            'عضو هيئة التدريس',
            'الرقم الجامعي',
            'اسم الطالب',
            'المستوى الدراسي',
            'تاريخ التسجيل',
          ]
        : [
            'Course Code',
            'Course Title',
            'Section',
            'Instructor',
            'Student ID',
            'Student Name',
            'Level',
            'Enrollment Date',
          ];

    const rows: (string | number)[][] = [headers];

    filteredOfferings.forEach((off) => {
      const course = courses.find((c) => c.id === off.courseId);
      const instructor = instructors.find((i) => i.id === off.instructorId);
      if (!course || !instructor) return;

      let sectionEnrolls = enrollments.filter((e) => e.offeringId === off.id);
      if (trimmedSearch !== '') {
        sectionEnrolls = sectionEnrolls.filter((e) => {
          const student = students.find((s) => s.id === e.studentId);
          return (
            student &&
            (student.univId.toLowerCase().includes(trimmedSearch) ||
              student.nameAr.toLowerCase().includes(trimmedSearch) ||
              student.nameEn.toLowerCase().includes(trimmedSearch))
          );
        });
      }

      sectionEnrolls.forEach((enr) => {
        const student = students.find((s) => s.id === enr.studentId);
        if (!student) return;
        rows.push([
          course.code,
          getCourseName(course, lang),
          off.section,
          getInstructorName(instructor, lang),
          student.univId,
          getStudentName(student, lang),
          student.level,
          enr.date,
        ]);
      });
    });

    const csvContent =
      '\uFEFF' +
      rows
        .map((row) =>
          row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
        )
        .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `IT_Department_Roster_${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const hasActiveFilters =
    filterCourse !== 'all' ||
    filterInstructor !== 'all' ||
    trimmedSearch !== '';

  return (
    <div className="space-y-5">
      {/* Filter & Export Toolbar */}
      <div className="no-print space-y-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
          <div>
            <label
              htmlFor="report-course-filter"
              className="mb-1.5 block text-xs font-bold text-slate-600"
            >
              {t.filter_course}
            </label>
            <select
              id="report-course-filter"
              value={filterCourse}
              onChange={(e) => setFilterCourse(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="all">{t.filter_all_courses}</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} - {getCourseName(c, lang)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="report-instructor-filter"
              className="mb-1.5 block text-xs font-bold text-slate-600"
            >
              {t.filter_instructor}
            </label>
            <select
              id="report-instructor-filter"
              value={filterInstructor}
              onChange={(e) => setFilterInstructor(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="all">{t.filter_all_instructors}</option>
              {instructors.map((i) => (
                <option key={i.id} value={i.id}>
                  {getInstructorName(i, lang)}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2 lg:col-span-1">
            <label
              htmlFor="report-student-search"
              className="mb-1.5 block text-xs font-bold text-slate-600"
            >
              {t.nav_students}
            </label>
            <input
              id="report-student-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.filter_search}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex items-center gap-3 text-xs font-medium text-slate-500">
            <span className="tabular-nums">
              {t.showing_sections}: {filteredOfferings.length}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setFilterCourse('all');
                  setFilterInstructor('all');
                  setSearchQuery('');
                }}
                className="inline-flex items-center gap-1 whitespace-nowrap font-semibold text-indigo-600 hover:text-indigo-700"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{t.clear_filters}</span>
              </button>
            )}
          </div>

          <div className="flex w-full items-center gap-2.5 sm:w-auto">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-emerald-700 sm:flex-initial"
            >
              <Download className="h-4 w-4 shrink-0" />
              <span>{t.btn_export_csv}</span>
            </button>
            <button
              type="button"
              onClick={onTriggerPrint}
              className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-slate-900 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-slate-800 sm:flex-initial"
            >
              <Printer className="h-4 w-4 shrink-0" />
              <span>{t.btn_print}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Section Rosters */}
      <div className="space-y-5">
        {filteredOfferings.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-slate-500">
            <SearchX className="mx-auto mb-3 h-10 w-10 text-slate-300" />
            <p className="text-sm font-semibold">{t.no_matching_sections}</p>
          </div>
        ) : (
          filteredOfferings.map((off) => {
            const course = courses.find((c) => c.id === off.courseId);
            const instructor = instructors.find(
              (i) => i.id === off.instructorId
            );
            if (!course || !instructor) return null;

            let sectionEnrolls = enrollments.filter(
              (e) => e.offeringId === off.id
            );
            if (trimmedSearch !== '') {
              sectionEnrolls = sectionEnrolls.filter((e) => {
                const student = students.find((s) => s.id === e.studentId);
                return (
                  student &&
                  (student.univId.toLowerCase().includes(trimmedSearch) ||
                    student.nameAr.toLowerCase().includes(trimmedSearch) ||
                    student.nameEn.toLowerCase().includes(trimmedSearch))
                );
              });
            }

            return (
              <div
                key={off.id}
                className="print-card overflow-hidden rounded-xl border border-slate-200 bg-white"
              >
                <div className="flex flex-col justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-4 sm:px-6 md:flex-row md:items-center">
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-indigo-600 px-2 py-0.5 font-mono text-xs font-bold text-white">
                        {course.code}
                      </span>
                      <h3 className="text-base font-bold text-slate-900">
                        {getCourseName(course, lang)}
                      </h3>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className="font-mono text-xs font-bold text-slate-700">
                        {t.section_label} {off.section}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
                      <UserCheck className="h-3.5 w-3.5 shrink-0 text-indigo-600" />
                      <span className="font-bold text-slate-800">
                        {getInstructorName(instructor, lang)}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span>{getInstructorDegree(instructor, lang)}</span>
                      <span
                        aria-hidden="true"
                        className="hidden text-slate-300 sm:inline"
                      >
                        ·
                      </span>
                      <span className="hidden font-mono text-slate-500 sm:inline">
                        {instructor.email}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-baseline gap-1.5 self-start md:self-center">
                    <span className="font-mono text-xl font-bold tabular-nums text-indigo-700 sm:text-2xl">
                      {sectionEnrolls.length}
                    </span>
                    <span className="text-xs font-semibold text-slate-600">
                      {t.students_enrolled}
                    </span>
                  </div>
                </div>

                {sectionEnrolls.length === 0 ? (
                  <div className="p-6 text-center text-sm text-slate-500">
                    {t.no_students_in_section}
                  </div>
                ) : (
                  <>
                    {/* Mobile stacked student rows */}
                    <div className="divide-y divide-slate-100 md:hidden print:hidden">
                      {sectionEnrolls.map((enr, idx) => {
                        const student = students.find(
                          (s) => s.id === enr.studentId
                        );
                        if (!student) return null;
                        return (
                          <div
                            key={enr.id}
                            className="flex items-start justify-between gap-3 px-4 py-3"
                          >
                            <div className="min-w-0">
                              <div className="flex items-baseline gap-2">
                                <span className="font-mono text-xs tabular-nums text-slate-400">
                                  {idx + 1}.
                                </span>
                                <span className="truncate text-sm font-semibold text-slate-900">
                                  {getStudentName(student, lang)}
                                </span>
                              </div>
                              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                                <span className="font-mono font-semibold tabular-nums text-slate-700">
                                  {student.univId}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="tabular-nums">
                                  {t.level_prefix} {student.level}
                                </span>
                              </div>
                            </div>
                            <span className="shrink-0 font-mono text-xs tabular-nums text-slate-400">
                              {enr.date}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Tablet/Desktop & Print table */}
                    <div className="hidden overflow-x-auto md:block print:block">
                      <table className="w-full text-start text-sm">
                        <thead className="border-b border-slate-200 bg-slate-50/60 text-xs font-semibold text-slate-500">
                          <tr>
                            <th className="w-16 px-6 py-3 text-start">
                              {t.col_index}
                            </th>
                            <th className="px-6 py-3 text-start">
                              {t.col_student_id}
                            </th>
                            <th className="px-6 py-3 text-start">
                              {t.col_student_name}
                            </th>
                            <th className="px-6 py-3 text-start">
                              {t.col_student_level}
                            </th>
                            <th className="px-6 py-3 text-start">
                              {t.col_enroll_date}
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {sectionEnrolls.map((enr, idx) => {
                            const student = students.find(
                              (s) => s.id === enr.studentId
                            );
                            if (!student) return null;
                            return (
                              <tr key={enr.id} className="hover:bg-slate-50/70">
                                <td className="px-6 py-3 font-mono text-xs font-semibold tabular-nums text-slate-400">
                                  {idx + 1}
                                </td>
                                <td className="px-6 py-3 font-mono font-semibold tabular-nums text-slate-700">
                                  {student.univId}
                                </td>
                                <td className="px-6 py-3 font-semibold text-slate-900">
                                  {getStudentName(student, lang)}
                                </td>
                                <td className="px-6 py-3 text-xs font-medium tabular-nums text-slate-600">
                                  {t.level_prefix} {student.level}
                                </td>
                                <td className="px-6 py-3 font-mono text-xs tabular-nums text-slate-500">
                                  {enr.date}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
