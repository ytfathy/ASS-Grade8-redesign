import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, ExternalLink, Presentation } from 'lucide-react';
import { AnswerEvaluationResult, Question, Unit } from '../../types/assessment';
import { LESSON_POSTERS } from '../../data/lessonPosters';
import { INFOGRAPHICS_DATABASE } from '../../data/infographicsDatabase';
import { LESSON_SEQUENCE, SUBJECT_NAME, findLessonEntry, getLessonResources, unitShortName, unitTopic } from '../../data/lessonResources';
import { ZakerLiView } from '../ZakerLiView';
import { Breadcrumbs, EmptyState, buttonStyles } from '../ui/primitives';
import { LESSON_TABS, LessonTabId } from './lessonTabs';
import { LessonQuestions } from './LessonQuestions';

interface LessonWorkspaceProps {
  units: Unit[];
  allQuestions: Question[];
  lessonId: string;
  tab: LessonTabId;
  answeredQuestionIds: string[];
  onTabChange: (tab: LessonTabId) => void;
  onSelectLesson: (lessonId: string) => void;
  onBackToLessons: () => void;
  onHome: () => void;
  onAnswerSubmit: (questionId: string, isCorrect: boolean, studentAnswer: string, evaluation?: AnswerEvaluationResult) => void;
  onOpenTextbookPage: (page: number) => void;
  onOpenAdmin: () => void;
}

/** One lesson, five consistent tabs: الشرح، المقارنات، الإنفوجرافيك، أسئلة بنك الأسئلة، السبورة الذكية. */
export const LessonWorkspace: React.FC<LessonWorkspaceProps> = ({
  units, allQuestions, lessonId, tab, answeredQuestionIds, onTabChange, onSelectLesson, onBackToLessons, onHome,
  onAnswerSubmit, onOpenTextbookPage, onOpenAdmin,
}) => {
  const entry = findLessonEntry(lessonId) ?? LESSON_SEQUENCE[0];
  const { lesson, unit, index } = entry;
  const prev = LESSON_SEQUENCE[index - 1];
  const next = LESSON_SEQUENCE[index + 1];
  const resources = getLessonResources(lesson.id);
  const pages = LESSON_POSTERS[lesson.id]?.pageRange ?? INFOGRAPHICS_DATABASE.find(i => i.lessonId === lesson.id)?.pagesRange;
  const whiteboardSrc = LESSON_POSTERS[lesson.id]?.whiteboardSrc;
  const activeTab = LESSON_TABS.find(t => t.id === tab) ?? LESSON_TABS[0];

  // Keep the whiteboard iframe alive once opened, so switching tabs never loses its state.
  const [whiteboardOpened, setWhiteboardOpened] = useState(tab === 'whiteboard');
  useEffect(() => {
    if (tab === 'whiteboard') setWhiteboardOpened(true);
  }, [tab]);
  useEffect(() => {
    setWhiteboardOpened(tab === 'whiteboard');
  }, [lesson.id]);

  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const onTabKey = (e: React.KeyboardEvent, i: number) => {
    // RTL: ArrowLeft moves to the next tab, ArrowRight to the previous one.
    const delta = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0;
    if (!delta) return;
    e.preventDefault();
    const t = LESSON_TABS[(i + delta + LESSON_TABS.length) % LESSON_TABS.length];
    onTabChange(t.id);
    tabRefs.current[t.id]?.focus();
  };

  const zakerProps = {
    units,
    allQuestions,
    selectedLessonId: lesson.id,
    onSelectLesson,
    onAnswerSubmit,
    onOpenTextbookPage,
    onOpenAdminDashboard: onOpenAdmin,
  };

  return (
    <div className="max-w-6xl mx-auto">
      {/* Lesson header */}
      <header className="space-y-4 mb-5 print:hidden">
        <Breadcrumbs
          items={[
            { label: 'الرئيسية', onClick: onHome },
            { label: 'كتاب الطالب', onClick: onBackToLessons },
            { label: unitShortName(unit), onClick: onBackToLessons },
            { label: lesson.title },
            { label: activeTab.label },
          ]}
        />
        <div className="bg-navy rounded-3xl p-5 sm:p-7 text-white shadow-md">
          <div className="flex flex-col xl:flex-row xl:items-start justify-between gap-4">
            <div className="min-w-0 space-y-1.5">
              <p className="text-xs sm:text-sm font-bold text-slate-300">
                {SUBJECT_NAME} • {unitShortName(unit)}: {unitTopic(unit)}
              </p>
              <h1 className="text-xl sm:text-2xl 2xl:text-3xl font-black leading-snug text-white">{lesson.title}</h1>
              <p className="text-xs sm:text-sm font-semibold text-slate-300">
                الأسبوع {lesson.weeks.join(' و ')}{pages ? ` • صفحات الكتاب ${pages}` : ''}
              </p>
            </div>
            <button type="button" onClick={onBackToLessons} className="ds-focus self-start shrink-0 inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-sm font-bold text-white cursor-pointer">
              <ArrowRight className="w-4 h-4" aria-hidden />
              العودة إلى الدروس
            </button>
          </div>
        </div>
      </header>

      {/* Five-tab navigation */}
      <div className="sticky top-16 lg:top-0 z-30 -mx-4 px-4 sm:mx-0 sm:px-0 py-2 bg-canvas/95 backdrop-blur print:hidden">
        <div role="tablist" aria-label="أقسام الدرس" className="flex gap-1.5 px-1.5 pt-2.5 pb-3 bg-white border border-line rounded-2xl shadow-sm overflow-x-auto scrollbar-none">
          {LESSON_TABS.map((t, i) => {
            const selected = t.id === tab;
            const Icon = t.icon;
            const available = t.available(resources);
            return (
              <button
                key={t.id}
                ref={el => { tabRefs.current[t.id] = el; }}
                type="button"
                role="tab"
                id={`lesson-tab-${t.id}`}
                aria-selected={selected}
                aria-controls={`lesson-panel-${t.id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => onTabChange(t.id)}
                onKeyDown={e => onTabKey(e, i)}
                className={`tab-3d ds-focus shrink-0 md:flex-1 flex items-center justify-center gap-2 h-12 px-4 rounded-xl text-base font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  selected ? '' : 'text-ink-soft hover:bg-surface hover:text-ink'
                }`}
              >
                <Icon className="w-5 h-5" aria-hidden />
                <span>{t.label}</span>
                {t.id === 'questions' && resources.questions > 0 && (
                  <span className={`text-[11px] px-1.5 rounded-md ${selected ? 'bg-white/20' : 'bg-surface text-royal'}`}>{resources.questions}</span>
                )}
                {!available && <span className="sr-only">(غير متاح لهذا الدرس)</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab panels */}
      <div className="mt-4 min-h-[50vh]">
        {tab !== 'whiteboard' && (
          <div role="tabpanel" id={`lesson-panel-${tab}`} aria-labelledby={`lesson-tab-${tab}`}>
            {tab === 'explain' && <ZakerLiView key="explain" {...zakerProps} section="explain" initialMode="infographic" />}
            {tab === 'comparison' && <ZakerLiView key="comparison" {...zakerProps} section="comparison" />}
            {tab === 'infographic' && <ZakerLiView key="infographic" {...zakerProps} section="infographic" initialMode="poster" />}
            {tab === 'questions' && (
              <LessonQuestions lessonId={lesson.id} answeredQuestionIds={answeredQuestionIds} onAnswerSubmit={onAnswerSubmit} />
            )}
          </div>
        )}

        {tab === 'whiteboard' && !whiteboardSrc && (
          <div role="tabpanel" id="lesson-panel-whiteboard" aria-labelledby="lesson-tab-whiteboard">
            <EmptyState
              icon={Presentation}
              title="السبورة الذكية غير متاحة لهذا الدرس حالياً"
              description="سبورة الشرح المتحركة متوفرة حالياً لدرسي الوحدة الثالثة: نظم الغابات، ونظم الحشائش والصحاري."
            />
          </div>
        )}

        {whiteboardSrc && whiteboardOpened && (
          <div
            role="tabpanel"
            id="lesson-panel-whiteboard"
            aria-labelledby="lesson-tab-whiteboard"
            hidden={tab !== 'whiteboard'}
            className="space-y-3"
          >
            <div className="flex justify-end">
              <a href={whiteboardSrc} target="_blank" rel="noopener" className={buttonStyles.secondary}>
                <ExternalLink className="w-4 h-4" aria-hidden />
                فتح السبورة في نافذة مستقلة
              </a>
            </div>
            <iframe
              key={whiteboardSrc}
              src={whiteboardSrc}
              title={`السبورة الذكية: ${lesson.title}`}
              allow="fullscreen; autoplay"
              allowFullScreen
              className="w-full h-[78vh] min-h-[32rem] rounded-3xl border border-line bg-white shadow-sm"
            />
          </div>
        )}
      </div>

      {/* Previous / next lesson in curriculum order */}
      <nav aria-label="التنقل بين الدروس" className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3 print:hidden">
        {prev ? (
          <button type="button" onClick={() => onSelectLesson(prev.lesson.id)} className="ds-focus flex items-center gap-3 p-4 rounded-2xl bg-white border border-line hover:border-royal/40 text-right cursor-pointer">
            <ChevronRight className="w-5 h-5 text-royal shrink-0" aria-hidden />
            <span className="min-w-0">
              <span className="block text-xs font-bold text-ink-soft">الدرس السابق</span>
              <span className="block text-sm font-black text-ink truncate">{prev.lesson.title}</span>
            </span>
          </button>
        ) : <span className="hidden sm:block" />}
        {next && (
          <button type="button" onClick={() => onSelectLesson(next.lesson.id)} className="ds-focus flex items-center justify-end gap-3 p-4 rounded-2xl bg-white border border-line hover:border-royal/40 text-left cursor-pointer">
            <span className="min-w-0">
              <span className="block text-xs font-bold text-ink-soft">الدرس التالي</span>
              <span className="block text-sm font-black text-ink truncate">{next.lesson.title}</span>
            </span>
            <ChevronLeft className="w-5 h-5 text-royal shrink-0" aria-hidden />
          </button>
        )}
      </nav>
    </div>
  );
};
