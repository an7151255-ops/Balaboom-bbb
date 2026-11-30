import React, { useEffect, useState } from 'react';
import { AgeGroup, ProgressState, TeacherSettings, WorldId } from './types';
import { AGE_PROFILES, WORLDS } from './data/worlds';
import { getActivitiesForWorldAndAge, getActivityById } from './data/activities';
import { audioManager } from './utils/audioManager';
import {
  computeUpdatedProgress,
  DEFAULT_PROGRESS,
  loadProgress,
  loadTeacherSettings,
  saveProgress,
  saveTeacherSettings,
} from './utils/storage';
import { UniverseScene } from './three/UniverseScene';
import { RobotMascotCanvas } from './three/RobotMascotCanvas';
import { RobotMood } from './three/robotMascot';
import { WorldView } from './components/WorldView';
import { GamePlayer } from './components/games/GamePlayer';
import { TeacherCabinet } from './components/TeacherCabinet';
import { AchievementsView } from './components/AchievementsView';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';
import {
  BalaboomHeroLockup,
  BoyAgeAvatar,
  GeniusAgeAvatar,
  GirlAgeAvatar,
  HomeWorldIslands,
} from './components/HomeWorldIslands';
import {
  Award,
  Check,
  GraduationCap,
  Maximize2,
  Minimize2,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';

type ScreenView = 'home' | 'world' | 'game' | 'teacher' | 'achievements';

export default function App() {
  const [screen, setScreen] = useState<ScreenView>('home');
  const [progress, setProgress] = useState<ProgressState>(() => loadProgress());
  const [ageGroup, setAgeGroup] = useState<AgeGroup>(() => loadProgress().lastAgeGroup ?? '2');
  const [activeWorldId, setActiveWorldId] = useState<WorldId>('lab');
  const [activeActivityId, setActiveActivityId] = useState<string | null>(null);
  const [hoveredWorldId, setHoveredWorldId] = useState<WorldId | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [teacherSettings, setTeacherSettings] = useState<TeacherSettings>(() =>
    loadTeacherSettings()
  );
  const [isRealAudioPlaying, setIsRealAudioPlaying] = useState(false);
  const [audioUnlocked, setAudioUnlocked] = useState<boolean>(() =>
    audioManager.isAudioUnlocked()
  );
  const [robotMood, setRobotMood] = useState<RobotMood>('idle');

  useEffect(() => {
    audioManager.setSettings(teacherSettings.volume, teacherSettings.muted);
    saveTeacherSettings(teacherSettings);
  }, [teacherSettings]);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    return audioManager.subscribeVoiceState((playing) => {
      setIsRealAudioPlaying(playing);
    });
  }, []);

  useEffect(() => {
    return audioManager.subscribeUnlockState((unlocked) => {
      setAudioUnlocked(unlocked);
    });
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen may be restricted in embedded previews
    }
  };

  const handleSelectAge = (age: AgeGroup) => {
    void audioManager.unlockAudio();
    audioManager.setActiveContext('platform', null, teacherSettings.calmMode);
    audioManager.playChime('tap', teacherSettings.calmMode);
    setAgeGroup(age);
    setProgress((prev) => ({ ...prev, lastAgeGroup: age }));
    setRobotMood('happy');
    setTimeout(() => setRobotMood('idle'), 1400);
  };

  const handleOpenWorld = (worldId: WorldId) => {
    void audioManager.unlockAudio();
    audioManager.stopAll();
    audioManager.setActiveContext(worldId, null, teacherSettings.calmMode || worldId === 'inclusive');
    audioManager.playChime('tap', teacherSettings.calmMode || worldId === 'inclusive');
    setActiveWorldId(worldId);
    setScreen('world');
  };

  const handleOpenActivity = (activityId: string) => {
    void audioManager.unlockAudio();
    audioManager.stopAll();
    setActiveActivityId(activityId);
    setScreen('game');
  };

  const handleCompleteActivity = (activityId: string, worldId: string) => {
    setProgress((prev) => computeUpdatedProgress(prev, activityId, worldId));
  };

  const handleSaveTeacherNote = (activityId: string, note: string) => {
    setProgress((prev) => ({
      ...prev,
      teacherNotes: {
        ...prev.teacherNotes,
        [activityId]: note,
      },
    }));
  };

  const handleResetProgress = () => {
    setProgress(DEFAULT_PROGRESS);
    saveProgress(DEFAULT_PROGRESS);
  };

  const activeActivity = activeActivityId ? getActivityById(activeActivityId) : undefined;
  const worldActivities = getActivitiesForWorldAndAge(activeWorldId, ageGroup);
  const activeIndex = activeActivity
    ? worldActivities.findIndex((a) => a.id === activeActivity.id)
    : -1;

  const handleNextActivity = () => {
    if (activeIndex >= 0 && activeIndex + 1 < worldActivities.length) {
      setActiveActivityId(worldActivities[activeIndex + 1].id);
    } else {
      setScreen('world');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-sky-50 text-slate-900">
      {/* Clean Single-Row Header */}
      <header className="sticky top-0 z-40 h-[72px] bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
        <button
          onClick={() => {
            audioManager.stopAll();
            audioManager.setActiveContext('platform', null, teacherSettings.calmMode);
            setScreen('home');
          }}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <img
            src="/icon.svg"
            alt="BALABOOM логотипі"
            className="w-10 h-10 rounded-xl shadow-sm"
          />
          <span className="font-display font-extrabold text-xl sm:text-2xl tracking-tight text-teal-800">
            BALABOOM
          </span>
        </button>

        <nav className="hidden md:flex items-center gap-6 text-sm font-display font-bold text-slate-700">
          <button
            onClick={() => {
              audioManager.stopAll();
              audioManager.setActiveContext('platform', null, teacherSettings.calmMode);
              setScreen('home');
            }}
            className={`whitespace-nowrap shrink-0 hover:text-teal-700 transition-colors cursor-pointer ${
              screen === 'home' ? 'text-teal-700 underline underline-offset-8 decoration-2' : ''
            }`}
          >
            3D Әлемдер
          </button>
          <button
            onClick={() => {
              audioManager.stopAll();
              setScreen('achievements');
            }}
            className={`whitespace-nowrap shrink-0 hover:text-teal-700 transition-colors flex items-center gap-1.5 cursor-pointer ${
              screen === 'achievements'
                ? 'text-teal-700 underline underline-offset-8 decoration-2'
                : ''
            }`}
          >
            <Star className="w-4 h-4 text-amber-500 fill-current" />
            <span>Жетістіктер</span>
            <span className="tabular-nums text-amber-700">({progress.starsCount})</span>
          </button>
          <button
            onClick={() => {
              audioManager.stopAll();
              setScreen('teacher');
            }}
            className={`whitespace-nowrap shrink-0 hover:text-teal-700 transition-colors flex items-center gap-1.5 cursor-pointer ${
              screen === 'teacher'
                ? 'text-teal-700 underline underline-offset-8 decoration-2'
                : ''
            }`}
          >
            <GraduationCap className="w-4 h-4 text-sky-600" />
            <span>Мұғалім кабинеті</span>
          </button>
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Volume & Mute Controls (Accessible on Mobile, Tablet & Desktop) */}
          <div className="flex items-center gap-1.5 bg-slate-100 rounded-xl px-2 sm:px-2.5 py-1.5">
            <button
              onClick={() => {
                void audioManager.unlockAudio();
                setTeacherSettings((s) => {
                  const nextMuted = !s.muted;
                  if (nextMuted) {
                    audioManager.stopAll();
                  }
                  return { ...s, muted: nextMuted };
                });
              }}
              className="text-slate-700 hover:text-teal-700 cursor-pointer p-0.5"
              aria-label={teacherSettings.muted ? 'Дыбысты қосу' : 'Дыбысты өшіру'}
              title={teacherSettings.muted ? 'Дыбысты қосу' : 'Дыбысты өшіру'}
            >
              {teacherSettings.muted ? (
                <VolumeX className="w-4 h-4 text-red-500" />
              ) : (
                <Volume2 className="w-4 h-4 text-teal-700" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={teacherSettings.muted ? 0 : teacherSettings.volume}
              onChange={(e) => {
                void audioManager.unlockAudio();
                setTeacherSettings((s) => ({
                  ...s,
                  muted: false,
                  volume: Number(e.target.value),
                }));
              }}
              className="w-12 sm:w-16 accent-teal-600 cursor-pointer"
              aria-label="Дыбыс деңгейі"
            />
          </div>

          <button
            onClick={() => setScreen('achievements')}
            className="md:hidden px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-display font-bold text-xs flex items-center gap-1 cursor-pointer"
            aria-label="Жетістіктер"
          >
            <Award className="w-4 h-4 text-amber-600" />
            <span className="tabular-nums">{progress.starsCount}</span>
          </button>

          <button
            onClick={() => setScreen('teacher')}
            className="md:hidden px-3 py-2 rounded-xl bg-slate-100 text-slate-800 font-display font-bold text-xs flex items-center gap-1 cursor-pointer"
            aria-label="Мұғалім кабинеті"
          >
            <GraduationCap className="w-4 h-4" />
          </button>

          <button
            onClick={toggleFullscreen}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
            aria-label={isFullscreen ? 'Толық экраннан шығу' : 'Толық экран'}
            title={isFullscreen ? 'Толық экраннан шығу' : 'Толық экран (LED дисплей)'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          <PWAInstallButton />
        </div>
      </header>

      {/* Main Content Router */}
      <main className="flex-1 flex flex-col">
        {screen === 'home' && (
          <div className="relative flex-1 min-h-[calc(100vh-72px)] overflow-x-hidden overflow-y-auto bg-sky-300 flex flex-col justify-between">
            {/* Full-Viewport 3D Fairytale Backdrop (Sky, Clouds, Castle, Rocket & Meadow) */}
            <div className="absolute inset-0 pointer-events-none">
              <UniverseScene calmMode={teacherSettings.calmMode} />
            </div>

            {/* Collision-Free Hero Row: Dedicated Left Robot Slot + Center-Right Title & Age Buttons */}
            <div className="relative z-10 w-full max-w-[1380px] mx-auto px-3 sm:px-6 lg:px-8 pt-2 sm:pt-4 pb-2 flex-1 flex items-center">
              <div className="w-full flex flex-col md:flex-row items-center justify-center gap-2 sm:gap-5 lg:gap-8">
                {/* Dedicated Non-Overlapping 3D Robot Mascot Slot */}
                <button
                  type="button"
                  onClick={() => {
                    void audioManager.unlockAudio();
                    audioManager.setActiveContext('platform', null, teacherSettings.calmMode);
                    void audioManager.playInstruction('welcome');
                    setRobotMood('happy');
                    setTimeout(() => setRobotMood('idle'), 1600);
                  }}
                  title="Робот сәлемін тыңдау"
                  aria-label="BALABOOM роботы — сәлемді тыңдау үшін бас"
                  className="shrink-0 relative w-[160px] h-[168px] sm:w-[205px] sm:h-[215px] md:w-[225px] md:h-[235px] lg:w-[265px] lg:h-[275px] xl:w-[300px] xl:h-[305px] rounded-3xl cursor-pointer transition-transform hover:scale-[1.03] active:scale-95 focus:outline-none"
                >
                  <RobotMascotCanvas
                    mood={hoveredWorldId ? 'happy' : robotMood}
                    isRealAudioPlaying={isRealAudioPlaying}
                    calmMode={teacherSettings.calmMode}
                  />
                </button>

                {/* Title Lockup & Glossy Age Selection Capsules */}
                <div className="flex-1 min-w-0 flex flex-col items-center justify-center">
                  <BalaboomHeroLockup />

                  {/* THREE GLOSSY 3D CAPSULE AGE SELECTION CARDS (2 ЖАС, 3 ЖАС, 4 ЖАС) */}
                  <div className="mt-3 sm:mt-4 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 w-full">
                    <button
                      type="button"
                      onClick={() => handleSelectAge('2')}
                      aria-pressed={ageGroup === '2'}
                      className={`group relative w-full sm:w-[222px] xl:w-[238px] min-h-[72px] px-3 py-2 rounded-full border-[3px] flex items-center gap-2.5 text-left transition-all cursor-pointer active:translate-y-1 ${
                        ageGroup === '2'
                          ? 'bg-gradient-to-b from-[#FFE066] via-[#FFB300] to-[#F57C00] border-white ring-4 ring-amber-400/70 shadow-[0_7px_0_#C2410C,0_14px_24px_rgba(15,23,42,0.3)] -translate-y-0.5'
                          : 'bg-gradient-to-b from-[#FFECB3] via-[#FFC107] to-[#FB8C00] border-[#FFF8E1] shadow-[0_5px_0_#C2410C,0_10px_18px_rgba(15,23,42,0.22)] opacity-95 hover:opacity-100 hover:-translate-y-0.5'
                      }`}
                    >
                      <BoyAgeAvatar size={46} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-display font-black text-xl sm:text-[22px] text-white leading-none drop-shadow-[0_2px_2px_rgba(154,52,18,0.65)]">
                            {AGE_PROFILES['2'].label}
                          </span>
                          {ageGroup === '2' && (
                            <span className="w-5 h-5 rounded-full bg-white text-amber-600 flex items-center justify-center shadow-sm shrink-0">
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] font-extrabold text-white/95 leading-tight mt-0.5 drop-shadow-[0_1px_1px_rgba(124,45,18,0.6)] truncate">
                          {AGE_PROFILES['2'].title}
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectAge('3')}
                      aria-pressed={ageGroup === '3'}
                      className={`group relative w-full sm:w-[222px] xl:w-[238px] min-h-[72px] px-3 py-2 rounded-full border-[3px] flex items-center gap-2.5 text-left transition-all cursor-pointer active:translate-y-1 ${
                        ageGroup === '3'
                          ? 'bg-gradient-to-b from-[#A3E635] via-[#4CAF50] to-[#16A34A] border-white ring-4 ring-emerald-300/75 shadow-[0_7px_0_#14532D,0_14px_24px_rgba(15,23,42,0.3)] -translate-y-0.5'
                          : 'bg-gradient-to-b from-[#BEF264] via-[#65A30D] to-[#16A34A] border-[#ECFCCB] shadow-[0_5px_0_#14532D,0_10px_18px_rgba(15,23,42,0.22)] opacity-95 hover:opacity-100 hover:-translate-y-0.5'
                      }`}
                    >
                      <GirlAgeAvatar size={46} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-display font-black text-xl sm:text-[22px] text-white leading-none drop-shadow-[0_2px_2px_rgba(20,83,45,0.65)]">
                            {AGE_PROFILES['3'].label}
                          </span>
                          {ageGroup === '3' && (
                            <span className="w-5 h-5 rounded-full bg-white text-emerald-600 flex items-center justify-center shadow-sm shrink-0">
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] font-extrabold text-white/95 leading-tight mt-0.5 drop-shadow-[0_1px_1px_rgba(20,83,45,0.6)] truncate">
                          {AGE_PROFILES['3'].title}
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectAge('4')}
                      aria-pressed={ageGroup === '4'}
                      className={`group relative w-full sm:w-[232px] xl:w-[248px] min-h-[72px] px-3 py-2 rounded-full border-[3px] flex items-center gap-2.5 text-left transition-all cursor-pointer active:translate-y-1 ${
                        ageGroup === '4'
                          ? 'bg-gradient-to-b from-[#C084FC] via-[#8B5CF6] to-[#6D28D9] border-white ring-4 ring-violet-300/80 shadow-[0_7px_0_#4C1D95,0_14px_24px_rgba(15,23,42,0.3)] -translate-y-0.5'
                          : 'bg-gradient-to-b from-[#DDD6FE] via-[#A78BFA] to-[#7C3AED] border-[#F5F3FF] shadow-[0_5px_0_#4C1D95,0_10px_18px_rgba(15,23,42,0.22)] opacity-95 hover:opacity-100 hover:-translate-y-0.5'
                      }`}
                    >
                      <GeniusAgeAvatar size={46} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-display font-black text-xl sm:text-[22px] text-white leading-none drop-shadow-[0_2px_2px_rgba(76,29,149,0.65)]">
                            {AGE_PROFILES['4'].label}
                          </span>
                          {ageGroup === '4' && (
                            <span className="w-5 h-5 rounded-full bg-white text-violet-700 flex items-center justify-center shadow-sm shrink-0">
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] font-extrabold text-white/95 leading-tight mt-0.5 drop-shadow-[0_1px_1px_rgba(76,29,149,0.6)] truncate">
                          {AGE_PROFILES['4'].title}
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        void audioManager.unlockAudio();
                        audioManager.setActiveContext('platform', null, teacherSettings.calmMode);
                        void audioManager.playInstruction('welcome');
                        setRobotMood('happy');
                        setTimeout(() => setRobotMood('idle'), 1600);
                      }}
                      className="w-14 h-14 rounded-full bg-gradient-to-b from-[#38BDF8] to-[#0284C7] hover:from-[#7DD3FC] hover:to-[#0EA5E9] border-[3px] border-white text-white shadow-[0_5px_0_#075985,0_10px_18px_rgba(15,23,42,0.25)] flex items-center justify-center shrink-0 cursor-pointer active:translate-y-1 transition-all"
                      title="Робот сәлемін тыңдау"
                      aria-label="Робот сәлемін тыңдау"
                    >
                      <Volume2 className="w-6 h-6" />
                    </button>
                  </div>

                  {/* First-Visit Friendly Sound Unlock Prompt */}
                  {!audioUnlocked && !teacherSettings.muted && (
                    <div className="mt-3 flex justify-center">
                      <button
                        type="button"
                        onClick={async () => {
                          await audioManager.unlockAudio();
                          audioManager.setActiveContext('platform', null, teacherSettings.calmMode);
                          void audioManager.playInstruction('welcome');
                          setRobotMood('happy');
                          setTimeout(() => setRobotMood('idle'), 1600);
                        }}
                        className="pixar-btn-arcade px-6 py-2.5 rounded-full bg-gradient-to-b from-emerald-400 to-teal-600 border-3 border-white text-white font-display font-black text-sm sm:text-base shadow-[0_5px_0_#0F766E,0_12px_20px_rgba(15,23,42,0.25)] flex items-center gap-2 cursor-pointer"
                      >
                        <Volume2 className="w-5 h-5" />
                        Дыбысты қосу
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom 6 Numbered Floating World Islands (Dedicated Bottom Row) */}
            <div className="relative z-20 shrink-0 pt-2">
              <HomeWorldIslands
                worlds={WORLDS}
                ageGroup={ageGroup}
                hoveredWorldId={hoveredWorldId}
                onHoverWorld={setHoveredWorldId}
                onSelectWorld={handleOpenWorld}
                getCompletedCount={(wId) =>
                  getActivitiesForWorldAndAge(wId, ageGroup).filter((a) =>
                    progress.completedIds.includes(a.id)
                  ).length
                }
              />
            </div>
          </div>
        )}

        {screen === 'world' && (
          <WorldView
            worldId={activeWorldId}
            ageGroup={ageGroup}
            onChangeAgeGroup={handleSelectAge}
            progress={progress}
            teacherSettings={teacherSettings}
            isRealAudioPlaying={isRealAudioPlaying}
            onSelectActivity={handleOpenActivity}
            onBackHome={() => setScreen('home')}
          />
        )}

        {screen === 'game' && activeActivity && (
          <GamePlayer
            activity={activeActivity}
            activityIndex={activeIndex}
            totalInWorld={worldActivities.length}
            hasNext={activeIndex >= 0 && activeIndex + 1 < worldActivities.length}
            alreadyCompleted={progress.completedIds.includes(activeActivity.id)}
            totalStars={progress.starsCount}
            isRealAudioPlaying={isRealAudioPlaying}
            teacherSettings={teacherSettings}
            onComplete={handleCompleteActivity}
            onNext={handleNextActivity}
            onBackToWorld={() => setScreen('world')}
          />
        )}

        {screen === 'teacher' && (
          <TeacherCabinet
            progress={progress}
            settings={teacherSettings}
            onUpdateSettings={setTeacherSettings}
            onSaveNote={handleSaveTeacherNote}
            onResetProgress={handleResetProgress}
            onBackHome={() => setScreen('home')}
          />
        )}

        {screen === 'achievements' && (
          <AchievementsView
            progress={progress}
            isRealAudioPlaying={isRealAudioPlaying}
            calmMode={teacherSettings.calmMode}
            onBackHome={() => setScreen('home')}
          />
        )}
      </main>

      <OfflineIndicator />
    </div>
  );
}
