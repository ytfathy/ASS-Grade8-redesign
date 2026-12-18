import React, { useMemo, useState } from 'react';
import { ChevronDown, GraduationCap, Search } from 'lucide-react';
import { Unit } from '../types/assessment';
import { getLessonResources, unitShortName, unitTopic } from '../data/lessonResources';
import { normalizeArabicText } from '../utils/arabicValidation';
import { LESSON_TABS } from './lesson/lessonTabs';
import { EmptyState, PageHeader } from './ui/primitives';
import { QUESTION_BANK } from '../data/questionBank';

const QUESTION_IDS_BY_LESSON = (lessonId: string) => QUESTION_BANK.filter(q => q.lessonId === lessonId).map(q => q.id);

interface LessonsDirectoryProps {
  units: Unit[];
  answeredQuestionIds: string[];
  onHome: () => void;
  onOpenLesson: (lessonId: string) => void;
}

/** Lessons grouped by their original units, in curriculum order, with search and unit filter. */
export const LessonsDirectory: React.FC<LessonsDirectoryProps> = ({ units, answeredQuestionIds, onHome, onOpenLesson }) => {
  const [query, setQuery] = useState('');
  const [unitFilter, setUnitFilter] = useState<number | 'all'>('all');
  const [collapsed, setCollapsed] = useState<Set<number>>(new Set());
  const answered = useMemo(() => new Set(answeredQuestionIds), [answeredQuestionIds]);

  const q = normalizeArabicText(query);
  const visibleUnits = units
    .filter(u => unitFilter === 'all' || u.id === unitFilter)
    .map(u => ({ unit: u, lessons: u.lessons.filter(l => !q || normalizeArabicText(l.title).includes(q)) }))
    .filter(u => u.lessons.length > 0);

  const toggle = (id: number) =>
    setCollapsed(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const allCollapsed = visibleUnits.every(u => collapsed.has(u.unit.id));

  return (
    <div className="max-w-5xl mx-auto">
      <PageHeader
        crumbs={[{ label: 'الرئيسية', onClick: onHome }, { label: 'كتاب الطالب' }]}
        icon={GraduationCap}
        title="كتاب الطالب"
        description="اختر درساً لفتح مساحة الدرس: الشرح، المقارنات، الإنفوجرافيك، أسئلة بنك الأسئلة، والسبورة الذكية."
      />

      {/* Search + unit filter */}
      <div className="bg-white border border-line rounded-2xl p-3 sm:p-4 mb-6 flex flex-col xl:flex-row gap-3 xl:items-center shadow-sm">
        <label className="relative flex-1 min-w-0">
          <span className="sr-only">ابحث باسم الدرس</span>
          <Search className="w-5 h-5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="ابحث باسم الدرس…"
            className="ds-focus w-full h-11 pr-10 pl-3 rounded-xl border border-line bg-canvas text-sm font-semibold text-ink placeholder:text-slate-400"
          />
        </label>
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-none" role="group" aria-label="تصفية حسب الوحدة">
          {[{ id: 'all' as const, label: 'كل الوحدات' }, ...units.map(u => ({ id: u.id, label: unitShortName(u) }))].map(opt => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setUnitFilter(opt.id)}
              aria-pressed={unitFilter === opt.id}
              className={`ds-focus shrink-0 h-10 px-4 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
                unitFilter === opt.id ? 'bg-navy text-white' : 'bg-canvas text-ink-soft hover:bg-surface'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {visibleUnits.length === 0 ? (
        <EmptyState icon={Search} title="لا توجد دروس مطابقة" description="جرّب كلمة بحث أخرى أو اختر «كل الوحدات»." />
      ) : (
        <>
          <div className="flex justify-end mb-3">
            <button
              type="button"
              onClick={() => setCollapsed(allCollapsed ? new Set() : new Set(visibleUnits.map(u => u.unit.id)))}
              className="ds-focus text-sm font-bold text-royal hover:underline cursor-pointer rounded"
            >
              {allCollapsed ? 'توسيع كل الوحدات' : 'طي كل الوحدات'}
            </button>
          </div>

          <div className="space-y-4">
            {visibleUnits.map(({ unit, lessons }) => {
              const open = !collapsed.has(unit.id) || Boolean(q);
              const panelId = `unit-panel-${unit.id}`;
              return (
                <section key={unit.id} className="bg-white border border-line rounded-3xl shadow-sm overflow-hidden">
                  <h2>
                    <button
                      type="button"
                      onClick={() => toggle(unit.id)}
                      aria-expanded={open}
                      aria-controls={panelId}
                      className="ds-focus w-full flex items-center gap-4 p-4 sm:p-5 text-right cursor-pointer hover:bg-canvas transition-colors"
                    >
                      <span className="w-12 h-12 shrink-0 rounded-2xl bg-surface text-royal flex items-center justify-center font-black text-lg">
                        {unit.id}
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="block text-xs font-black text-teal-muted">{unitShortName(unit)} • {unit.lessons.length} دروس</span>
                        <span className="block text-base sm:text-lg font-black text-ink leading-snug">{unitTopic(unit)}</span>
                        <span className="hidden sm:block text-xs text-ink-soft font-semibold mt-0.5 truncate">{unit.subtitle}</span>
                      </span>
                      <ChevronDown className={`w-5 h-5 text-slate-400 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden />
                    </button>
                  </h2>

                  {open && (
                    <ol id={panelId} className="border-t border-line divide-y divide-line">
                      {lessons.map(lesson => {
                        const r = getLessonResources(lesson.id);
                        const done = r.questions
                          ? QUESTION_IDS_BY_LESSON(lesson.id).filter(id => answered.has(id)).length
                          : 0;
                        return (
                          <li key={lesson.id}>
                            <button
                              type="button"
                              onClick={() => onOpenLesson(lesson.id)}
                              className="ds-focus w-full flex flex-col md:flex-row md:items-center gap-3 px-4 sm:px-5 py-4 text-right cursor-pointer hover:bg-surface/60 transition-colors group"
                            >
                              <span className="flex-1 min-w-0">
                                <span className="block text-sm sm:text-base font-bold text-ink leading-relaxed group-hover:text-royal transition-colors">
                                  {lesson.title}
                                </span>
                                <span className="block text-xs text-ink-soft font-semibold mt-0.5">
                                  {unitShortName(unit)} • الأسبوع {lesson.weeks.join(' و ')}
                                  {r.questions > 0 && ` • أجبت عن ${done} من ${r.questions} سؤال`}
                                </span>
                              </span>
                              <span className="flex items-center gap-1.5 shrink-0" aria-label="الموارد المتاحة">
                                {LESSON_TABS.map(t => {
                                  const on = t.available(r);
                                  const Icon = t.icon;
                                  return (
                                    <span
                                      key={t.id}
                                      title={`${t.label}: ${on ? 'متاح' : 'غير متاح'}`}
                                      className={`w-8 h-8 rounded-lg flex items-center justify-center ${on ? 'bg-teal-soft text-teal-muted' : 'bg-canvas text-slate-300'}`}
                                    >
                                      <Icon className="w-4 h-4" aria-hidden />
                                      <span className="sr-only">{t.label}: {on ? 'متاح' : 'غير متاح'}</span>
                                    </span>
                                  );
                                })}
                                <span className="mr-2 hidden md:inline text-sm font-black text-royal">فتح الدرس</span>
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ol>
                  )}
                </section>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
