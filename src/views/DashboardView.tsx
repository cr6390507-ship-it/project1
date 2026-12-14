import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  GitMerge,
  GraduationCap,
  Layers,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  getCourseName,
  getInstructorName,
  getStudentName,
  translations,
} from '../i18n/translations';
import { AcademicData, Lang } from '../types/academic';

interface DashboardViewProps {
  data: AcademicData;
  lang: Lang;
  onOpenReports: (courseId?: string) => void;
}

export function DashboardView({
  data,
  lang,
  onOpenReports,
}: DashboardViewProps) {
  const t = translations[lang];
  const { courses, instructors, students, offerings, enrollments } = data;

  const multiInstructorCourses = courses
    .map((course) => {
      const courseOfferings = offerings.filter((o) => o.courseId === course.id);
      const uniqueInstructors = new Set(
        courseOfferings.map((o) => o.instructorId)
      );
      return {
        course,
        offerings: courseOfferings,
        instructorCount: uniqueInstructors.size,
      };
    })
    .filter((item) => item.instructorCount > 1);

  const multiCourseStudents = students
    .map((student) => {
      const studentEnrollments = enrollments.filter(
        (e) => e.studentId === student.id
      );
      return {
        student,
        enrollCount: studentEnrollments.length,
        enrollments: studentEnrollments,
      };
    })
    .filter((item) => item.enrollCount > 1);

  const stats = [
    {
      label: t.stat_courses,
      value: courses.length,
      icon: BookOpen,
      iconBg: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: t.stat_instructors,
      value: instructors.length,
      icon: UserCheck,
      iconBg: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: t.stat_students,
      value: students.length,
      icon: GraduationCap,
      iconBg: 'bg-amber-50 text-amber-600',
    },
    {
      label: t.stat_offerings,
      value: offerings.length,
      icon: GitMerge,
      iconBg: 'bg-slate-100 text-slate-700',
    },
  ];

  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <div className="space-y-6">
      {/* 2x2 on mobile/tablet, 4-column KPI strip on desktop */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="flex flex-col justify-between gap-2.5 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:p-5"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold leading-snug text-slate-500">
                  {stat.label}
                </p>
                <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 sm:text-3xl">
                  {stat.value}
                </p>
              </div>
              <div
                className={`hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:flex sm:h-11 sm:w-11 ${stat.iconBg}`}
              >
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Two-column relational overview */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Multi-instructor courses */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3.5 sm:px-6">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 shrink-0 text-indigo-600" />
              <h2 className="text-sm font-bold text-slate-900">
                {t.dash_multi_instructor}
              </h2>
              <span className="font-mono text-xs font-bold tabular-nums text-indigo-700">
                ({multiInstructorCourses.length})
              </span>
            </div>

            <button
              type="button"
              onClick={() => onOpenReports()}
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-bold text-indigo-600 transition-colors hover:text-indigo-700"
            >
              <span>{t.dash_quick_report}</span>
              <ArrowIcon className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {multiInstructorCourses.length === 0 ? (
              <div className="p-6 text-center text-sm text-slate-500">
                {t.dash_empty_multi_inst}
              </div>
            ) : (
              multiInstructorCourses.map((item) => (
                <button
                  key={item.course.id}
                  type="button"
                  onClick={() => onOpenReports(item.course.id)}
                  className="block w-full p-4 text-start transition-colors hover:bg-slate-50/80 sm:p-5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-baseline gap-2.5">
                      <span className="shrink-0 font-mono text-xs font-bold text-indigo-700">
                        {item.course.code}
                      </span>
                      <span className="truncate text-sm font-bold text-slate-900">
                        {getCourseName(item.course, lang)}
                      </span>
                    </div>
                    <span className="shrink-0 text-xs font-semibold tabular-nums text-slate-500">
                      {item.offerings.length} {t.dash_sections_count}
                    </span>
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
                    {item.offerings.map((off) => {
                      const ins = instructors.find(
                        (i) => i.id === off.instructorId
                      );
                      const count = enrollments.filter(
                        (e) => e.offeringId === off.id
                      ).length;
                      if (!ins) return null;
                      return (
                        <div key={off.id} className="flex items-center gap-1.5">
                          <span className="font-mono font-bold text-indigo-600">
                            {off.section}
                          </span>
                          <span aria-hidden="true" className="text-slate-300">
                            ·
                          </span>
                          <span className="font-medium text-slate-800">
                            {getInstructorName(ins, lang)}
                          </span>
                          <span className="tabular-nums text-slate-500">
                            ({count})
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </button>
              ))
            )}
          </div>
        </section>

        {/* Multi-course students */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-5 py-3.5 sm:px-6">
            <div className="flex min-w-0 items-center gap-2.5">
              <Layers className="h-4 w-4 shrink-0 text-emerald-600" />
              <h2 className="truncate text-sm font-bold text-slate-900">
                {t.dash_multi_student}
              </h2>
            </div>
            <span className="font-mono text-xs font-bold tabular-nums text-emerald-700">
              {multiCourseStudents.length}
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {multiCourseStudents.length === 0 ? (
              <div className="p-6 text-center text-sm text-slate-500">
                {t.dash_empty_multi_std}
              </div>
            ) : (
              multiCourseStudents.map((item) => (
                <div key={item.student.id} className="p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-baseline gap-2.5">
                      <span className="truncate text-sm font-bold text-slate-900">
                        {getStudentName(item.student, lang)}
                      </span>
                      <span className="shrink-0 font-mono text-xs text-slate-500">
                        {item.student.univId}
                      </span>
                    </div>
                    <span className="shrink-0 text-xs font-semibold tabular-nums text-emerald-700">
                      {item.enrollCount} {t.dash_courses_count}
                    </span>
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
                    {item.enrollments.map((enr) => {
                      const off = offerings.find(
                        (o) => o.id === enr.offeringId
                      );
                      const crs = off
                        ? courses.find((c) => c.id === off.courseId)
                        : undefined;
                      const ins = off
                        ? instructors.find((i) => i.id === off.instructorId)
                        : undefined;
                      if (!crs || !ins) return null;
                      return (
                        <div key={enr.id} className="flex items-center gap-1.5">
                          <span className="font-mono font-bold text-slate-900">
                            {crs.code}
                          </span>
                          <span aria-hidden="true" className="text-slate-300">
                            ·
                          </span>
                          <span>{getInstructorName(ins, lang)}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
