/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { UNITS_DATA } from './data/curriculumUnits';
import { QUESTIONS_DATABASE } from './data/questionsData';
import { QUESTION_BANK } from './data/questionBank';
import { SavedExam, loadSavedExam, clearSavedExam } from './utils/examSession';
import { AnswerEvaluationResult, ExamConfig, ExamResult, StudentProgress } from './types/assessment';
import { soundEffects } from './utils/soundEffects';
import { AppSidebar } from './components/layout/AppSidebar';
import { HomeSections } from './components/HomeSections';
import { LessonsDirectory } from './components/LessonsDirectory';
import { LessonWorkspace } from './components/lesson/LessonWorkspace';
import { LessonTabId } from './components/lesson/lessonTabs';
import { AssessmentsHub, AssessmentToolHeader } from './components/AssessmentsHub';
import { PageHeader } from './components/ui/primitives';
import { FilePlus2, Library } from 'lucide-react';
import { WeeklyAssessmentsView } from './components/WeeklyAssessmentsView';
import { NovemberReviewView } from './components/NovemberReviewView';
import { SkillPracticeView } from './components/SkillPracticeView';
import { SmartExamGenerator } from './components/SmartExamGenerator';
import { ActiveExam } from './components/ActiveExam';
import { ExamResultView } from './components/ExamResultView';
import { StudentDashboard } from './components/StudentDashboard';
import { SolutionGuide } from './components/SolutionGuide';
import { TextbookPageModal } from './components/TextbookPageModal';
import { ZakerLiView } from './components/ZakerLiView';
import { AdminDashboard } from './components/AdminDashboard';
import { calculatePoints } from './utils/arabicValidation';
import { ASSESSMENT_TABS, resolveTabDestination, sectionForTab } from './utils/navigationConfig';

const INITIAL_PROGRESS: StudentProgress = {
  studentName: 'طالب متميز',
  points: 120,
  level: 1,
  answeredQuestionIds: [],
  correctQuestionIds: [],
  incorrectQuestionIds: [],
  completedWeeks: [],
  completedLessons: [],
  streakDays: 3,
  lastActiveDate: new Date().toISOString(),
  examHistory: [],
  badges: [
    {
      id: 'first_step',
      title: 'الخطوة الأولى',
      description: 'حل أول سؤال في المنصة بنجاح',
      icon: '🌱',
      unlockedAt: new Date().toISOString(),
    },
    {
      id: 'explorer',
      title: 'خبير الخرائط',
      description: 'إجابة 5 أسئلة تضاريس وخرائط بدقة',
      icon: '🧭',
      unlockedAt: new Date().toISOString(),
    },
    {
      id: 'exam_master',
      title: 'بطل الاختبارات',
      description: 'اجتياز اختبار مخصص بنسبة 80% أو أكثر',
      icon: '🏆',
    },
    {
      id: 'perfectionist',
      title: 'العلامة الكاملة',
      description: 'الحصول على 100% في أي تقييم أسبوعي',
      icon: '⭐',
    },
  ],
};

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('home');
  const [progress, setProgress] = useState<StudentProgress>(() => {
    try {
      const saved = localStorage.getItem('iee_arabic_progress_g6');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_PROGRESS;
  });

  // Active exam state
  const [activeExamConfig, setActiveExamConfig] = useState<ExamConfig | null>(null);
  const [activeExamQuestions, setActiveExamQuestions] = useState<typeof QUESTIONS_DATABASE>([]);
  const [lastExamResult, setLastExamResult] = useState<ExamResult | null>(null);
  const [pendingExitTab, setPendingExitTab] = useState<string | null>(null);
  const [lastExamFromBank, setLastExamFromBank] = useState<boolean>(false);
  const [savedExam, setSavedExam] = useState<SavedExam | null>(() => loadSavedExam());
  const [resumeExam, setResumeExam] = useState<SavedExam | null>(null);
  const [confirmDiscardExam, setConfirmDiscardExam] = useState(false);
  // ActiveExam saves on unmount; re-read once the exam screen closes so the resume bar shows the latest progress.
  useEffect(() => {
    if (!activeExamConfig) setSavedExam(loadSavedExam());
  }, [activeExamConfig]);
  const [textbookModalOpen, setTextbookModalOpen] = useState<boolean>(false);
  const [selectedLessonForInfographic, setSelectedLessonForInfographic] = useState<string>('u1_l1');
  const [lessonTab, setLessonTab] = useState<LessonTabId>('explain');
  const [zakerLiMode, setZakerLiMode] = useState<'infographic' | 'poster'>('infographic');
  const [modeRequestNonce, setModeRequestNonce] = useState<number>(0);
  const [levelUpNotice, setLevelUpNotice] = useState<{ level: number; message: string } | null>(null);

  const navigateToTab = (tab: string) => {
    const dest = resolveTabDestination(tab);
    if (dest.zakerLiMode) {
      setZakerLiMode(dest.zakerLiMode);
      setModeRequestNonce(n => n + 1);
    }
    setActiveTab(dest.activeTab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Any "open this lesson's explanation" link lands in the lesson workspace on its الشرح tab.
  const openLesson = (lessonId: string, tab: LessonTabId = 'explain') => {
    setSelectedLessonForInfographic(lessonId);
    setLessonTab(tab);
    setActiveTab('lesson');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const handleOpenLessonInfographic = (lessonId: string) => openLesson(lessonId);

  // Font size setting (normal: 18px, large: 20px, xlarge: 22px)
  const [fontSize, setFontSize] = useState<'normal' | 'large' | 'xlarge'>(() => {
    try {
      const saved = localStorage.getItem('iee_font_size');
      if (saved === 'normal' || saved === 'large' || saved === 'xlarge') return saved;
    } catch (e) {
      console.error(e);
    }
    return 'normal';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-font-size', fontSize);
    try {
      localStorage.setItem('iee_font_size', fontSize);
    } catch (e) {
      console.error(e);
    }
  }, [fontSize]);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('iee_arabic_progress_g6', JSON.stringify(progress));
    } catch (e) {
      console.error(e);
    }
  }, [progress]);

  const triggerLevelCelebration = (newLevel: number, badgeUnlockedTitle?: string) => {
    setLevelUpNotice({
      level: newLevel,
      message: badgeUnlockedTitle
        ? `🏆 إنجاز جديد: فتحت وسام «${badgeUnlockedTitle}» ووصلت للمستوى ${newLevel}!`
        : `🎉 أحسنت! ارتقيت إلى المستوى ${newLevel}!`,
    });
    setTimeout(() => {
      soundEffects.play('level_up');
    }, 650);
    setTimeout(() => {
      setLevelUpNotice(null);
    }, 4500);
  };

  // Handle single question answers in Weekly/Skill/ZakerLi view
  const handleAnswerSubmit = (
    questionId: string,
    isCorrect: boolean,
    _studentAnswer: string,
    evaluation?: AnswerEvaluationResult
  ) => {
    const q = QUESTIONS_DATABASE.find(item => item.id === questionId);
    if (!q) return;

    const fullPoints = calculatePoints(q.difficulty, true);
    const earned =
      evaluation?.status === 'correct' || isCorrect
        ? fullPoints
        : evaluation?.status === 'partially_correct'
          ? Math.max(3, Math.round(fullPoints * 0.5))
          : 2;

    setProgress(prev => {
      const answeredSet = new Set(prev.answeredQuestionIds);
      answeredSet.add(questionId);

      const correctSet = new Set(prev.correctQuestionIds);
      const incorrectSet = new Set(prev.incorrectQuestionIds);

      if (isCorrect) {
        correctSet.add(questionId);
        incorrectSet.delete(questionId);
      } else {
        incorrectSet.add(questionId);
      }

      const newPoints = prev.points + earned;
      const prevLevel = prev.level || Math.floor(prev.points / 100) + 1;
      const newLevel = Math.floor(newPoints / 100) + 1;

      let unlockedBadgeTitle: string | undefined;
      const updatedBadges = prev.badges.map(b => {
        if (b.id === 'first_step' && !b.unlockedAt) {
          unlockedBadgeTitle = b.title;
          return { ...b, unlockedAt: new Date().toISOString() };
        }
        return b;
      });

      if (newLevel > prevLevel || unlockedBadgeTitle) {
        triggerLevelCelebration(newLevel, unlockedBadgeTitle);
      }

      return {
        ...prev,
        points: newPoints,
        level: newLevel,
        answeredQuestionIds: Array.from(answeredSet),
        correctQuestionIds: Array.from(correctSet),
        incorrectQuestionIds: Array.from(incorrectSet),
        badges: updatedBadges,
      };
    });
  };

  // Launch customized exam
  const handleStartExam = (config: ExamConfig) => {
    setLastExamFromBank(Boolean(config.fromQuestionBank));
    let pool = (config.fromQuestionBank ? QUESTION_BANK : QUESTIONS_DATABASE).filter(q => config.selectedLessonIds.includes(q.lessonId));

    if (config.randomize) {
      pool = [...pool].sort(() => Math.random() - 0.5);
    }

    const selectedPool = pool.slice(0, config.questionCount);
    setResumeExam(null);
    setActiveExamConfig(config);
    setActiveExamQuestions(selectedPool);
    setLastExamResult(null);
  };

  // Continue the exam saved on this device, from the same question, answers and remaining time.
  const handleResumeExam = () => {
    const saved = loadSavedExam();
    if (!saved) {
      setSavedExam(null);
      return;
    }
    setLastExamFromBank(Boolean(saved.config.fromQuestionBank));
    setResumeExam(saved);
    setActiveExamConfig(saved.config);
    setActiveExamQuestions(saved.questions);
    setLastExamResult(null);
    setActiveTab('generator');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFinishExam = (result: ExamResult) => {
    setLastExamResult(result);
    setActiveExamConfig(null);

    // Update progress with exam rewards
    setProgress(prev => {
      const earned = Math.round(result.score * 15);
      const updatedHistory = [result, ...prev.examHistory];
      let unlockedBadgeTitle: string | undefined;

      const updatedBadges = prev.badges.map(b => {
        if (b.id === 'exam_master' && result.percentage >= 80 && !b.unlockedAt) {
          unlockedBadgeTitle = b.title;
          return { ...b, unlockedAt: new Date().toISOString() };
        }
        if (b.id === 'perfectionist' && result.percentage === 100 && !b.unlockedAt) {
          unlockedBadgeTitle = b.title;
          return { ...b, unlockedAt: new Date().toISOString() };
        }
        return b;
      });

      const newPoints = prev.points + earned;
      const prevLevel = prev.level || Math.floor(prev.points / 100) + 1;
      const newLevel = Math.floor(newPoints / 100) + 1;

      if (newLevel > prevLevel || unlockedBadgeTitle) {
        triggerLevelCelebration(newLevel, unlockedBadgeTitle);
      }

      return {
        ...prev,
        points: newPoints,
        level: newLevel,
        examHistory: updatedHistory,
        badges: updatedBadges,
      };
    });
  };

  const handleRetakeExam = () => {
    if (!lastExamResult) return;
    const config: ExamConfig = {
      title: lastExamResult.examTitle,
      selectedLessonIds: UNITS_DATA.flatMap(u => u.lessons.map(l => l.id)),
      questionCount: lastExamResult.totalQuestions,
      mode: 'formal',
      durationMinutes: 20,
      randomize: true,
      fromQuestionBank: lastExamFromBank,
    };
    handleStartExam(config);
  };

  return (
    <div className="min-h-screen bg-canvas flex flex-col lg:flex-row font-sans text-ink" dir="rtl">

      <AppSidebar
        activeSection={sectionForTab(activeExamConfig ? 'generator' : activeTab)}
        activeTab={activeExamConfig ? 'generator' : activeTab}
        onNavigate={(tab) => {
          if (activeExamConfig) {
            setPendingExitTab(tab);
          } else {
            navigateToTab(tab);
          }
        }}
        points={progress.points}
        studentName={progress.studentName}
        onOpenTextbook={() => setTextbookModalOpen(true)}
        fontSize={fontSize}
        setFontSize={setFontSize}
      />

      <div className="flex-1 min-w-0 flex flex-col">
      
      {/* In-page "leave exam?" dialog: native confirm() is blocked in some in-app browsers, which froze every nav button during an exam */}
      {pendingExitTab && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="exit-exam-title">
          <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-6 text-center">
            <p id="exit-exam-title" className="font-black text-slate-900 mb-1">هل تريد الخروج من الاختبار الآن؟</p>
            <p className="text-sm font-bold text-slate-500 mb-5">سيتم حفظ تقدمك على هذا الجهاز، ويمكنك استكمال الاختبار لاحقاً من حيث توقفت.</p>
            <div className="flex gap-3">
              <button
                autoFocus
                onClick={() => setPendingExitTab(null)}
                className="flex-1 bg-blue-700 hover:bg-blue-800 text-white font-black py-2.5 rounded-xl cursor-pointer"
              >
                متابعة الاختبار
              </button>
              <button
                onClick={() => {
                  const tab = pendingExitTab;
                  setPendingExitTab(null);
                  setActiveExamConfig(null);
                  navigateToTab(tab);
                }}
                className="flex-1 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 font-black py-2.5 rounded-xl cursor-pointer"
              >
                💾 حفظ والخروج
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global Textbook Page Lightbox Modal */}
      <TextbookPageModal
        initialPage={1}
        isOpen={textbookModalOpen}
        onClose={() => setTextbookModalOpen(false)}
      />

      {/* Level / Achievement Celebration Toast */}
      {levelUpNotice && (
        <div
          role="status"
          className="fixed bottom-5 left-5 z-50 max-w-sm bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-400 text-slate-950 font-black text-sm px-5 py-3.5 rounded-2xl shadow-2xl border-2 border-white flex items-center gap-3 animate-in fade-in slide-in-from-bottom-4 duration-300"
        >
          <span className="text-xl">🏅</span>
          <span>{levelUpNotice.message}</span>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-6 lg:py-10">
        
        {/* Unfinished exam saved on this device */}
        {!activeExamConfig && savedExam && (
          <div className="max-w-4xl mx-auto mb-6 bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center gap-3 shadow-sm" role="status">
            <div className="flex-1 min-w-0">
              <p className="font-black text-amber-950 text-sm sm:text-base">📝 لديك اختبار لم يكتمل: {savedExam.config.title}</p>
              <p className="text-xs sm:text-sm font-bold text-amber-800">
                أجبت عن {Object.keys(savedExam.answers).length} من {savedExam.questions.length} سؤال — يمكنك الاستكمال من حيث توقفت.
              </p>
            </div>
            <div className="flex gap-2 shrink-0">
              <button
                onClick={handleResumeExam}
                className="flex-1 sm:flex-none bg-blue-700 hover:bg-blue-800 text-white font-black text-sm px-4 py-2.5 rounded-xl cursor-pointer active:scale-95"
              >
                ▶️ استكمال الاختبار
              </button>
              <button
                onClick={() => {
                  if (confirmDiscardExam) {
                    clearSavedExam();
                    setSavedExam(null);
                    setConfirmDiscardExam(false);
                  } else {
                    setConfirmDiscardExam(true);
                  }
                }}
                onBlur={() => setConfirmDiscardExam(false)}
                className="flex-1 sm:flex-none bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 font-bold text-sm px-4 py-2.5 rounded-xl cursor-pointer"
              >
                {confirmDiscardExam ? 'اضغط مرة أخرى للحذف' : '🗑️ حذف'}
              </button>
            </div>
          </div>
        )}

        {/* If an exam is currently being taken */}
        {activeExamConfig ? (
          <ActiveExam
            config={activeExamConfig}
            questions={activeExamQuestions}
            onFinishExam={handleFinishExam}
            onCancelExam={() => setActiveExamConfig(null)}
            resume={resumeExam}
          />
        ) : lastExamResult && activeTab === 'generator' ? (
          <ExamResultView
            result={lastExamResult}
            onRetake={handleRetakeExam}
            onNewExam={() => setLastExamResult(null)}
          />
        ) : (
          <>
            {activeTab === 'home' && (
              <HomeSections studentName={progress.studentName} onOpen={navigateToTab} />
            )}

            {activeTab === 'lessons' && (
              <LessonsDirectory
                units={UNITS_DATA}
                answeredQuestionIds={progress.answeredQuestionIds}
                onHome={() => navigateToTab('home')}
                onOpenLesson={(id) => openLesson(id)}
              />
            )}

            {activeTab === 'lesson' && (
              <LessonWorkspace
                units={UNITS_DATA}
                allQuestions={QUESTIONS_DATABASE}
                lessonId={selectedLessonForInfographic}
                tab={lessonTab}
                answeredQuestionIds={progress.answeredQuestionIds}
                onTabChange={setLessonTab}
                onSelectLesson={(id) => openLesson(id, lessonTab)}
                onBackToLessons={() => navigateToTab('lessons')}
                onHome={() => navigateToTab('home')}
                onAnswerSubmit={handleAnswerSubmit}
                onOpenTextbookPage={(_page) => setTextbookModalOpen(true)}
                onOpenAdmin={() => navigateToTab('admin_infographics')}
              />
            )}

            {/* Standalone «ذاكر لي» view: the all-lessons poster gallery opened from the sidebar */}
            {activeTab === 'zaker_li' && (
              <ZakerLiView
                units={UNITS_DATA}
                allQuestions={QUESTIONS_DATABASE}
                selectedLessonId={selectedLessonForInfographic}
                onSelectLesson={(lessonId) => setSelectedLessonForInfographic(lessonId)}
                onAnswerSubmit={handleAnswerSubmit}
                onOpenTextbookPage={(_page) => setTextbookModalOpen(true)}
                onOpenAdminDashboard={() => navigateToTab('admin_infographics')}
                onGoHome={() => navigateToTab('home')}
                initialMode={zakerLiMode}
                modeRequestNonce={modeRequestNonce}
              />
            )}

            {activeTab === 'admin_infographics' && (
              <AdminDashboard
                units={UNITS_DATA}
                onPreviewLesson={(lessonId) => openLesson(lessonId)}
                onClose={() => navigateToTab('lessons')}
              />
            )}

            {activeTab === 'assessments' && (
              <AssessmentsHub onHome={() => navigateToTab('home')} onOpen={navigateToTab} />
            )}

            {ASSESSMENT_TABS.includes(activeTab) && (
              <AssessmentToolHeader tab={activeTab} onHome={() => navigateToTab('home')} onOpen={navigateToTab} />
            )}

            {activeTab === 'weekly' && (
              <WeeklyAssessmentsView
                units={UNITS_DATA}
                allQuestions={QUESTIONS_DATABASE}
                onAnswerSubmit={handleAnswerSubmit}
                onOpenInfographic={handleOpenLessonInfographic}
              />
            )}

            {activeTab === 'november_review' && (
              <NovemberReviewView
                onAnswerSubmit={handleAnswerSubmit}
                onOpenInfographic={handleOpenLessonInfographic}
              />
            )}

            {activeTab === 'question_bank' && (
              <>
                <div className="max-w-5xl mx-auto">
                  <PageHeader
                    crumbs={[{ label: 'الرئيسية', onClick: () => navigateToTab('home') }, { label: 'بنك الأسئلة' }]}
                    icon={Library}
                    title="بنك الأسئلة"
                    description={`${QUESTION_BANK.length} سؤال اختيار من متعدد من كل التقييمات، مصنفة حسب الوحدة والأسبوع والقسم. نفس الأسئلة تظهر في تبويب «أسئلة بنك الأسئلة» داخل كل درس.`}
                  />
                </div>
                <WeeklyAssessmentsView
                  units={UNITS_DATA}
                  allQuestions={QUESTION_BANK}
                  onAnswerSubmit={handleAnswerSubmit}
                  onOpenInfographic={handleOpenLessonInfographic}
                />
              </>
            )}

            {activeTab === 'skills' && (
              <SkillPracticeView
                allQuestions={QUESTIONS_DATABASE}
                onAnswerSubmit={handleAnswerSubmit}
                onOpenInfographic={handleOpenLessonInfographic}
              />
            )}

            {activeTab === 'generator' && (
              <>
                <div className="max-w-5xl mx-auto">
                  <PageHeader
                    crumbs={[{ label: 'الرئيسية', onClick: () => navigateToTab('home') }, { label: 'إنشاء امتحان' }]}
                    icon={FilePlus2}
                    title="إنشاء امتحان"
                    description="ثلاث خطوات: اختر الدروس، اضبط عدد الأسئلة والوقت ونوع الامتحان، ثم ابدأ."
                  />
                  <ol className="grid grid-cols-3 gap-2 mb-2 text-center">
                    {['اختر الدروس', 'اضبط الإعدادات', 'ابدأ الامتحان'].map((step, i) => (
                      <li key={step} className="flex flex-col sm:flex-row items-center justify-center gap-2 bg-white border border-line rounded-2xl py-3 px-2 text-xs sm:text-sm font-black text-ink">
                        <span className="w-7 h-7 rounded-full bg-royal text-white flex items-center justify-center text-xs shrink-0">{i + 1}</span>
                        {step}
                      </li>
                    ))}
                  </ol>
                </div>
                <SmartExamGenerator
                  units={UNITS_DATA}
                  onStartExam={handleStartExam}
                />
              </>
            )}

            {activeTab === 'progress' && (
              <StudentDashboard
                progress={progress}
                totalQuestionsBank={QUESTIONS_DATABASE.length}
                onUpdateName={(name) => setProgress(p => ({ ...p, studentName: name }))}
                onResetProgress={() => setProgress(INITIAL_PROGRESS)}
              />
            )}

            {activeTab === 'solutions' && (
              <SolutionGuide />
            )}
          </>
        )}

      </main>

      {/* Footer with Brand Copyright */}
      <footer className="bg-white border-t border-line mt-16 py-8 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <img 
              src="assets/aistudio/WhatsApp_Image_2026-10-28_at_3.07.39_PM_2048e88f.jpeg" 
              alt="Logo" 
              className="w-8 h-8 object-contain rounded-full border border-amber-300"
            />
            <span className="font-bold text-slate-800">
              International Education Egypt © 2026/2027
            </span>
          </div>
          <div className="text-center sm:text-left">
            <span>جميع الحقوق محفوظة لمنهاج التقييمات والأداءات التفاعلية • الصف الثاني الإعدادي</span>
          </div>
        </div>
      </footer>
      </div>

    </div>
  );
}
