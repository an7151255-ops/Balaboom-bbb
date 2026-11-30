import React from 'react';
import { ProgressState } from '../types';
import { Achievements3DView } from '../three/Achievements3DView';
import { ArrowLeft, Award, Flower2, Globe2, Star } from 'lucide-react';

interface AchievementsViewProps {
  progress: ProgressState;
  isRealAudioPlaying: boolean;
  calmMode: boolean;
  onBackHome: () => void;
}

const PLANET_LIST = [
  { id: 'earth-spark', name: 'Бастау ғаламшары', req: 'Бастапқы' },
  { id: 'aqua-sphere', name: 'Зерттеуші су әлемі', req: '3 жұлдыз' },
  { id: 'prism-ring', name: 'Кемпірқосақ сақинасы', req: '8 жұлдыз' },
  { id: 'flora-orb', name: 'Сиқырлы бақ ғаламшары', req: '14 жұлдыз' },
  { id: 'robo-star', name: 'Робот жұлдыз жүйесі', req: '22 жұлдыз' },
];

const MEDAL_LABELS: Record<string, string> = {
  medal_lab: 'Зерттеуші шебері',
  medal_colors: 'Түстер суретшісі',
  medal_inclusive: 'Сабырлы зейін иесі',
  medal_robotics: 'Жас инженер',
  medal_nature: 'Табиғат досы',
  medal_smart: 'Ақылды балапан',
  medal_explorer_10: '10 ашылу жұлдызы',
  medal_master_25: '24 жетістік алқасы',
};

export const AchievementsView: React.FC<AchievementsViewProps> = ({
  progress,
  isRealAudioPlaying,
  calmMode,
  onBackHome,
}) => {
  return (
    <div className="min-h-[calc(100vh-76px)] bg-slate-950 text-white px-4 py-6 sm:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            onClick={onBackHome}
            className="btn-3d px-5 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-display font-bold flex items-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
            3D Әлемге оралу
          </button>

          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-amber-300">
            Менің 3D Жетістіктер Ғаламым
          </h1>
        </div>

        {/* Interactive 3D Magical Garden & Planets */}
        <div className="w-full h-80 sm:h-96 rounded-3xl overflow-hidden border-2 border-teal-500/40 shadow-2xl">
          <Achievements3DView
            progress={progress}
            isRealAudioPlaying={isRealAudioPlaying}
            calmMode={calmMode}
          />
        </div>

        {/* Positive Encouragement Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-3xl bg-slate-900 border border-slate-800 p-5 flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
              <Star className="w-8 h-8 fill-current" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-400">Жұлдыздарым</div>
              <div className="font-display font-extrabold text-3xl text-white tabular-nums">
                {progress.starsCount}
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-slate-900 border border-slate-800 p-5 flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
              <Flower2 className="w-8 h-8" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-400">Сиқырлы бақша гүлдері</div>
              <div className="font-display font-extrabold text-3xl text-white tabular-nums">
                {progress.gardenPlants}
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-slate-900 border border-slate-800 p-5 flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-sky-500/20 flex items-center justify-center text-sky-400 shrink-0">
              <Award className="w-8 h-8" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-400">Медальдарым</div>
              <div className="font-display font-extrabold text-3xl text-white tabular-nums">
                {progress.medals.length}
              </div>
            </div>
          </div>
        </div>

        {/* Unlockable Planets & Medals */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 space-y-4">
            <div className="flex items-center gap-2 font-display font-bold text-xl text-sky-300">
              <Globe2 className="w-6 h-6" />
              Ашылатын ғаламшарлар
            </div>
            <div className="space-y-2.5">
              {PLANET_LIST.map((p) => {
                const unlocked = progress.unlockedPlanets.includes(p.id);
                return (
                  <div
                    key={p.id}
                    className={`flex items-center justify-between p-3.5 rounded-2xl border ${
                      unlocked
                        ? 'bg-teal-950/60 border-teal-500/50 text-white'
                        : 'bg-slate-950/60 border-slate-800 text-slate-500'
                    }`}
                  >
                    <span className="font-display font-bold">{p.name}</span>
                    <span className="text-xs font-bold">
                      {unlocked ? 'Ашылды' : p.req}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 space-y-4">
            <div className="flex items-center gap-2 font-display font-bold text-xl text-amber-300">
              <Award className="w-6 h-6" />
              Марапат медальдары
            </div>
            {progress.medals.length === 0 ? (
              <p className="text-slate-400 font-semibold py-6">
                Әр бөлімде 4 ойынды орындасаң, алғашқы медалің жарқырап ашылады! Жарайсың, жалғастыра бер!
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {progress.medals.map((m) => (
                  <div
                    key={m}
                    className="p-4 rounded-2xl bg-amber-500/10 border border-amber-400/40 flex items-center gap-3"
                  >
                    <Award className="w-7 h-7 text-amber-400 shrink-0" />
                    <span className="font-display font-bold text-white">
                      {MEDAL_LABELS[m] || m}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
