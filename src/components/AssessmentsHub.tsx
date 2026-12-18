import React from 'react';
import { BookCheck, CalendarCheck, CalendarDays, ClipboardCheck, LucideIcon, Target, Trophy } from 'lucide-react';
import { PageHeader } from './ui/primitives';

export interface AssessmentTool {
  tab: string;
  title: string;
  description: string;
  icon: LucideIcon;
}

/** Existing assessment tools, grouped by what they do. */
export const ASSESSMENT_GROUPS: { title: string; tools: AssessmentTool[] }[] = [
  {
    title: 'التقييمات والمراجعات',
    tools: [
      { tab: 'weekly', title: 'التقييمات الأسبوعية', description: 'الأداء الصفي والمنزلي ونماذج التقييم الأسبوعي (أ، ب، ج) لكل أسبوع.', icon: CalendarDays },
      { tab: 'november_review', title: 'مراجعة شهر نوفمبر', description: 'مراجعة شاملة لأسئلة الشهر مقسمة على أقسام مع تصحيح فوري.', icon: CalendarCheck },
    ],
  },
  {
    title: 'التدريب',
    tools: [
      { tab: 'skills', title: 'التدريب حسب المهارة', description: 'تدريب مركّز على الخرائط والمعادن والنظم البيئية والحضارات.', icon: Target },
    ],
  },
  {
    title: 'الإجابات والنتائج',
    tools: [
      { tab: 'solutions', title: 'دليل الإجابات', description: 'الإجابات النموذجية الكاملة لأسئلة كتاب التقييمات مع الشرح.', icon: BookCheck },
      { tab: 'progress', title: 'نتائجي وتقدمي', description: 'نقاطك ومستواك وأوسمتك وسجل الامتحانات التي أديتها.', icon: Trophy },
    ],
  },
];

const ALL_TOOLS = ASSESSMENT_GROUPS.flatMap(g => g.tools);
export const assessmentTool = (tab: string) => ALL_TOOLS.find(t => t.tab === tab);

/** Landing page of «كتاب التقييمات». */
export const AssessmentsHub: React.FC<{ onHome: () => void; onOpen: (tab: string) => void }> = ({ onHome, onOpen }) => (
  <div className="max-w-5xl mx-auto">
    <PageHeader
      crumbs={[{ label: 'الرئيسية', onClick: onHome }, { label: 'كتاب التقييمات' }]}
      icon={ClipboardCheck}
      title="كتاب التقييمات"
      description="كل أدوات التقييم والتدريب ونتائجك في مكان واحد."
    />
    <div className="space-y-8">
      {ASSESSMENT_GROUPS.map(g => (
        <section key={g.title}>
          <h2 className="text-sm font-black text-teal-muted mb-3">{g.title}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {g.tools.map(t => (
              <button
                key={t.tab}
                type="button"
                onClick={() => onOpen(t.tab)}
                className="ds-focus flex items-start gap-4 p-5 bg-white border border-line rounded-2xl shadow-sm hover:shadow-md hover:border-royal/40 text-right cursor-pointer transition-all"
              >
                <span className="w-12 h-12 shrink-0 rounded-2xl bg-surface text-royal flex items-center justify-center">
                  <t.icon className="w-6 h-6" aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="block text-lg font-black text-ink">{t.title}</span>
                  <span className="block text-sm text-ink-soft font-semibold mt-1 leading-relaxed">{t.description}</span>
                </span>
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  </div>
);

/** Header + switcher shown above each assessment tool. */
export const AssessmentToolHeader: React.FC<{ tab: string; onHome: () => void; onOpen: (tab: string) => void }> = ({ tab, onHome, onOpen }) => {
  const tool = assessmentTool(tab);
  if (!tool) return null;
  return (
    <div className="max-w-5xl mx-auto">
      <PageHeader
        crumbs={[{ label: 'الرئيسية', onClick: onHome }, { label: 'كتاب التقييمات', onClick: () => onOpen('assessments') }, { label: tool.title }]}
        icon={tool.icon}
        title={tool.title}
        description={tool.description}
      />
      <div className="flex gap-1 p-1 bg-white border border-line rounded-2xl shadow-sm overflow-x-auto scrollbar-none mb-2" role="group" aria-label="أدوات التقييم">
        {ALL_TOOLS.map(t => (
          <button
            key={t.tab}
            type="button"
            onClick={() => onOpen(t.tab)}
            aria-current={t.tab === tab ? 'page' : undefined}
            className={`ds-focus shrink-0 md:flex-1 flex items-center justify-center gap-2 h-11 px-4 rounded-xl text-sm font-bold whitespace-nowrap cursor-pointer transition-colors ${
              t.tab === tab ? 'bg-navy text-white' : 'text-ink-soft hover:bg-surface'
            }`}
          >
            <t.icon className="w-4 h-4" aria-hidden />
            {t.title}
          </button>
        ))}
      </div>
    </div>
  );
};
