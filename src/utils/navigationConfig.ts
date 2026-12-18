export interface NavItem {
  id: string;
  label: string;
  icon: string;
  shortLabel?: string;
  description?: string;
}

export const MAIN_NAV_ITEMS: NavItem[] = [
  { 
    id: 'home', 
    label: 'الصفحة الرئيسية', 
    shortLabel: 'الرئيسية', 
    icon: '🏠',
    description: 'الواجهة الرئيسية وخريطة الوحدات'
  },
  { 
    id: 'zaker_li', 
    label: 'ذاكر لي (إنفوجرافيك)', 
    shortLabel: 'ذاكر لي', 
    icon: '💡',
    description: 'اللوحات البصرية الذكية والملصقات بأسلوب NotebookLM'
  },
  { 
    id: 'weekly', 
    label: 'التقييمات الأسبوعية', 
    shortLabel: 'التقييمات', 
    icon: '📅',
    description: 'الأداء الصفي والمنزلي ونماذج الامتحانات المعتمدة'
  },
  {
    id: 'question_bank',
    label: 'بنك الأسئلة',
    shortLabel: 'بنك الأسئلة',
    icon: '🗂️',
    description: 'كل أسئلة التقييمات الأسبوعية في صورة اختيار من متعدد'
  },
  { 
    id: 'skills', 
    label: 'التدريب حسب المهارة', 
    shortLabel: 'المهارات', 
    icon: '🎯',
    description: 'تدريب متخصص في الخرائط والمعادن والنظم والحضارات'
  },
  { 
    id: 'generator', 
    label: 'منشئ الامتحانات الذكي', 
    shortLabel: 'منشئ الامتحانات', 
    icon: '⚡',
    description: 'توليد اختبارات مخصصة بأسئلة عشوائية وتصحيح تلقائي'
  },
  { 
    id: 'progress', 
    label: 'نتائجي وتقدمي', 
    shortLabel: 'نتائجي', 
    icon: '📊',
    description: 'لوحة إنجازات الطالب وسجل الاختبارات والأوسمة'
  },
  { 
    id: 'solutions', 
    label: 'دليل الإجابات', 
    shortLabel: 'الإجابات', 
    icon: '📖',
    description: 'الدليل النموذجي الكامل لإجابات كتاب الوزارة'
  },
];

export function getNavItemById(id: string): NavItem | undefined {
  return MAIN_NAV_ITEMS.find(item => item.id === id);
}

export function isValidTabId(id: string): boolean {
  return MAIN_NAV_ITEMS.some(item => item.id === id) || id === 'admin_infographics' || id === 'november_review';
}

export interface TabDestination {
  activeTab: string;
  zakerLiMode?: 'infographic' | 'poster';
}

export function resolveTabDestination(requestedTab: string): TabDestination {
  if (requestedTab === 'poster') {
    return { activeTab: 'zaker_li', zakerLiMode: 'poster' };
  }
  if (requestedTab === 'zaker_li') {
    return { activeTab: 'zaker_li', zakerLiMode: 'infographic' };
  }
  return { activeTab: requestedTab };
}


/** The four primary sections of the redesigned platform, in homepage and sidebar order. */
export type AppSectionId = 'student' | 'assessments' | 'exam' | 'bank';

export interface AppSection {
  id: AppSectionId;
  /** Tab opened when the section is chosen. */
  entryTab: string;
  title: string;
  description: string;
}

export const APP_SECTIONS: AppSection[] = [
  { id: 'student', entryTab: 'lessons', title: 'كتاب الطالب', description: 'دروس المنهج مرتبة حسب الوحدات: الشرح والمقارنات والإنفوجرافيك والأسئلة والسبورة الذكية' },
  { id: 'assessments', entryTab: 'assessments', title: 'كتاب التقييمات', description: 'التقييمات الأسبوعية والمراجعات والتدريب حسب المهارة ودليل الإجابات ونتائجك' },
  { id: 'exam', entryTab: 'generator', title: 'إنشاء امتحان', description: 'أنشئ امتحاناً مخصصاً من الدروس التي تختارها مع تصحيح تلقائي فوري' },
  { id: 'bank', entryTab: 'question_bank', title: 'بنك الأسئلة', description: 'كل أسئلة التقييمات في صورة اختيار من متعدد مصنفة حسب الوحدة والأسبوع والقسم' },
];

/** Assessment tools grouped under «كتاب التقييمات». */
export const ASSESSMENT_TABS = ['weekly', 'november_review', 'skills', 'solutions', 'progress'];

/** Which primary section a tab belongs to; null for the homepage. */
export function sectionForTab(tab: string): AppSectionId | null {
  if (tab === 'lessons' || tab === 'lesson' || tab === 'zaker_li' || tab === 'admin_infographics') return 'student';
  if (tab === 'assessments' || ASSESSMENT_TABS.includes(tab)) return 'assessments';
  if (tab === 'generator') return 'exam';
  if (tab === 'question_bank') return 'bank';
  return null;
}
