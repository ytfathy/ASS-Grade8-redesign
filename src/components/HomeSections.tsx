import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { APP_SECTIONS, AppSectionId } from '../utils/navigationConfig';
import { SECTION_ICONS } from './layout/AppSidebar';
import { SUBJECT_NAME } from '../data/lessonResources';

interface HomeSectionsProps {
  studentName: string;
  onOpen: (tab: string) => void;
}

/** Tile gradient, glow and button colours per section. */
const TILE: Record<AppSectionId, { from: string; to: string; glow: string; edge: string; btn: string; btnEdge: string }> = {
  student: { from: '#4f7df0', to: '#1b3fa8', glow: 'rgba(36,83,212,.55)', edge: '#c9d6f3', btn: '#2453d4', btnEdge: '#17368f' },
  assessments: { from: '#3fb3aa', to: '#1f6f6a', glow: 'rgba(42,140,134,.55)', edge: '#c6e3e0', btn: '#2a8c86', btnEdge: '#1a5c58' },
  exam: { from: '#f6a94a', to: '#d46a12', glow: 'rgba(224,123,26,.55)', edge: '#f2dcc3', btn: '#e07b1a', btnEdge: '#9c500c' },
  bank: { from: '#7c6cf0', to: '#4433b8', glow: 'rgba(84,66,214,.55)', edge: '#d6d1f5', btn: '#5442d6', btnEdge: '#33269a' },
};

// Tilt the card toward the pointer (max ~6deg); reset on leave.
const tilt = (e: React.PointerEvent<HTMLButtonElement>) => {
  if (e.pointerType !== 'mouse') return;
  const r = e.currentTarget.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5;
  const y = (e.clientY - r.top) / r.height - 0.5;
  e.currentTarget.style.setProperty('--ry', `${x * 12}deg`);
  e.currentTarget.style.setProperty('--rx', `${-y * 12}deg`);
};
const untilt = (e: React.PointerEvent<HTMLButtonElement>) => {
  e.currentTarget.style.setProperty('--ry', '0deg');
  e.currentTarget.style.setProperty('--rx', '0deg');
};

/** Homepage: exactly the four primary sections, as large 3D buttons. */
export const HomeSections: React.FC<HomeSectionsProps> = ({ studentName, onOpen }) => (
  <div className="max-w-5xl mx-auto">
    <section className="mb-8 sm:mb-10">
      <p className="text-base font-bold text-teal-muted">{SUBJECT_NAME} • الصف الثاني الإعدادي</p>
      <h1 className="text-3xl sm:text-4xl font-bold text-ink mt-1 leading-tight">أهلاً {studentName} 👋</h1>
      <p className="text-lg text-ink-soft mt-2">اختر القسم الذي تريد البدء منه.</p>
    </section>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8 pb-4">
      {APP_SECTIONS.map(s => {
        const Icon = SECTION_ICONS[s.id];
        const c = TILE[s.id];
        return (
          <button
            key={s.id}
            type="button"
            onClick={() => onOpen(s.entryTab)}
            onPointerMove={tilt}
            onPointerLeave={untilt}
            className="card-3d ds-focus text-right rounded-[1.75rem] p-6 sm:p-7 cursor-pointer flex flex-col gap-5 min-h-[15rem]"
            style={{ '--edge': c.edge } as React.CSSProperties}
          >
            <span
              className="tile-3d w-20 h-20 rounded-3xl text-white flex items-center justify-center"
              style={{ '--tile-from': c.from, '--tile-to': c.to, '--tile-glow': c.glow } as React.CSSProperties}
            >
              <Icon className="w-10 h-10" strokeWidth={2.2} aria-hidden />
            </span>
            <span className="flex-1">
              <span className="block text-2xl sm:text-[1.7rem] font-bold text-ink">{s.title}</span>
              <span className="block text-base text-ink-soft mt-2 leading-relaxed">{s.description}</span>
            </span>
            <span
              className="btn-3d self-start inline-flex items-center gap-2 h-12 px-6 rounded-2xl text-base font-bold"
              style={{ '--btn': c.btn, '--btn-edge': c.btnEdge } as React.CSSProperties}
            >
              ابدأ الآن
              <ArrowLeft className="w-5 h-5" aria-hidden />
            </span>
          </button>
        );
      })}
    </div>
  </div>
);
