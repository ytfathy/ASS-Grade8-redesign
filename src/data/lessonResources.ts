import { UNITS_DATA } from './curriculumUnits';
import { INFOGRAPHICS_DATABASE } from './infographicsDatabase';
import { LESSON_POSTERS } from './lessonPosters';
import { QUESTION_BANK } from './questionBank';
import { Unit } from '../types/assessment';

type Lesson = Unit['lessons'][number];

export const SUBJECT_NAME = 'الدراسات الاجتماعية';

export interface LessonEntry {
  lesson: Lesson;
  unit: Unit;
  /** Position in the original curriculum sequence (all units flattened). */
  index: number;
}

/** Every lesson in original curriculum order, units included. */
export const LESSON_SEQUENCE: LessonEntry[] = UNITS_DATA.flatMap(unit => unit.lessons.map(lesson => ({ lesson, unit }))).map(
  (e, index) => ({ ...e, index })
);

export const findLessonEntry = (lessonId: string) => LESSON_SEQUENCE.find(e => e.lesson.id === lessonId);

/** «الوحدة الأولى» from «الوحدة الأولى: ...». */
export const unitShortName = (unit: Unit) => unit.title.split(':')[0].trim();
export const unitTopic = (unit: Unit) => unit.title.split(':').slice(1).join(':').trim();

export interface LessonResources {
  explanation: boolean;
  comparison: boolean;
  infographic: boolean;
  questions: number;
  whiteboard: boolean;
}

/** Which existing resources a lesson has, read from the same data the tabs display. */
export function getLessonResources(lessonId: string): LessonResources {
  const info = INFOGRAPHICS_DATABASE.find(i => i.lessonId === lessonId);
  const poster = LESSON_POSTERS[lessonId];
  return {
    explanation: Boolean(info),
    comparison: Boolean(info?.comparison || poster?.extraImages?.length),
    infographic: Boolean(poster),
    questions: QUESTION_BANK.filter(q => q.lessonId === lessonId).length,
    whiteboard: Boolean(poster?.whiteboardSrc),
  };
}
