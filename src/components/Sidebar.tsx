import {
  BookOpen,
  Cpu,
  FileSpreadsheet,
  GitMerge,
  GraduationCap,
  LayoutDashboard,
  RotateCcw,
  UserCheck,
  X,
} from 'lucide-react';
import { useEffect } from 'react';
import { TranslationKey, translations } from '../i18n/translations';
import { Lang, TabId } from '../types/academic';

interface SidebarProps {
  activeTab: TabId;
  lang: Lang;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectTab: (tab: TabId) => void;
  onRequestReset: () => void;
}

interface NavItem {
  id: TabId;
  labelKey: TranslationKey;
  icon: typeof LayoutDashboard;
}

export const navItems: { primary: NavItem[]; management: NavItem[] } = {
  primary: [
    { id: 'dashboard', labelKey: 'nav_dashboard', icon: LayoutDashboard },
    { id: 'reports', labelKey: 'nav_reports', icon: FileSpreadsheet },
  ],
  management: [
    { id: 'offerings', labelKey: 'nav_offerings', icon: GitMerge },
    { id: 'courses', labelKey: 'nav_courses', icon: BookOpen },
    { id: 'instructors', labelKey: 'nav_instructors', icon: UserCheck },
    { id: 'students', labelKey: 'nav_students', icon: GraduationCap },
  ],
};

export function Sidebar({
  activeTab,
  lang,
  mobileOpen,
  onCloseMobile,
  onSelectTab,
  onRequestReset,
}: SidebarProps) {
  const t = translations[lang];

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseMobile();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const handleNavClick = (tab: TabId) => {
    onSelectTab(tab);
    onCloseMobile();
  };

  const renderNavButton = (item: NavItem) => {
    const Icon = item.icon;
    const isActive = activeTab === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => handleNavClick(item.id)}
        className={`flex min-h-[42px] w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-indigo-400 ${
          isActive
            ? 'bg-indigo-600 text-white'
            : 'text-slate-300 hover:bg-slate-800 hover:text-white'
        }`}
      >
        <Icon className="h-4 w-4 shrink-0" />
        <span className="truncate">{t[item.labelKey]}</span>
      </button>
    );
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-slate-900 text-white">
      <div>
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4 lg:py-5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <Cpu className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-bold leading-tight text-white lg:text-base">
                {t.app_title}
              </div>
              <div className="mt-0.5 truncate text-xs text-slate-400">
                {t.app_subtitle}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close Menu"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex flex-col space-y-1 p-4">
          {navItems.primary.map(renderNavButton)}

          <div className="px-3.5 pb-1 pt-4 text-xs font-semibold text-slate-500">
            {t.nav_management}
          </div>

          {navItems.management.map(renderNavButton)}
        </nav>
      </div>

      <div className="border-t border-slate-800 p-4">
        <button
          type="button"
          onClick={() => {
            onCloseMobile();
            onRequestReset();
          }}
          className="flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-400 transition-colors hover:bg-slate-800 hover:text-rose-300 whitespace-nowrap"
        >
          <RotateCcw className="h-3.5 w-3.5 shrink-0" />
          <span>{t.reset_data}</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="no-print hidden lg:sticky lg:top-0 lg:block lg:h-screen lg:w-64 lg:shrink-0">
        {sidebarContent}
      </aside>

      {/* Mobile / Tablet slide-over drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-50 h-full w-72 max-w-[85vw] shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
