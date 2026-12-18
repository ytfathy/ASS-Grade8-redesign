import React, { useEffect, useState } from 'react';
import {
  BookMarked, ClipboardCheck, FilePlus2, GraduationCap, House, Images, Library, LucideIcon,
  Maximize, Menu, PanelRightClose, PanelRightOpen, Settings, Trophy, Volume2, VolumeX, X,
} from 'lucide-react';
import { APP_SECTIONS, AppSectionId } from '../../utils/navigationConfig';
import { soundEffects, useSoundSettings } from '../../utils/soundEffects';

export const SECTION_ICONS: Record<AppSectionId, LucideIcon> = {
  student: GraduationCap,
  assessments: ClipboardCheck,
  exam: FilePlus2,
  bank: Library,
};

type FontSize = 'normal' | 'large' | 'xlarge';

interface AppSidebarProps {
  activeSection: AppSectionId | null;
  activeTab: string;
  onNavigate: (tab: string) => void;
  points: number;
  studentName: string;
  onOpenTextbook: () => void;
  fontSize: FontSize;
  setFontSize: (s: FontSize) => void;
}

const LOGO = 'assets/aistudio/WhatsApp_Image_2026-10-28_at_3.07.39_PM_2048e88f.jpeg';

/** Desktop: collapsible right sidebar. Mobile/tablet: top bar with a slide-in drawer. */
export const AppSidebar: React.FC<AppSidebarProps> = ({
  activeSection, activeTab, onNavigate, points, studentName, onOpenTextbook, fontSize, setFontSize,
}) => {
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('iee_sidebar_collapsed') === '1');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const { muted, toggleMute } = useSoundSettings();

  useEffect(() => {
    localStorage.setItem('iee_sidebar_collapsed', collapsed ? '1' : '0');
  }, [collapsed]);

  useEffect(() => {
    const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setDrawerOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  const go = (tab: string) => {
    soundEffects.play('click');
    setDrawerOpen(false);
    onNavigate(tab);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
    else document.exitFullscreen().catch(() => {});
  };

  const renderNav = (compact: boolean) => {
    const item = (key: string, label: string, Icon: LucideIcon, active: boolean, onClick: () => void) => (
      <button
        key={key}
        type="button"
        onClick={onClick}
        title={compact ? label : undefined}
        aria-current={active ? 'page' : undefined}
        className={`ds-focus w-full flex items-center gap-3 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
          compact ? 'justify-center h-11' : 'px-3 h-11'
        } ${active ? 'bg-royal text-white shadow-sm' : 'text-slate-300 hover:bg-white/10 hover:text-white'}`}
      >
        <Icon className="w-5 h-5 shrink-0" aria-hidden />
        {!compact && <span className="truncate">{label}</span>}
      </button>
    );

    return (
      <div className="flex flex-col gap-6 flex-1 min-h-0 overflow-y-auto scrollbar-none">
        <div className="space-y-1">
          {item('home', 'الرئيسية', House, activeTab === 'home', () => go('home'))}
        </div>

        <div className="space-y-1">
          {!compact && <p className="px-3 pb-1 text-[11px] font-black text-slate-400">الأقسام الرئيسية</p>}
          {APP_SECTIONS.map(s => item(s.id, s.title, SECTION_ICONS[s.id], activeSection === s.id, () => go(s.entryTab)))}
        </div>

        <div className="space-y-1">
          {!compact && <p className="px-3 pb-1 text-[11px] font-black text-slate-400">أدوات مساعدة</p>}
          {item('textbook', 'تصفح صفحات الكتاب', BookMarked, false, () => { setDrawerOpen(false); onOpenTextbook(); })}
          {item('posters', 'معرض «الدرس في صورة»', Images, activeTab === 'zaker_li', () => go('poster'))}
          {item('progress', 'نتائجي وتقدمي', Trophy, activeTab === 'progress', () => go('progress'))}
          {item('admin', 'لوحة المعلم', Settings, activeTab === 'admin_infographics', () => go('admin_infographics'))}
        </div>
      </div>
    );
  };

  const controls = (compact: boolean) => (
    <div className={`border-t border-white/10 pt-4 space-y-3 ${compact ? 'flex flex-col items-center' : ''}`}>
      {!compact && (
        <button type="button" onClick={() => go('progress')} className="ds-focus w-full flex items-center gap-3 p-2 rounded-xl bg-white/5 hover:bg-white/10 text-right cursor-pointer">
          <span className="w-9 h-9 rounded-full bg-teal-muted text-white flex items-center justify-center font-black text-sm shrink-0">
            {studentName.trim().charAt(0) || 'ط'}
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-black text-white truncate">{studentName}</span>
            <span className="block text-xs font-bold text-slate-300">{points} نقطة</span>
          </span>
        </button>
      )}

      {!compact && (
        <div className="flex items-center justify-between gap-1 p-1 rounded-xl bg-white/5" role="group" aria-label="حجم الخط">
          {(['normal', 'large', 'xlarge'] as FontSize[]).map((s, i) => (
            <button
              key={s}
              type="button"
              onClick={() => setFontSize(s)}
              aria-pressed={fontSize === s}
              title={['خط عادي', 'خط كبير', 'خط كبير جداً'][i]}
              className={`ds-focus flex-1 h-8 rounded-lg font-black cursor-pointer transition-colors ${
                fontSize === s ? 'bg-white text-navy' : 'text-slate-300 hover:bg-white/10'
              }`}
              style={{ fontSize: `${12 + i * 2}px` }}
            >
              أ
            </button>
          ))}
        </div>
      )}

      <div className={`flex ${compact ? 'flex-col' : ''} items-center gap-1`}>
        <button
          type="button"
          onClick={() => { if (!toggleMute()) soundEffects.play('click'); }}
          aria-pressed={!muted}
          aria-label={muted ? 'تشغيل المؤثرات الصوتية' : 'كتم المؤثرات الصوتية'}
          title={muted ? 'تشغيل المؤثرات الصوتية' : 'كتم المؤثرات الصوتية'}
          className="ds-focus w-10 h-10 rounded-xl text-slate-300 hover:bg-white/10 hover:text-white flex items-center justify-center cursor-pointer"
        >
          {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>
        <button
          type="button"
          onClick={toggleFullscreen}
          aria-label={isFullscreen ? 'إنهاء ملء الشاشة' : 'ملء الشاشة'}
          title={isFullscreen ? 'إنهاء ملء الشاشة' : 'ملء الشاشة'}
          className="ds-focus w-10 h-10 rounded-xl text-slate-300 hover:bg-white/10 hover:text-white flex items-center justify-center cursor-pointer"
        >
          <Maximize className="w-5 h-5" />
        </button>
      </div>
    </div>
  );

  const brand = (compact: boolean) => (
    <button type="button" onClick={() => go('home')} className="ds-focus flex items-center gap-3 rounded-xl cursor-pointer text-right min-w-0" aria-label="الصفحة الرئيسية">
      <img src={LOGO} alt="" className="w-10 h-10 rounded-full object-contain bg-white border border-white/20 shrink-0" />
      {!compact && (
        <span className="min-w-0">
          <span className="block text-sm font-black text-white leading-tight truncate">International Education</span>
          <span className="block text-[11px] font-bold text-slate-300 truncate">الدراسات الاجتماعية • الصف الثاني الإعدادي</span>
        </span>
      )}
    </button>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`hidden lg:flex print:hidden sticky top-0 h-screen shrink-0 flex-col gap-6 bg-navy p-4 transition-[width] duration-200 ${collapsed ? 'w-20' : 'w-72'}`}
        aria-label="القائمة الرئيسية"
      >
        <div className={`flex items-center ${collapsed ? 'flex-col gap-3' : 'justify-between gap-2'}`}>
          {brand(collapsed)}
          <button
            type="button"
            onClick={() => setCollapsed(c => !c)}
            aria-label={collapsed ? 'توسيع القائمة' : 'طي القائمة'}
            title={collapsed ? 'توسيع القائمة' : 'طي القائمة'}
            className="ds-focus w-9 h-9 rounded-lg text-slate-300 hover:bg-white/10 flex items-center justify-center cursor-pointer shrink-0"
          >
            {collapsed ? <PanelRightOpen className="w-5 h-5" /> : <PanelRightClose className="w-5 h-5" />}
          </button>
        </div>
        {renderNav(collapsed)}
        {controls(collapsed)}
      </aside>

      {/* Mobile / tablet top bar */}
      <div className="lg:hidden print:hidden sticky top-0 z-40 bg-navy flex items-center justify-between gap-3 px-4 h-16 shadow-md">
        {brand(false)}
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="فتح القائمة"
          aria-expanded={drawerOpen}
          className="ds-focus w-11 h-11 rounded-xl text-white hover:bg-white/10 flex items-center justify-center cursor-pointer shrink-0"
        >
          <Menu className="w-6 h-6" />
        </button>
      </div>

      {drawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="القائمة الرئيسية">
          <div className="absolute inset-0 bg-slate-950/50" onClick={() => setDrawerOpen(false)} />
          <div className="absolute top-0 bottom-0 right-0 w-[86vw] max-w-xs bg-navy p-4 flex flex-col gap-6 shadow-2xl">
            <div className="flex items-center justify-between gap-2">
              {brand(false)}
              <button
                type="button"
                autoFocus
                onClick={() => setDrawerOpen(false)}
                aria-label="إغلاق القائمة"
                className="ds-focus w-10 h-10 rounded-xl text-white hover:bg-white/10 flex items-center justify-center cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            {renderNav(false)}
            {controls(false)}
          </div>
        </div>
      )}
    </>
  );
};
