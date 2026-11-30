import React, { useEffect, useRef, useState } from 'react';
import { AgeGroup, ProgressState, TeacherSettings, WorldId } from '../types';
import { AGE_PROFILES, getWorldById } from '../data/worlds';
import { getActivitiesForWorldAndAge } from '../data/activities';
import { audioManager } from '../utils/audioManager';
import { RobotMascotCanvas } from '../three/RobotMascotCanvas';
import { RobotMood } from '../three/robotMascot';
import { ArrowLeft, CheckCircle2, Play, Sparkles, Volume2 } from 'lucide-react';
import { WorldPixarScenery } from './scenery/WorldPixarScenery';
import { GameCardArtwork3D } from './icons/GameCardArtwork3D';

interface WorldViewProps {
  worldId: WorldId;
  ageGroup: AgeGroup;
  onChangeAgeGroup: (age: AgeGroup) => void;
  progress: ProgressState;
  teacherSettings: TeacherSettings;
  isRealAudioPlaying: boolean;
  onSelectActivity: (activityId: string) => void;
  onBackHome: () => void;
}

const WORLD_PIXAR_THEMES: Record<
  WorldId,
  {
    navBorder: string;
    heroBg: string;
    heroShadow: string;
    titleTextShadow: string;
    cardChassis: string[];
    cardShadow: string;
    badgeBg: string;
    playBtn: string;
  }
> = {
  lab: {
    navBorder: 'border-amber-200',
    heroBg: 'bg-gradient-to-br from-amber-500 via-orange-500 to-cyan-600',
    heroShadow: 'shadow-[0_10px_0_#B45309,0_22px_38px_rgba(120,53,15,0.4)]',
    titleTextShadow: '0 3px 0 #9A3412, 0 8px 18px rgba(120,53,15,0.38)',
    cardChassis: [
      'from-amber-400 via-orange-500 to-rose-500',
      'from-sky-400 via-cyan-500 to-blue-600',
      'from-emerald-400 via-teal-500 to-cyan-600',
      'from-violet-500 via-fuchsia-500 to-pink-500',
    ],
    cardShadow: 'shadow-[0_11px_0_#B45309,0_22px_34px_rgba(120,53,15,0.36)]',
    badgeBg: 'from-yellow-300 to-amber-500 text-amber-950',
    playBtn: 'from-yellow-300 via-amber-400 to-orange-500 text-amber-950 shadow-[0_5px_0_#B45309]',
  },
  colors: {
    navBorder: 'border-amber-200',
    heroBg: 'bg-gradient-to-br from-orange-500 via-amber-500 to-rose-600',
    heroShadow: 'shadow-[0_10px_0_#C2410C,0_22px_38px_rgba(124,45,18,0.4)]',
    titleTextShadow: '0 3px 0 #9A3412, 0 8px 18px rgba(124,45,18,0.38)',
    cardChassis: [
      'from-orange-500 via-amber-500 to-rose-500',
      'from-rose-500 via-pink-500 to-orange-500',
      'from-sky-500 via-cyan-500 to-emerald-500',
      'from-fuchsia-500 via-purple-500 to-rose-500',
    ],
    cardShadow: 'shadow-[0_10px_0_#C2410C,0_20px_32px_rgba(124,45,18,0.34)]',
    badgeBg: 'from-yellow-300 to-amber-500 text-amber-950',
    playBtn: 'from-yellow-300 via-amber-400 to-orange-500 text-amber-950 shadow-[0_5px_0_#B45309]',
  },
  inclusive: {
    navBorder: 'border-teal-200',
    heroBg: 'bg-gradient-to-br from-teal-500 via-emerald-600 to-cyan-700',
    heroShadow: 'shadow-[0_10px_0_#0F766E,0_22px_38px_rgba(17,94,89,0.38)]',
    titleTextShadow: '0 3px 0 #115E59, 0 8px 18px rgba(17,94,89,0.35)',
    cardChassis: [
      'from-teal-500 via-emerald-500 to-cyan-600',
      'from-emerald-500 via-teal-500 to-sky-600',
      'from-cyan-600 via-teal-500 to-emerald-600',
      'from-teal-600 via-cyan-600 to-indigo-600',
    ],
    cardShadow: 'shadow-[0_10px_0_#0F766E,0_20px_32px_rgba(17,94,89,0.35)]',
    badgeBg: 'from-amber-200 to-amber-400 text-amber-950',
    playBtn: 'from-amber-200 via-amber-300 to-amber-400 text-amber-950 shadow-[0_5px_0_#B45309]',
  },
  robotics: {
    navBorder: 'border-blue-300',
    heroBg: 'bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-700',
    heroShadow: 'shadow-[0_10px_0_#1E3A8A,0_22px_38px_rgba(15,23,42,0.48)]',
    titleTextShadow: '0 3px 0 #1E3A8A, 0 8px 18px rgba(15,23,42,0.45)',
    cardChassis: [
      'from-blue-600 via-indigo-600 to-cyan-600',
      'from-indigo-600 via-blue-600 to-violet-700',
      'from-cyan-600 via-blue-600 to-indigo-700',
      'from-violet-600 via-indigo-600 to-blue-700',
    ],
    cardShadow: 'shadow-[0_10px_0_#1E3A8A,0_20px_32px_rgba(15,23,42,0.44)]',
    badgeBg: 'from-amber-300 to-orange-500 text-amber-950',
    playBtn: 'from-amber-300 via-amber-400 to-orange-500 text-amber-950 shadow-[0_5px_0_#B45309]',
  },
  nature: {
    navBorder: 'border-emerald-200',
    heroBg: 'bg-gradient-to-br from-emerald-500 via-green-600 to-teal-700',
    heroShadow: 'shadow-[0_10px_0_#15803D,0_22px_38px_rgba(20,83,45,0.4)]',
    titleTextShadow: '0 3px 0 #14532D, 0 8px 18px rgba(20,83,45,0.38)',
    cardChassis: [
      'from-emerald-500 via-green-600 to-teal-600',
      'from-green-500 via-emerald-600 to-cyan-600',
      'from-lime-500 via-green-600 to-emerald-700',
      'from-teal-500 via-emerald-600 to-green-700',
    ],
    cardShadow: 'shadow-[0_10px_0_#15803D,0_20px_32px_rgba(20,83,45,0.36)]',
    badgeBg: 'from-yellow-300 to-amber-500 text-amber-950',
    playBtn: 'from-amber-300 via-amber-400 to-orange-500 text-amber-950 shadow-[0_5px_0_#B45309]',
  },
  smart: {
    navBorder: 'border-violet-200',
    heroBg: 'bg-gradient-to-br from-violet-600 via-purple-600 to-fuchsia-600',
    heroShadow: 'shadow-[0_10px_0_#5B21B6,0_22px_38px_rgba(76,29,149,0.42)]',
    titleTextShadow: '0 3px 0 #4C1D95, 0 8px 18px rgba(76,29,149,0.4)',
    cardChassis: [
      'from-violet-600 via-purple-600 to-indigo-600',
      'from-purple-600 via-fuchsia-600 to-pink-600',
      'from-indigo-600 via-violet-600 to-purple-700',
      'from-fuchsia-600 via-purple-600 to-violet-700',
    ],
    cardShadow: 'shadow-[0_10px_0_#5B21B6,0_20px_32px_rgba(76,29,149,0.38)]',
    badgeBg: 'from-amber-300 to-orange-500 text-amber-950',
    playBtn: 'from-amber-300 via-amber-400 to-orange-500 text-amber-950 shadow-[0_5px_0_#B45309]',
  },
};

export const WorldView: React.FC<WorldViewProps> = ({
  worldId,
  ageGroup,
  onChangeAgeGroup,
  progress,
  teacherSettings,
  isRealAudioPlaying,
  onSelectActivity,
  onBackHome,
}) => {
  const world = getWorldById(worldId);
  const activities = getActivitiesForWorldAndAge(worldId, ageGroup);
  const isAge2 = ageGroup === '2';
  const isInclusive = worldId === 'inclusive';
  const calm = teacherSettings.calmMode || isInclusive;
  const ageInfo = AGE_PROFILES[ageGroup];
  const theme = WORLD_PIXAR_THEMES[worldId];

  const [mascotMood, setMascotMood] = useState<RobotMood>('happy');
  const welcomedLabRef = useRef(false);

  useEffect(() => {
    audioManager.setActiveContext(worldId, null, calm);

    if (worldId === 'lab') {
      welcomedLabRef.current = true;
      audioManager.stopAll();
    }

    return () => {
      welcomedLabRef.current = false;
      audioManager.stopAll();
    };
  }, [worldId, calm, teacherSettings.audioSupport, teacherSettings.muted]);

  const completedInView = activities.filter((a) => progress.completedIds.includes(a.id)).length;

  return (
    <div className="relative min-h-[calc(100vh-72px)] overflow-x-hidden flex flex-col justify-between">
      {/* FULL-VIEWPORT 3D PIXAR WORLD ENVIRONMENT FOR ALL 6 SECTIONS */}
      <WorldPixarScenery worldId={worldId} variant="section" calmMode={calm} />

      {/* FOREGROUND INTERACTIVE UI OVERLAY */}
      <div className="relative z-10 max-w-6xl w-full mx-auto px-4 py-4 sm:px-8 sm:py-6 flex-1 flex flex-col justify-between gap-5">
        {/* Top Floating 3D Navigation & Age Switcher Bar */}
        <div
          className={`flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-sky-50 via-white to-amber-50 rounded-3xl p-3 sm:p-4 border-4 ${theme.navBorder} shadow-[0_8px_0_rgba(15,23,42,0.12),0_14px_26px_rgba(15,23,42,0.22)]`}
        >
          <button
            onClick={() => {
              audioManager.stopAll();
              audioManager.playChime('tap', calm);
              onBackHome();
            }}
            className="pixar-btn-arcade px-5 py-2.5 rounded-2xl bg-gradient-to-b from-sky-400 to-blue-600 border-2 border-white text-white font-display font-extrabold flex items-center gap-2 shadow-[0_4px_0_#1D4ED8] cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
            Басты бетке оралу
          </button>

          {/* 3 Age Profiles */}
          <div className="flex flex-wrap items-center gap-1.5 bg-sky-100/80 p-1.5 rounded-2xl border-2 border-sky-200">
            {(
              [
                { id: '2' as AgeGroup, dot: 'bg-amber-500 border-amber-800', active: 'bg-gradient-to-b from-amber-300 to-amber-500 text-amber-950 shadow-[0_3px_0_#B45309]' },
                { id: '3' as AgeGroup, dot: 'bg-emerald-300 border-emerald-900', active: 'bg-gradient-to-b from-emerald-400 to-emerald-600 text-white shadow-[0_3px_0_#15803D]' },
                { id: '4' as AgeGroup, dot: 'bg-violet-300 border-violet-900', active: 'bg-gradient-to-b from-violet-400 to-violet-600 text-white shadow-[0_3px_0_#5B21B6]' },
              ]
            ).map((btn) => {
              const selected = ageGroup === btn.id;
              return (
                <button
                  key={btn.id}
                  onClick={() => {
                    audioManager.playChime('tap', calm);
                    onChangeAgeGroup(btn.id);
                    setMascotMood('celebrate');
                    setTimeout(() => setMascotMood('happy'), 1200);
                  }}
                  className={`px-4 py-2 rounded-xl font-display font-extrabold text-sm sm:text-base transition-all flex items-center gap-2 cursor-pointer ${
                    selected ? btn.active : 'text-slate-700 hover:text-slate-950'
                  }`}
                >
                  <span className={`w-3 h-3 rounded-full border ${btn.dot}`} />
                  {AGE_PROFILES[btn.id].label}
                </button>
              );
            })}
          </div>

          <div className="px-4 py-2 rounded-2xl bg-gradient-to-b from-amber-300 to-amber-400 border-2 border-white font-display font-black text-amber-950 text-sm sm:text-base tabular-nums shadow-[0_3px_0_#B45309]">
            Орындалды: {completedInView} / {activities.length}
          </div>
        </div>

        {/* Vibrant 3D Pixar Section Hero Plaque with Live 3D Mascot */}
        <div className="flex flex-col items-center pt-1">
          <div
            className={`w-full rounded-[34px] ${theme.heroBg} border-4 border-white p-4 sm:p-6 text-white ${theme.heroShadow} flex flex-col md:flex-row items-center gap-4 sm:gap-6`}
          >
            {/* Live 3D Mascot Window (zero backdrop-blur over WebGL) */}
            <div className="relative w-32 h-32 sm:w-40 sm:h-40 shrink-0 rounded-[28px] bg-gradient-to-b from-white/30 via-white/15 to-black/25 border-3 border-white/80 shadow-inner pointer-events-none overflow-hidden">
              <RobotMascotCanvas
                mood={mascotMood}
                isRealAudioPlaying={isRealAudioPlaying}
                calmMode={calm}
              />
            </div>

            <div className="flex-1 text-center md:text-left space-y-2">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-black/20 border border-white/40 text-xs sm:text-sm font-display font-extrabold text-amber-100">
                <span>{ageInfo.subtitle}</span>
                <span>·</span>
                <span>{world.characterName}</span>
              </div>
              <h1
                className="font-display font-black text-3xl sm:text-4xl lg:text-[42px] tracking-tight text-white"
                style={{ textShadow: theme.titleTextShadow }}
              >
                {world.title}
              </h1>
              <p className="text-white/95 text-sm sm:text-base font-bold leading-snug max-w-2xl">
                {world.description}
              </p>
              {isInclusive && (
                <p className="text-xs sm:text-sm font-extrabold text-amber-100 bg-black/20 border border-white/35 rounded-xl px-3 py-1 inline-block">
                  Уақыт шектеусіз · Жарқылдаусыз · Тыныш ырғақ
                </p>
              )}
            </div>

            <button
              onClick={() => {
                void audioManager.unlockAudio();
                audioManager.setActiveContext(worldId, null, calm);
                void audioManager.playInstruction(`world_${world.id}`);
                setMascotMood('celebrate');
                setTimeout(() => setMascotMood('happy'), 1600);
              }}
              className="pixar-btn-arcade px-6 py-4 rounded-3xl bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 border-3 border-white text-amber-950 font-display font-black text-base sm:text-lg shadow-[0_6px_0_#B45309,0_12px_20px_rgba(120,53,15,0.3)] flex items-center gap-2.5 shrink-0 cursor-pointer"
            >
              <Volume2 className="w-6 h-6" />
              Әлеммен танысу
            </button>
          </div>
        </div>

        {/* 4 VIVID, SATURATED 3D PIXAR GAME CARDS WITH BESPOKE 3D ARTWORK SCENES */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 pb-4">
          {activities.map((act, idx) => {
            const isDone = progress.completedIds.includes(act.id);
            const chassisGrad = theme.cardChassis[idx % theme.cardChassis.length];

            return (
              <button
                key={act.id}
                onClick={() => {
                  audioManager.playChime('tap', calm);
                  onSelectActivity(act.id);
                }}
                className={`pixar-card-3d toy-gloss-3d group text-left p-4 sm:p-5 rounded-[34px] border-4 border-white bg-gradient-to-br ${chassisGrad} ${
                  isDone
                    ? 'ring-4 ring-emerald-300 shadow-[0_10px_0_#15803D,0_22px_36px_rgba(20,83,45,0.42)]'
                    : `ring-3 ring-white/50 hover:ring-amber-300 ${theme.cardShadow}`
                } flex flex-col sm:flex-row items-stretch sm:items-center gap-4 cursor-pointer`}
              >
                {/* Prominent Framed Bespoke 3D Scene Window */}
                <div className="relative w-full sm:w-48 h-40 sm:h-36 shrink-0 rounded-[26px] border-4 border-white shadow-[0_8px_18px_rgba(15,23,42,0.28)] overflow-hidden bg-sky-500 transition-transform duration-200 group-hover:scale-[1.03]">
                  <GameCardArtwork3D activity={act} />

                  {/* 3D Glossy Number Emblem */}
                  <span
                    className={`absolute top-2.5 left-2.5 w-9 h-9 rounded-full border-3 border-white bg-gradient-to-b ${theme.badgeBg} font-display font-black text-base flex items-center justify-center shadow-lg`}
                  >
                    {idx + 1}
                  </span>

                  {isDone && (
                    <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500 border-2 border-white text-xs font-display font-black text-white shadow-md">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      Дайын
                    </span>
                  )}
                </div>

                {/* Bold High-Contrast Card Content */}
                <div className="flex-1 flex flex-col justify-between gap-2 min-w-0">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-black/20 border border-white/30 font-display font-extrabold text-xs text-amber-100">
                        {idx + 1}-ойын · {ageInfo.label}
                      </span>
                    </div>

                    <h3
                      className="font-display font-black text-xl sm:text-2xl leading-tight text-white"
                      style={{ textShadow: '0 2px 0 rgba(15,23,42,0.35)' }}
                    >
                      {act.title}
                    </h3>

                    {!isAge2 && (
                      <p className="text-sm font-bold text-white/95 line-clamp-2 leading-snug">
                        {act.instruction}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span
                      className={`pixar-btn-arcade inline-flex items-center gap-2 px-5 py-2 rounded-2xl border-2 border-white bg-gradient-to-b ${theme.playBtn} font-display font-black text-sm sm:text-base`}
                    >
                      {isAge2 ? <Play className="w-4 h-4 fill-current" /> : <Sparkles className="w-4 h-4" />}
                      Ойнау
                    </span>

                    {!isAge2 && (
                      <span className="text-xs font-extrabold text-white/90 bg-black/15 px-2.5 py-1 rounded-full truncate max-w-[140px]">
                        {act.teacherMeta.developmentalSkills[0]}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
