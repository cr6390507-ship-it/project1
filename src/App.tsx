import { Languages, Menu } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { ConfirmDialog } from './components/Modal';
import { Sidebar, navItems } from './components/Sidebar';
import { Toast } from './components/Toast';
import {
  LANG_STORAGE_KEY,
  defaultSeedData,
  loadLocalData,
  saveLocalData,
} from './data/seedData';
import { translations } from './i18n/translations';
import {
  AcademicData,
  Course,
  Instructor,
  Lang,
  Student,
  TabId,
  ToastMessage,
} from './types/academic';
import { CoursesView } from './views/CoursesView';
import { DashboardView } from './views/DashboardView';
import { InstructorsView } from './views/InstructorsView';
import { OfferingsView } from './views/OfferingsView';
import { ReportsView } from './views/ReportsView';
import { StudentsView } from './views/StudentsView';

interface PendingConfirm {
  title: string;
  message: string;
  destructive: boolean;
  onConfirm: () => void;
}

function loadInitialLang(): Lang {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'ar') return saved;
  } catch {
    // Ignore storage errors
  }
  return 'ar';
}

export default function App() {
  const [lang, setLang] = useState<Lang>(loadInitialLang);
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [reportCourseFilter, setReportCourseFilter] = useState<string>('all');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [data, setData] = useState<AcademicData>(loadLocalData);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirm | null>(
    null
  );
  const [printDate, setPrintDate] = useState<string>('');

  const t = translations[lang];

  // Sync HTML lang and dir attributes whenever language changes
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors
    }
  }, [lang]);

  // Persist academic records to localStorage on every update
  useEffect(() => {
    saveLocalData(data);
  }, [data]);

  const showToast = useCallback((text: string, isError = false) => {
    setToast({ id: Date.now(), text, isError });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast((prev) => (prev?.id === toast.id ? null : prev));
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handleToggleLang = () => {
    setLang((prev) => (prev === 'ar' ? 'en' : 'ar'));
  };

  const handleSelectTab = (tab: TabId) => {
    if (tab !== 'reports') {
      setReportCourseFilter('all');
    }
    setActiveTab(tab);
  };

  const handleOpenReports = (courseId?: string) => {
    setReportCourseFilter(courseId ?? 'all');
    setActiveTab('reports');
  };

  const handleRequestReset = () => {
    setPendingConfirm({
      title: t.confirm_reset_title,
      message: t.confirm_reset,
      destructive: true,
      onConfirm: () => {
        setData(structuredClone(defaultSeedData));
        setPendingConfirm(null);
        showToast(t.msg_reset);
      },
    });
  };

  const handleTriggerPrint = () => {
    setPrintDate(
      new Date().toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    );
    window.setTimeout(() => {
      window.print();
    }, 60);
  };

  // --- Courses CRUD ---
  const handleSaveCourse = (
    payload: Omit<Course, 'id'>,
    editingId?: string
  ): boolean => {
    if (!payload.code || !payload.nameAr || !payload.nameEn) {
      showToast(t.err_missing_fields, true);
      return false;
    }

    const duplicateCode = data.courses.some(
      (c) =>
        c.code.toUpperCase() === payload.code.toUpperCase() &&
        c.id !== editingId
    );
    if (duplicateCode) {
      showToast(t.err_duplicate_course_code, true);
      return false;
    }

    if (editingId) {
      setData((prev) => ({
        ...prev,
        courses: prev.courses.map((c) =>
          c.id === editingId ? { ...c, ...payload } : c
        ),
      }));
    } else {
      const newCourse: Course = {
        id: `c_${Date.now()}`,
        ...payload,
      };
      setData((prev) => ({
        ...prev,
        courses: [...prev.courses, newCourse],
      }));
    }
    showToast(t.msg_saved);
    return true;
  };

  const handleDeleteCourse = (courseId: string) => {
    setPendingConfirm({
      title: t.confirm_delete_title,
      message: t.confirm_delete,
      destructive: true,
      onConfirm: () => {
        setData((prev) => {
          const linkedOfferings = new Set(
            prev.offerings
              .filter((o) => o.courseId === courseId)
              .map((o) => o.id)
          );
          return {
            ...prev,
            courses: prev.courses.filter((c) => c.id !== courseId),
            offerings: prev.offerings.filter((o) => o.courseId !== courseId),
            enrollments: prev.enrollments.filter(
              (e) => !linkedOfferings.has(e.offeringId)
            ),
          };
        });
        setPendingConfirm(null);
        showToast(t.msg_deleted);
      },
    });
  };

  // --- Instructors CRUD ---
  const handleSaveInstructor = (
    payload: Omit<Instructor, 'id'>,
    editingId?: string
  ): boolean => {
    if (!payload.nameAr || !payload.nameEn || !payload.email) {
      showToast(t.err_missing_fields, true);
      return false;
    }

    if (editingId) {
      setData((prev) => ({
        ...prev,
        instructors: prev.instructors.map((ins) =>
          ins.id === editingId ? { ...ins, ...payload } : ins
        ),
      }));
    } else {
      const newInstructor: Instructor = {
        id: `i_${Date.now()}`,
        ...payload,
      };
      setData((prev) => ({
        ...prev,
        instructors: [...prev.instructors, newInstructor],
      }));
    }
    showToast(t.msg_saved);
    return true;
  };

  const handleDeleteInstructor = (instructorId: string) => {
    setPendingConfirm({
      title: t.confirm_delete_title,
      message: t.confirm_delete,
      destructive: true,
      onConfirm: () => {
        setData((prev) => {
          const linkedOfferings = new Set(
            prev.offerings
              .filter((o) => o.instructorId === instructorId)
              .map((o) => o.id)
          );
          return {
            ...prev,
            instructors: prev.instructors.filter(
              (ins) => ins.id !== instructorId
            ),
            offerings: prev.offerings.filter(
              (o) => o.instructorId !== instructorId
            ),
            enrollments: prev.enrollments.filter(
              (e) => !linkedOfferings.has(e.offeringId)
            ),
          };
        });
        setPendingConfirm(null);
        showToast(t.msg_deleted);
      },
    });
  };

  // --- Students CRUD ---
  const handleSaveStudent = (
    payload: Omit<Student, 'id'>,
    editingId?: string
  ): boolean => {
    if (!payload.univId || !payload.nameAr || !payload.nameEn) {
      showToast(t.err_missing_fields, true);
      return false;
    }

    const duplicateUnivId = data.students.some(
      (s) => s.univId === payload.univId && s.id !== editingId
    );
    if (duplicateUnivId) {
      showToast(t.err_duplicate_student_id, true);
      return false;
    }

    if (editingId) {
      setData((prev) => ({
        ...prev,
        students: prev.students.map((s) =>
          s.id === editingId ? { ...s, ...payload } : s
        ),
      }));
    } else {
      const newStudent: Student = {
        id: `s_${Date.now()}`,
        ...payload,
      };
      setData((prev) => ({
        ...prev,
        students: [...prev.students, newStudent],
      }));
    }
    showToast(t.msg_saved);
    return true;
  };

  const handleDeleteStudent = (studentId: string) => {
    setPendingConfirm({
      title: t.confirm_delete_title,
      message: t.confirm_delete,
      destructive: true,
      onConfirm: () => {
        setData((prev) => ({
          ...prev,
          students: prev.students.filter((s) => s.id !== studentId),
          enrollments: prev.enrollments.filter(
            (e) => e.studentId !== studentId
          ),
        }));
        setPendingConfirm(null);
        showToast(t.msg_deleted);
      },
    });
  };

  // --- Offerings & Enrollments ---
  const handleCreateOffering = (
    courseId: string,
    instructorId: string,
    section: string
  ) => {
    const exists = data.offerings.some(
      (o) =>
        o.courseId === courseId &&
        o.instructorId === instructorId &&
        o.section.toUpperCase() === section.toUpperCase()
    );
    if (exists) {
      showToast(t.err_duplicate_offering, true);
      return;
    }

    const newOffering = {
      id: `o_${Date.now()}`,
      courseId,
      instructorId,
      section: section.toUpperCase(),
    };
    setData((prev) => ({
      ...prev,
      offerings: [...prev.offerings, newOffering],
    }));
    showToast(t.msg_saved);
  };

  const handleEnrollStudent = (studentId: string, offeringId: string) => {
    const targetOffering = data.offerings.find((o) => o.id === offeringId);
    if (!targetOffering) return;

    const alreadyEnrolledInCourse = data.enrollments.some((enr) => {
      if (enr.studentId !== studentId) return false;
      const off = data.offerings.find((o) => o.id === enr.offeringId);
      return off?.courseId === targetOffering.courseId;
    });

    if (alreadyEnrolledInCourse) {
      showToast(t.err_duplicate_enrollment, true);
      return;
    }

    const newEnrollment = {
      id: `e_${Date.now()}`,
      studentId,
      offeringId,
      date: new Date().toISOString().slice(0, 10),
    };
    setData((prev) => ({
      ...prev,
      enrollments: [...prev.enrollments, newEnrollment],
    }));
    showToast(t.msg_enrolled);
  };

  const handleRemoveEnrollment = (enrollmentId: string) => {
    setData((prev) => ({
      ...prev,
      enrollments: prev.enrollments.filter((e) => e.id !== enrollmentId),
    }));
    showToast(t.msg_deleted);
  };

  const handleDeleteOffering = (offeringId: string) => {
    setPendingConfirm({
      title: t.confirm_delete_title,
      message: t.confirm_delete,
      destructive: true,
      onConfirm: () => {
        setData((prev) => ({
          ...prev,
          offerings: prev.offerings.filter((o) => o.id !== offeringId),
          enrollments: prev.enrollments.filter(
            (e) => e.offeringId !== offeringId
          ),
        }));
        setPendingConfirm(null);
        showToast(t.msg_deleted);
      },
    });
  };

  const pageMeta: Record<TabId, { title: string; subtitle: string }> = {
    dashboard: { title: t.dash_title, subtitle: t.dash_sub },
    reports: { title: t.rep_title, subtitle: t.rep_sub },
    offerings: { title: t.off_title, subtitle: t.off_sub },
    courses: { title: t.crs_title, subtitle: t.crs_sub },
    instructors: { title: t.ins_title, subtitle: t.ins_sub },
    students: { title: t.std_title, subtitle: t.std_sub },
  };

  const currentMeta = pageMeta[activeTab];
  const allNavItems = [...navItems.primary, ...navItems.management];

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 lg:flex-row">
      <Sidebar
        activeTab={activeTab}
        lang={lang}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onSelectTab={handleSelectTab}
        onRequestReset={handleRequestReset}
      />

      <main className="flex min-w-0 flex-1 flex-col">
        {/* Single unified top bar across mobile, tablet, and desktop */}
        <header className="no-print sticky top-0 z-10 border-b border-slate-200 bg-white">
          <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:py-4">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open Menu"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>

              <div className="min-w-0">
                <h1 className="truncate text-base font-bold text-slate-900 sm:text-xl">
                  {currentMeta.title}
                </h1>
                <p className="mt-0.5 hidden truncate text-xs text-slate-500 sm:block">
                  {currentMeta.subtitle}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-4">
              <span className="hidden whitespace-nowrap text-xs font-semibold text-slate-500 md:inline">
                {t.semester_label}
              </span>

              <button
                type="button"
                onClick={handleToggleLang}
                className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-50"
              >
                <Languages className="h-4 w-4 text-indigo-600" />
                <span>{t.lang_toggle}</span>
              </button>
            </div>
          </div>

          {/* Tablet quick-access tab bar (768px - 1023px) */}
          <nav
            aria-label="Tablet Navigation"
            className="hidden items-center justify-between gap-1 border-t border-slate-100 bg-slate-50/70 px-3 py-1.5 md:flex lg:hidden"
          >
            {allNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectTab(item.id)}
                  className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                    isActive
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 hover:bg-white hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{t[item.labelKey]}</span>
                </button>
              );
            })}
          </nav>
        </header>

        {/* Dedicated Print Header */}
        <div className="print-header mb-6 hidden border-b-2 border-slate-900 p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                {t.print_univ}
              </h1>
              <p className="mt-1 text-sm text-slate-600">{t.print_dept}</p>
            </div>
            <div className="text-end text-xs text-slate-600">
              <div>{t.semester_label}</div>
              {printDate && (
                <div className="mt-1 font-mono tabular-nums">
                  {t.print_date_label}: {printDate}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main Viewport */}
        <div className="mx-auto w-full max-w-7xl space-y-6 p-4 sm:p-6">
          {activeTab === 'dashboard' && (
            <DashboardView
              data={data}
              lang={lang}
              onOpenReports={handleOpenReports}
            />
          )}
          {activeTab === 'reports' && (
            <ReportsView
              data={data}
              lang={lang}
              initialCourseFilter={reportCourseFilter}
              onTriggerPrint={handleTriggerPrint}
            />
          )}
          {activeTab === 'offerings' && (
            <OfferingsView
              data={data}
              lang={lang}
              onCreateOffering={handleCreateOffering}
              onEnrollStudent={handleEnrollStudent}
              onRemoveEnrollment={handleRemoveEnrollment}
              onDeleteOffering={handleDeleteOffering}
            />
          )}
          {activeTab === 'courses' && (
            <CoursesView
              data={data}
              lang={lang}
              onSaveCourse={handleSaveCourse}
              onDeleteCourse={handleDeleteCourse}
            />
          )}
          {activeTab === 'instructors' && (
            <InstructorsView
              data={data}
              lang={lang}
              onSaveInstructor={handleSaveInstructor}
              onDeleteInstructor={handleDeleteInstructor}
            />
          )}
          {activeTab === 'students' && (
            <StudentsView
              data={data}
              lang={lang}
              onSaveStudent={handleSaveStudent}
              onDeleteStudent={handleDeleteStudent}
            />
          )}
        </div>
      </main>

      <Toast
        toast={toast}
        lang={lang}
        onDismiss={() => setToast(null)}
      />

      <ConfirmDialog
        isOpen={pendingConfirm !== null}
        title={pendingConfirm?.title ?? ''}
        message={pendingConfirm?.message ?? ''}
        confirmLabel={t.confirm}
        cancelLabel={t.cancel}
        destructive={pendingConfirm?.destructive}
        onConfirm={() => pendingConfirm?.onConfirm()}
        onCancel={() => setPendingConfirm(null)}
      />
    </div>
  );
}
