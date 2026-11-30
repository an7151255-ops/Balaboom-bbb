import React, { useEffect, useState } from 'react';
import { ActivityDefinition, TeacherSettings, WorldId } from '../../types';
import { getWorldById } from '../../data/worlds';
import { audioManager } from '../../utils/audioManager';
import { RobotMood } from '../../three/robotMascot';
import { RobotMascotCanvas } from '../../three/RobotMascotCanvas';
import { RewardCelebration3D } from '../../three/RewardCelebration3D';
import { WorldPixarScenery } from '../scenery/WorldPixarScenery';
import { ScienceLabEngine } from './ScienceLabEngine';
import { DragDropSortEngine } from './DragDropSortEngine';
import { RoboticsCodingEngine } from './RoboticsCodingEngine';
import { ColorMixAndPatternEngine } from './ColorMixAndPatternEngine';
import { DiscoveryAndMathEngine } from './DiscoveryAndMathEngine';
import { SpotChangeAndPairEngine } from './SpotChangeAndPairEngine';
import { MysteryLabEngine } from './MysteryLabEngine';
import { MissingColorEngine } from './MissingColorEngine';
import { RainbowBuilderEngine } from './RainbowBuilderEngine';
import { StarWatchEngine } from './StarWatchEngine';
import { ButterflyGardenEngine } from './ButterflyGardenEngine';
import { RobotBuilderEngine } from './RobotBuilderEngine';
import { RobotMissionEngine } from './RobotMissionEngine';
import { MagicGardenEngine } from './MagicGardenEngine';
import { NumberCompareEngine } from './NumberCompareEngine';
import { ShapeCityEngine } from './ShapeCityEngine';
import {
  ArrowLeft,
  ArrowRight,
  PauseCircle,
  RotateCcw,
  Star,
  Volume2,
} from 'lucide-react';

interface GamePlayerProps {
  activity: ActivityDefinition;
  activityIndex: number;
  totalInWorld: number;
  hasNext: boolean;
  alreadyCompleted?: boolean;
  totalStars?: number;
  isRealAudioPlaying: boolean;
  teacherSettings: TeacherSettings;
  onComplete: (activityId: string, worldId: string) => void;
  onNext: () => void;
  onBackToWorld: () => void;
}

const WORLD_PLAY_SHELL: Record<
  WorldId,
  {
    headerBorder: string;
    plaqueBg: string;
    plaqueShadow: string;
    titleShadow: string;
    promptBox: string;
    stageBg: string;
    stageRing: string;
    stageShadow: string;
  }
> = {
  lab: {
    headerBorder: 'border-amber-200',
    plaqueBg: 'bg-gradient-to-r from-amber-500 via-orange-500 to-cyan-600 text-white',
    plaqueShadow: 'shadow-[0_9px_0_#B45309,0_18px_32px_rgba(120,53,15,0.38)]',
    titleShadow: '0 2px 0 #9A3412',
    promptBox: 'bg-amber-950/30 border-white/45 text-white',
    stageBg: 'bg-gradient-to-b from-amber-50/95 via-white/95 to-sky-100/95',
    stageRing: 'ring-amber-300/85',
    stageShadow: 'shadow-[0_14px_0_#D97706,0_24px_44px_rgba(120,53,15,0.36)]',
  },
  colors: {
    headerBorder: 'border-amber-200',
    plaqueBg: 'bg-gradient-to-r from-orange-500 via-amber-500 to-rose-500 text-white',
    plaqueShadow: 'shadow-[0_9px_0_#C2410C,0_18px_32px_rgba(124,45,18,0.38)]',
    titleShadow: '0 2px 0 #9A3412',
    promptBox: 'bg-amber-950/30 border-white/40 text-white',
    stageBg: 'bg-gradient-to-b from-amber-100/95 via-orange-50/95 to-rose-100/95',
    stageRing: 'ring-amber-300/85',
    stageShadow: 'shadow-[0_14px_0_#D97706,0_24px_44px_rgba(124,45,18,0.36)]',
  },
  inclusive: {
    headerBorder: 'border-teal-200',
    plaqueBg: 'bg-gradient-to-r from-teal-500 via-emerald-600 to-cyan-600 text-white',
    plaqueShadow: 'shadow-[0_9px_0_#0F766E,0_18px_32px_rgba(17,94,89,0.36)]',
    titleShadow: '0 2px 0 #115E59',
    promptBox: 'bg-teal-950/30 border-white/40 text-white',
    stageBg: 'bg-gradient-to-b from-teal-100/95 via-emerald-50/95 to-cyan-100/95',
    stageRing: 'ring-teal-300/85',
    stageShadow: 'shadow-[0_14px_0_#0D9488,0_24px_44px_rgba(17,94,89,0.35)]',
  },
  robotics: {
    headerBorder: 'border-blue-300',
    plaqueBg: 'bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-700 text-white',
    plaqueShadow: 'shadow-[0_9px_0_#1E3A8A,0_18px_32px_rgba(15,23,42,0.46)]',
    titleShadow: '0 2px 0 #1E3A8A',
    promptBox: 'bg-slate-950/35 border-cyan-300/50 text-white',
    stageBg: 'bg-gradient-to-b from-sky-100/95 via-blue-50/95 to-indigo-100/95',
    stageRing: 'ring-blue-400/80',
    stageShadow: 'shadow-[0_14px_0_#1D4ED8,0_24px_44px_rgba(15,23,42,0.46)]',
  },
  nature: {
    headerBorder: 'border-emerald-200',
    plaqueBg: 'bg-gradient-to-r from-emerald-500 via-green-600 to-teal-600 text-white',
    plaqueShadow: 'shadow-[0_9px_0_#15803D,0_18px_32px_rgba(20,83,45,0.38)]',
    titleShadow: '0 2px 0 #14532D',
    promptBox: 'bg-emerald-950/30 border-white/40 text-white',
    stageBg: 'bg-gradient-to-b from-emerald-100/95 via-lime-50/95 to-green-200/95',
    stageRing: 'ring-emerald-300/85',
    stageShadow: 'shadow-[0_14px_0_#16A34A,0_24px_44px_rgba(20,83,45,0.36)]',
  },
  smart: {
    headerBorder: 'border-violet-200',
    plaqueBg: 'bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 text-white',
    plaqueShadow: 'shadow-[0_9px_0_#5B21B6,0_18px_32px_rgba(76,29,149,0.4)]',
    titleShadow: '0 2px 0 #4C1D95',
    promptBox: 'bg-violet-950/35 border-white/40 text-white',
    stageBg: 'bg-gradient-to-b from-violet-100/95 via-fuchsia-50/95 to-purple-200/95',
    stageRing: 'ring-violet-300/85',
    stageShadow: 'shadow-[0_14px_0_#7C3AED,0_24px_44px_rgba(76,29,149,0.38)]',
  },
};

export const GamePlayer: React.FC<GamePlayerProps> = ({
  activity,
  activityIndex,
  totalInWorld,
  hasNext,
  alreadyCompleted = false,
  totalStars = 0,
  isRealAudioPlaying,
  teacherSettings,
  onComplete,
  onNext,
  onBackToWorld,
}) => {
  const world = getWorldById(activity.worldId);
  const isAge2 = activity.ageGroup === '2';
  const isLab = activity.worldId === 'lab';
  const isInclusive = activity.worldId === 'inclusive';
  const calm = teacherSettings.calmMode || isInclusive;
  const shell = WORLD_PLAY_SHELL[activity.worldId];

  const [robotMood, setRobotMood] = useState<RobotMood>('idle');
  const [statusMessage, setStatusMessage] = useState<string>(activity.instruction);
  const [completed, setCompleted] = useState(false);
  const [earnedNewStar, setEarnedNewStar] = useState(false);
  const [retryToast, setRetryToast] = useState<string | null>(null);
  const [runKey, setRunKey] = useState(0);
  const [breakOpen, setBreakOpen] = useState(false);

  useEffect(() => {
    setCompleted(false);
    setEarnedNewStar(false);
    setRetryToast(null);
    setRobotMood('idle');
    setStatusMessage(activity.instruction);
    setBreakOpen(false);
    audioManager.setActiveContext(activity.worldId, activity.id, calm);

    if (teacherSettings.audioSupport && !teacherSettings.muted) {
      void audioManager.playGameCue(activity.id, 'intro');
      if (activity.worldId === 'inclusive' || activity.worldId === 'lab') {
        audioManager.startAmbient(activity.worldId, calm);
      } else {
        audioManager.stopAmbient();
      }
    } else {
      audioManager.stopAmbient();
    }

    return () => {
      audioManager.stopAll();
    };
  }, [activity.id, activity.worldId, activity.instruction, calm, teacherSettings.audioSupport, teacherSettings.muted]);

  useEffect(() => {
    if (activity.worldId !== 'inclusive' && activity.worldId !== 'lab') return;
    if (breakOpen || completed || teacherSettings.muted || !teacherSettings.audioSupport) {
      audioManager.stopAmbient();
    } else {
      audioManager.startAmbient(activity.worldId, calm);
    }
  }, [activity.worldId, breakOpen, completed, calm, teacherSettings.muted, teacherSettings.audioSupport]);

  const handlePlayAudio = () => {
    void audioManager.unlockAudio();
    audioManager.setActiveContext(activity.worldId, activity.id, calm);
    void audioManager.playGameCue(activity.id, 'intro');
  };

  const handleTapSound = () => {
    audioManager.playChime('tap', calm);
  };

  const handleSuccess = (msg: string) => {
    setEarnedNewStar(!alreadyCompleted);
    setRetryToast(null);
    setStatusMessage(msg);
    setRobotMood('celebrate');
    setCompleted(true);
    onComplete(activity.id, activity.worldId);
    audioManager.stopAmbient();
    void audioManager.playGameCue(activity.id, 'victory');
  };

  const handleRetry = (msg: string, opts?: { skipAudio?: boolean }) => {
    setRobotMood('encourage');
    setRetryToast(msg);
    if (!opts?.skipAudio) {
      void audioManager.playGameCue(activity.id, 'retry');
    }
  };

  const handleReplay = () => {
    audioManager.stopAll();
    handleTapSound();
    setCompleted(false);
    setEarnedNewStar(false);
    setRetryToast(null);
    setRobotMood('idle');
    setStatusMessage(activity.instruction);
    setRunKey((k) => k + 1);
    audioManager.setActiveContext(activity.worldId, activity.id, calm);
    if (teacherSettings.audioSupport && !teacherSettings.muted) {
      void audioManager.playGameCue(activity.id, 'intro');
      if (activity.worldId === 'inclusive' || activity.worldId === 'lab') {
        audioManager.startAmbient(activity.worldId, calm);
      }
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-72px)] overflow-x-hidden">
      {/* FULL-VIEWPORT 3D PIXAR WORLD ENVIRONMENT FOR ALL 6 WORLDS */}
      {!completed && (
        <WorldPixarScenery worldId={activity.worldId} variant="game" calmMode={calm} />
      )}

      <div className="relative z-10 max-w-5xl mx-auto px-4 py-4 sm:px-8 sm:py-6 space-y-4 sm:space-y-5">
        {/* Predictable 3D Navigation & Activity Bar */}
        <div
          className={`flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-sky-50 via-white to-amber-50 rounded-3xl px-4 py-3 border-4 ${shell.headerBorder} shadow-[0_8px_20px_rgba(15,23,42,0.22)]`}
        >
          <button
            onClick={() => {
              handleTapSound();
              onBackToWorld();
            }}
            className="pixar-btn-arcade px-4 py-2.5 rounded-2xl bg-gradient-to-b from-sky-400 to-blue-600 border-2 border-white text-white font-display font-extrabold text-sm sm:text-base flex items-center gap-2 shadow-[0_4px_0_#1D4ED8] cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
            Бөлімге оралу
          </button>

          <div className="flex items-center gap-2 text-sm sm:text-base font-display font-black text-slate-900">
            <span>{world.title}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-950">
              {activityIndex + 1} / {totalInWorld}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {isInclusive && (
              <button
                onClick={() => setBreakOpen((v) => !v)}
                className="pixar-btn-arcade px-3.5 py-2.5 rounded-2xl bg-gradient-to-b from-teal-400 to-teal-600 border-2 border-white text-white font-display font-extrabold text-sm shadow-[0_4px_0_#0F766E] flex items-center gap-1.5 cursor-pointer"
              >
                <PauseCircle className="w-4 h-4" />
                Үзіліс
              </button>
            )}
            <button
              onClick={handleReplay}
              className="pixar-btn-arcade px-3.5 py-2.5 rounded-2xl bg-gradient-to-b from-amber-300 to-amber-500 border-2 border-white text-amber-950 font-display font-extrabold text-sm shadow-[0_4px_0_#B45309] flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Қайта ойнау
            </button>
          </div>
        </div>

        {/* Calm Break Modal for Inclusive Section */}
        {breakOpen && (
          <div className="rounded-3xl bg-teal-50 border-4 border-teal-300 p-6 text-center space-y-3 shadow-xl">
            <h3 className="font-display font-bold text-2xl text-teal-950">
              Тыныш үзіліс уақыты
            </h3>
            <p className="text-teal-900 text-lg font-semibold">
              Терең тыныс алып, дем ал. Дайын болған кезде жалғастырамыз.
            </p>
            <div className="flex justify-center gap-3">
              <button
                onClick={() => setBreakOpen(false)}
                className="pixar-btn-arcade px-6 py-3 rounded-2xl bg-teal-600 border-2 border-white text-white font-display font-bold cursor-pointer"
              >
                Жалғастыру
              </button>
              <button
                onClick={onBackToWorld}
                className="pixar-btn-arcade px-6 py-3 rounded-2xl bg-white border-2 border-teal-300 text-teal-900 font-display font-bold cursor-pointer"
              >
                Бөлімге оралу
              </button>
            </div>
          </div>
        )}

        {/* World-Themed Instruction Plaque + 3D Mascot & Voice Trigger (ALL 6 WORLDS) */}
        <div
          className={`rounded-[32px] ${shell.plaqueBg} border-4 border-white p-4 sm:p-5 ${shell.plaqueShadow} flex flex-col sm:flex-row items-center gap-4`}
        >
          <div className="w-24 h-24 sm:w-28 sm:h-28 shrink-0 rounded-3xl bg-gradient-to-b from-white/30 via-white/15 to-black/25 border-3 border-white/80 shadow-inner pointer-events-none overflow-hidden">
            <RobotMascotCanvas
              mood={robotMood}
              isRealAudioPlaying={isRealAudioPlaying}
              calmMode={calm}
            />
          </div>

          <div className="flex-1 text-center sm:text-left space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-black/20 border border-white/35 text-xs sm:text-sm font-display font-extrabold text-amber-100">
              <span>{world.characterName}</span>
              <span>·</span>
              <span>{activity.introText}</span>
            </div>
            <h2
              className="font-display font-black text-2xl sm:text-3xl tracking-tight text-white"
              style={{ textShadow: shell.titleShadow }}
            >
              {activity.title}
            </h2>
            {teacherSettings.visualSupport && (
              <p className={`text-base sm:text-lg font-extrabold rounded-2xl px-4 py-2.5 border ${shell.promptBox} shadow-sm`}>
                {statusMessage}
              </p>
            )}
          </div>

          <button
            onClick={handlePlayAudio}
            className="pixar-btn-arcade px-6 py-4 rounded-3xl bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 border-3 border-white text-amber-950 font-display font-black text-base sm:text-lg shadow-[0_6px_0_#B45309] flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <Volume2 className="w-6 h-6" />
            Тыңдау
          </button>
        </div>

        {/* Gentle Retry Feedback (Zero punishment) */}
        {retryToast && !completed && (
          <div className="rounded-3xl bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-200 border-4 border-white ring-2 ring-amber-400 px-5 py-3 text-center font-display font-extrabold text-amber-950 text-base sm:text-lg shadow-lg">
            {retryToast}
          </div>
        )}

        {/* Main Interactive 3D-Styled Activity Stage */}
        {!completed && (
          <div
            key={runKey}
            className={`rounded-[36px] ${shell.stageBg} border-4 border-white ring-4 ${shell.stageRing} p-5 sm:p-7 ${shell.stageShadow}`}
          >
            {activity.engine === 'science-experiment' && activity.science && (
              <ScienceLabEngine
                activityId={activity.id}
                config={activity.science}
                isAge2={isAge2}
                isLabWorld={isLab}
                onSuccess={handleSuccess}
                onRetry={handleRetry}
                onTapSound={handleTapSound}
              />
            )}

            {(activity.engine === 'drag-sort' ||
              activity.engine === 'shape-fit' ||
              activity.engine === 'build-construct' ||
              activity.engine === 'creative-compose') && (
              <DragDropSortEngine
                mode={activity.engine}
                dragSort={activity.dragSort}
                build={activity.build}
                isAge2={isAge2}
                onSuccess={handleSuccess}
                onRetry={handleRetry}
                onTapSound={handleTapSound}
                successMessage={activity.successFeedback}
                retryMessage={activity.retryFeedback}
              />
            )}

            {activity.engine === 'robot-coding' && activity.coding && (
              <RoboticsCodingEngine
                config={activity.coding}
                isAge2={isAge2}
                calmMode={calm}
                onSuccess={handleSuccess}
                onRetry={handleRetry}
                onTapSound={handleTapSound}
                successMessage={activity.successFeedback}
                retryMessage={activity.retryFeedback}
              />
            )}

            {(activity.engine === 'color-mix' || activity.engine === 'pattern-complete') && (
              <ColorMixAndPatternEngine
                mode={activity.engine}
                mixColors={activity.mixColors}
                pattern={activity.pattern}
                isAge2={isAge2}
                onSuccess={handleSuccess}
                onRetry={handleRetry}
                onTapSound={handleTapSound}
                successMessage={activity.successFeedback}
                retryMessage={activity.retryFeedback}
              />
            )}

            {(activity.engine === 'spot-change' ||
              activity.engine === 'pair-match' ||
              activity.engine === 'path-follow') && (
              <SpotChangeAndPairEngine
                activity={activity}
                isAge2={isAge2}
                isInclusive={isInclusive}
                onSuccess={handleSuccess}
                onRetry={handleRetry}
                onTapSound={handleTapSound}
              />
            )}

            {(activity.engine === 'tap-target' ||
              activity.engine === 'sound-match' ||
              activity.engine === 'compare-measure' ||
              activity.engine === 'count-match' ||
              activity.engine === 'size-order' ||
              activity.engine === 'memory-hidden' ||
              activity.engine === 'calm-follow' ||
              activity.engine === 'difference-find') && (
              <DiscoveryAndMathEngine
                activity={activity}
                isAge2={isAge2}
                isInclusive={isInclusive}
                inclusiveObjectCount={teacherSettings.inclusiveObjectCount}
                calmMode={calm}
                onSuccess={handleSuccess}
                onRetry={handleRetry}
                onTapSound={handleTapSound}
              />
            )}
            {activity.engine === 'lab-riddle' && activity.labRiddles && (
              <MysteryLabEngine
                activityId={activity.id}
                stages={activity.labRiddles}
                calmMode={calm}
                onSuccess={handleSuccess}
                onRetry={handleRetry}
                onTapSound={handleTapSound}
                successMessage={activity.successFeedback}
                retryMessage={activity.retryFeedback}
              />
            )}
            {activity.engine === 'missing-color' && activity.missingColorStages && (
              <MissingColorEngine
                activityId={activity.id}
                stages={activity.missingColorStages}
                calmMode={calm}
                onSuccess={handleSuccess}
                onRetry={handleRetry}
                onTapSound={handleTapSound}
                successMessage={activity.successFeedback}
                retryMessage={activity.retryFeedback}
              />
            )}
            {activity.engine === 'rainbow-builder' && (
              <RainbowBuilderEngine
                activityId={activity.id}
                calmMode={calm}
                onSuccess={handleSuccess}
                onRetry={handleRetry}
                onTapSound={handleTapSound}
              />
            )}
            {activity.engine === 'star-watch' && (
              <StarWatchEngine
                activityId={activity.id}
                calmMode={calm}
                onSuccess={handleSuccess}
                onRetry={handleRetry}
                onTapSound={handleTapSound}
                successMessage={activity.successFeedback}
              />
            )}
            {activity.engine === 'butterfly-garden' && (
              <ButterflyGardenEngine
                activityId={activity.id}
                calmMode={calm}
                onSuccess={handleSuccess}
                onRetry={handleRetry}
                onTapSound={handleTapSound}
                successMessage={activity.successFeedback}
              />
            )}
            {activity.engine === 'robot-builder' && (
              <RobotBuilderEngine
                activityId={activity.id}
                ageGroup={activity.ageGroup}
                calmMode={calm}
                onSuccess={handleSuccess}
                onRetry={handleRetry}
                onTapSound={handleTapSound}
                successMessage={activity.successFeedback}
              />
            )}
            {activity.engine === 'robot-mission' && (
              <RobotMissionEngine
                activityId={activity.id}
                ageGroup={activity.ageGroup}
                calmMode={calm}
                onSuccess={handleSuccess}
                onRetry={handleRetry}
                onTapSound={handleTapSound}
                successMessage={activity.successFeedback}
              />
            )}
            {activity.engine === 'magic-garden' && (
              <MagicGardenEngine
                activityId={activity.id}
                calmMode={calm}
                onSuccess={handleSuccess}
                onRetry={handleRetry}
                onTapSound={handleTapSound}
                successMessage={activity.successFeedback}
              />
            )}
            {activity.engine === 'number-compare' && (
              <NumberCompareEngine
                activityId={activity.id}
                ageGroup={activity.ageGroup}
                calmMode={calm}
                onSuccess={handleSuccess}
                onRetry={handleRetry}
                onTapSound={handleTapSound}
                successMessage={activity.successFeedback}
              />
            )}
            {activity.engine === 'shape-city' && (
              <ShapeCityEngine
                activityId={activity.id}
                ageGroup={activity.ageGroup}
                calmMode={calm}
                onSuccess={handleSuccess}
                onRetry={handleRetry}
                onTapSound={handleTapSound}
                successMessage={activity.successFeedback}
              />
            )}
          </div>
        )}
      </div>

      {/* FULL-SCREEN 3D CELEBRATION OVERLAY */}
      {completed && (
        <div className="fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-indigo-950">
          <div className="absolute inset-0 pointer-events-none">
            <RewardCelebration3D
              worldId={activity.worldId}
              isRealAudioPlaying={isRealAudioPlaying}
              calmMode={calm}
            />
          </div>

          <div className="relative z-10 pt-6 sm:pt-8 px-4 flex flex-col items-center text-center pointer-events-none">
            <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-amber-400 border-2 border-white text-amber-950 font-display font-black text-sm sm:text-base shadow-lg">
              <Star className="w-5 h-5 fill-amber-950" />
              <span>
                {earnedNewStar
                  ? `+1 АЛТЫН ЖҰЛДЫЗ! (Барлығы: ${totalStars})`
                  : `ТАМАША ОРЫНДАЛДЫ! (Барлығы: ${totalStars})`}
              </span>
            </div>

            <h2
              className="mt-3 font-display font-black text-3xl sm:text-5xl md:text-6xl text-amber-300 tracking-tight"
              style={{
                textShadow:
                  '0 4px 0 #78350F, 0 8px 20px rgba(0,0,0,0.6)',
              }}
            >
              {isLab ? 'ЖАРАЙСЫҢ! СЕН ДҰРЫС ТАПТЫҢ! КЕРЕМЕТ!' : 'ЖАРАЙСЫҢ! СЕН КЕРЕМЕТСІҢ!'}
            </h2>
          </div>

          <div className="relative z-10 pb-6 sm:pb-9 px-4 flex flex-col items-center">
            <div className="w-full max-w-2xl rounded-3xl bg-white border-4 border-amber-300 p-5 sm:p-6 shadow-2xl text-center space-y-4">
              <p className="font-display font-extrabold text-lg sm:text-2xl text-slate-900">
                {statusMessage}
              </p>

              {activity.science && (
                <p className="rounded-2xl bg-sky-50 border-2 border-sky-200 px-4 py-2.5 text-sm sm:text-base font-bold text-slate-700">
                  {activity.science.explanation}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 pt-1">
                <button
                  onClick={handleReplay}
                  className="pixar-btn-arcade px-5 py-3.5 rounded-3xl bg-slate-100 border-3 border-slate-300 text-slate-800 font-display font-extrabold text-base shadow-[0_5px_0_#CBD5E1] flex items-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-5 h-5" />
                  Қайта ойнау
                </button>

                {hasNext && (
                  <button
                    onClick={() => {
                      handleTapSound();
                      onNext();
                    }}
                    className="pixar-btn-arcade px-7 py-4 rounded-3xl bg-gradient-to-b from-emerald-400 to-emerald-600 border-2 border-white text-white font-display font-extrabold text-lg shadow-[0_6px_0_#15803D] flex items-center gap-2 cursor-pointer"
                  >
                    Келесі ойын
                    <ArrowRight className="w-6 h-6" />
                  </button>
                )}

                <button
                  onClick={() => {
                    handleTapSound();
                    onBackToWorld();
                  }}
                  className="pixar-btn-arcade px-6 py-3.5 rounded-3xl bg-gradient-to-b from-sky-500 to-blue-700 border-2 border-white text-white font-display font-extrabold text-base shadow-[0_5px_0_#1D4ED8] flex items-center gap-2 cursor-pointer"
                >
                  Бөлімге оралу
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
