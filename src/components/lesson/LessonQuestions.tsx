import React, { useMemo, useState } from 'react';
import { ListChecks, Search } from 'lucide-react';
import { AnswerEvaluationResult } from '../../types/assessment';
import { QUESTION_BANK } from '../../data/questionBank';
import { normalizeArabicText } from '../../utils/arabicValidation';
import { QuestionCard } from '../QuestionCard';
import { EmptyState } from '../ui/primitives';

interface LessonQuestionsProps {
  lessonId: string;
  answeredQuestionIds: string[];
  onAnswerSubmit: (questionId: string, isCorrect: boolean, studentAnswer: string, evaluation?: AnswerEvaluationResult) => void;
}

/** The lesson's questions, read straight from the shared question bank (single source of truth). */
export const LessonQuestions: React.FC<LessonQuestionsProps> = ({ lessonId, answeredQuestionIds, onAnswerSubmit }) => {
  const [section, setSection] = useState('all');
  const [difficulty, setDifficulty] = useState('all');
  const [query, setQuery] = useState('');

  const lessonQuestions = useMemo(() => QUESTION_BANK.filter(q => q.lessonId === lessonId), [lessonId]);
  const sections = Array.from(new Set(lessonQuestions.map(q => q.section)));
  const difficulties = Array.from(new Set(lessonQuestions.map(q => q.difficulty)));
  const answered = new Set(answeredQuestionIds);
  const doneCount = lessonQuestions.filter(q => answered.has(q.id)).length;

  const nq = normalizeArabicText(query);
  const shown = lessonQuestions.filter(
    q =>
      (section === 'all' || q.section === section) &&
      (difficulty === 'all' || q.difficulty === difficulty) &&
      (!nq || normalizeArabicText(q.prompt).includes(nq))
  );

  if (lessonQuestions.length === 0) {
    return <EmptyState icon={ListChecks} title="لا توجد أسئلة لهذا الدرس في بنك الأسئلة" description="لم تُسجّل أسئلة مرتبطة بهذا الدرس حتى الآن." />;
  }

  const selectCls = 'ds-focus h-10 px-3 rounded-xl border border-line bg-white text-sm font-bold text-ink';

  return (
    <div className="space-y-5">
      <div className="bg-white border border-line rounded-2xl p-3 sm:p-4 shadow-sm flex flex-col lg:flex-row lg:items-center gap-3">
        <label className="relative flex-1 min-w-0">
          <span className="sr-only">ابحث في أسئلة الدرس</span>
          <Search className="w-5 h-5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="ابحث في نص السؤال…"
            className="ds-focus w-full h-10 pr-10 pl-3 rounded-xl border border-line bg-canvas text-sm font-semibold text-ink placeholder:text-slate-400"
          />
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <select value={section} onChange={e => setSection(e.target.value)} className={selectCls} aria-label="القسم">
            <option value="all">كل الأقسام</option>
            {sections.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select value={difficulty} onChange={e => setDifficulty(e.target.value)} className={selectCls} aria-label="مستوى الصعوبة">
            <option value="all">كل المستويات</option>
            {difficulties.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-sm font-bold text-ink-soft">
        <span>عرض {shown.length} من {lessonQuestions.length} سؤال</span>
        <span className="bg-teal-soft text-teal-muted px-3 py-1 rounded-full">أجبت عن {doneCount} من {lessonQuestions.length}</span>
      </div>

      {shown.length === 0 ? (
        <EmptyState icon={Search} title="لا توجد أسئلة مطابقة" description="غيّر كلمة البحث أو القسم أو مستوى الصعوبة." />
      ) : (
        shown.map((q, idx) => (
          <QuestionCard
            key={q.id}
            question={q}
            questionIndex={idx}
            totalQuestions={shown.length}
            mode="practice"
            onAnswerSubmit={onAnswerSubmit}
          />
        ))
      )}
    </div>
  );
};
