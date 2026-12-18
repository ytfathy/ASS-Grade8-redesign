import { BookOpenText, Image, ListChecks, LucideIcon, Presentation, Scale } from 'lucide-react';
import { LessonResources } from '../../data/lessonResources';

export type LessonTabId = 'explain' | 'comparison' | 'infographic' | 'questions' | 'whiteboard';

export interface LessonTabDef {
  id: LessonTabId;
  label: string;
  icon: LucideIcon;
  available: (r: LessonResources) => boolean;
}

/** The same five tabs, in the same order, for every lesson. */
export const LESSON_TABS: LessonTabDef[] = [
  { id: 'explain', label: 'الشرح', icon: BookOpenText, available: r => r.explanation },
  { id: 'comparison', label: 'المقارنات', icon: Scale, available: r => r.comparison },
  { id: 'infographic', label: 'الإنفوجرافيك', icon: Image, available: r => r.infographic },
  { id: 'questions', label: 'أسئلة بنك الأسئلة', icon: ListChecks, available: r => r.questions > 0 },
  { id: 'whiteboard', label: 'السبورة الذكية', icon: Presentation, available: r => r.whiteboard },
];
