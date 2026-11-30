import React, { useEffect, useId, useRef, useState } from 'react';
import { audioManager } from '../../utils/audioManager';
import { AnswerBurst3D } from './AnswerBurst3D';
import { CheckCircle2, Sparkles } from 'lucide-react';

interface MeadowFlowerStep {
  id: string;
  name: string;
  petalHex: string;
  petalLight: string;
  x: number; // percentage (0..100)
  y: number;
}

const MEADOW_STEPS: MeadowFlowerStep[] = [
  { id: 'bf_step_pink', name: 'Қызғылт гүл', petalHex: '#EC4899', petalLight: '#FBCFE8', x: 25, y: 38 },
  { id: 'bf_step_yellow', name: 'Сары гүл', petalHex: '#FACC15', petalLight: '#FEF08A', x: 43, y: 68 },
  { id: 'bf_step_blue', name: 'Көгілдір гүл', petalHex: '#38BDF8', petalLight: '#BAE6FD', x: 61, y: 36 },
  { id: 'bf_step_purple', name: 'Күлгін гүл', petalHex: '#A855F7', petalLight: '#E9D5FF', x: 76, y: 66 },
];

const START_POS = { x: 10, y: 54 };
const GOAL_POS = { x: 89, y: 46 };

interface ButterflyGardenEngineProps {
  activityId: string;
  calmMode: boolean;
  onSuccess: (msg: string) => void;
  onRetry: (msg: string) => void;
  onTapSound: () => void;
  successMessage: string;
}

const FlowerSvg: React.FC<{ petalHex: string; bloomed: boolean; size?: number }> = ({
  petalHex,
  bloomed,
  size = 56,
}) => (
  <svg width={size} height={size} viewBox="0 0 64 64" className="pointer-events-none">
    {[0, 60, 120, 180, 240, 300].map((deg) => (
      <ellipse
        key={deg}
        cx="32"
        cy="15"
        rx="8.5"
        ry="12"
        fill={petalHex}
        stroke="#FFFFFF"
        strokeWidth="2.5"
        transform={`rotate(${deg} 32 32)`}
      />
    ))}
    <circle cx="32" cy="32" r="10.5" fill={bloomed ? '#FDE047' : '#FBBF24'} stroke="#FFFFFF" strokeWidth="2.5" />
    {bloomed && (
      <>
        <circle cx="29" cy="30.5" r="1.5" fill="#78350F" />
        <circle cx="35" cy="30.5" r="1.5" fill="#78350F" />
        <path d="M29 34.5 Q32 37.5 35 34.5" fill="none" stroke="#78350F" strokeWidth="1.8" strokeLinecap="round" />
      </>
    )}
  </svg>
);

export const ButterflyGardenEngine: React.FC<ButterflyGardenEngineProps> = ({
  activityId,
  calmMode,
  onSuccess,
  onRetry,
  onTapSound,
  successMessage,
}) => {
  const uid = useId().replace(/:/g, '');
  const [stepIdx, setStepIdx] = useState(-1); // -1 = start leaf, 0..3 = meadow flowers, 4 = goal flower
  const [burstIdx, setBurstIdx] = useState<number | null>(null);
  const [goalReached, setGoalReached] = useState(false);
  const [bubblePulse, setBubblePulse] = useState(false);

  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    clearTimers();
    setStepIdx(-1);
    setBurstIdx(null);
    setGoalReached(false);
    setBubblePulse(false);
    return () => clearTimers();
  }, [activityId]);

  const currentButterflyPos = goalReached
    ? GOAL_POS
    : stepIdx >= 0 && MEADOW_STEPS[stepIdx]
    ? { x: MEADOW_STEPS[stepIdx].x, y: MEADOW_STEPS[stepIdx].y }
    : START_POS;

  const nextTargetStep = !goalReached && stepIdx + 1 < MEADOW_STEPS.length
    ? MEADOW_STEPS[stepIdx + 1]
    : null;

  const readyForGoal = !goalReached && stepIdx === MEADOW_STEPS.length - 1;

  const handleFlowerTap = (idx: number) => {
    if (goalReached) return;
    if (idx === stepIdx + 1) {
      audioManager.playObjectSound('butterfly', calmMode);
      audioManager.playChime('success', calmMode);
      setStepIdx(idx);
      setBurstIdx(idx);
      setBubblePulse(false);
      const id = window.setTimeout(() => setBurstIdx((prev) => (prev === idx ? null : prev)), 650);
      timersRef.current.push(id);
    } else if (idx > stepIdx + 1) {
      onTapSound();
      setBubblePulse(true);
      onRetry('Асықпа! Көбелектің жанындағы бұлтта көрсетілген жарқыраған гүлді бас!');
      const id = window.setTimeout(() => setBubblePulse(false), 1200);
      timersRef.current.push(id);
    }
  };

  const handleGoalTap = () => {
    if (goalReached) return;
    if (readyForGoal) {
      audioManager.playObjectSound('butterfly', calmMode);
      audioManager.playChime('success', calmMode);
      setGoalReached(true);
      const id = window.setTimeout(() => {
        onSuccess(successMessage);
      }, 1450);
      timersRef.current.push(id);
    } else {
      onTapSound();
      setBubblePulse(true);
      onRetry('Алдымен жолдағы жарқыраған гүлдерге қонып алайық!');
      const id = window.setTimeout(() => setBubblePulse(false), 1200);
      timersRef.current.push(id);
    }
  };

  return (
    <div className="space-y-5 select-none">
      {/* Visual Flower Path Progress Bar (Zero numbers — purely colored flower beads!) */}
      <div className="flex flex-wrap items-center justify-center gap-2.5 rounded-3xl bg-gradient-to-r from-teal-500 via-emerald-500 to-green-500 border-3 border-white px-5 py-2.5 shadow-[0_6px_0_#0F766E] max-w-lg mx-auto">
        {MEADOW_STEPS.map((st, idx) => {
          const isDone = idx <= stepIdx || goalReached;
          const isNext = !goalReached && idx === stepIdx + 1;
          return (
            <div
              key={st.id}
              className={`w-10 h-10 rounded-full border-3 flex items-center justify-center transition-all duration-300 ${
                isDone
                  ? 'border-white scale-110 shadow-md'
                  : isNext
                  ? 'border-yellow-300 scale-110 ring-3 ring-yellow-200 animate-pulse'
                  : 'border-white/60 opacity-55 scale-95'
              }`}
              style={{ backgroundColor: st.petalHex }}
              title={st.name}
            >
              {isDone ? (
                <CheckCircle2 className="w-5 h-5 text-white drop-shadow-sm" />
              ) : (
                <span className="w-3 h-3 rounded-full bg-white/90" />
              )}
            </div>
          );
        })}
        <span className="text-white/80 font-display font-black text-lg">→</span>
        <div
          className={`w-11 h-11 rounded-full border-3 flex items-center justify-center transition-all duration-300 ${
            goalReached
              ? 'bg-amber-400 border-white scale-115 shadow-lg'
              : readyForGoal
              ? 'bg-rose-400 border-yellow-300 scale-110 ring-3 ring-yellow-200 animate-pulse'
              : 'bg-rose-400/70 border-white/70 opacity-75'
          }`}
        >
          <Sparkles className="w-5 h-5 text-white" />
        </div>
      </div>

      {/* Calm Pastel 3D Meadow Garden Stage */}
      <div
        className="relative w-full h-80 sm:h-96 rounded-[34px] border-4 border-white overflow-hidden shadow-[0_12px_0_#0D9488,0_22px_40px_rgba(15,23,42,0.26)]"
        style={{
          background:
            'linear-gradient(180deg, #7DD3FC 0%, #BAE6FD 42%, #BBF7D0 76%, #4ADE80 100%)',
        }}
      >
        {/* Background Sky, Smiling Sun, Hills, and Dotted Winding Garden Path */}
        <svg
          viewBox="0 0 640 340"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id={`${uid}-sun`} cx="35%" cy="35%" r="70%">
              <stop offset="0%" stopColor="#FEF9C3" />
              <stop offset="100%" stopColor="#FACC15" />
            </radialGradient>
          </defs>
          {/* Soft sun */}
          <circle cx="574" cy="48" r="28" fill={`url(#${uid}-sun)`} stroke="#FFFFFF" strokeWidth="3.5" />
          {/* Fluffy clouds */}
          <g fill="#FFFFFF" opacity="0.88">
            <circle cx="110" cy="48" r="22" />
            <circle cx="136" cy="40" r="26" />
            <circle cx="164" cy="48" r="20" />
            <circle cx="380" cy="44" r="20" />
            <circle cx="404" cy="36" r="24" />
            <circle cx="430" cy="46" r="18" />
          </g>
          {/* Rolling hills */}
          <path d="M0 165 Q160 135 320 162 T640 156 L640 340 L0 340 Z" fill="#86EFAC" />
          <path d="M0 220 Q200 194 420 222 T640 212 L640 340 L0 340 Z" fill="#22C55E" />

          {/* Winding Soft Garden Trail */}
          <polyline
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.88"
            strokeWidth="12"
            strokeDasharray="14 12"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={`${(START_POS.x / 100) * 640},${(START_POS.y / 100) * 340} ${MEADOW_STEPS.map(
              (s) => `${(s.x / 100) * 640},${(s.y / 100) * 340}`
            ).join(' ')} ${(GOAL_POS.x / 100) * 640},${(GOAL_POS.y / 100) * 340}`}
          />
        </svg>

        {/* Starting Green Leaf Pad */}
        <div
          style={{ left: `${START_POS.x}%`, top: `${START_POS.y}%` }}
          className="absolute -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-emerald-500/80 border-3 border-white shadow-md pointer-events-none"
        />

        {/* 4 Color-Coded Blooming Flower Stepping Pads (Zero Numbers!) */}
        {MEADOW_STEPS.map((st, idx) => {
          const isVisited = idx <= stepIdx || goalReached;
          const isNext = !goalReached && idx === stepIdx + 1;

          return (
            <button
              key={st.id}
              type="button"
              onClick={() => handleFlowerTap(idx)}
              style={{
                left: `${st.x}%`,
                top: `${st.y}%`,
                touchAction: 'manipulation',
                backgroundColor: isVisited ? st.petalLight : '#FFFFFF',
              }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 w-20 h-20 sm:w-24 sm:h-24 rounded-full border-4 flex items-center justify-center transition-all duration-300 cursor-pointer ${
                isVisited
                  ? 'border-white scale-95 shadow-md'
                  : isNext
                  ? 'border-yellow-300 ring-8 ring-yellow-200/85 scale-110 shadow-2xl z-10'
                  : 'border-white/80 opacity-80 shadow-md hover:opacity-95'
              }`}
              aria-label={st.name}
            >
              <AnswerBurst3D active={burstIdx === idx} />
              <FlowerSvg petalHex={st.petalHex} bloomed={isVisited} size={isNext ? 64 : 56} />
            </button>
          );
        })}

        {/* Final Big Crown Flower Goal */}
        <button
          type="button"
          onClick={handleGoalTap}
          style={{
            left: `${GOAL_POS.x}%`,
            top: `${GOAL_POS.y}%`,
            touchAction: 'manipulation',
          }}
          className={`absolute -translate-x-1/2 -translate-y-1/2 w-24 h-24 sm:w-28 sm:h-28 rounded-full border-4 flex items-center justify-center transition-all duration-300 cursor-pointer ${
            goalReached
              ? 'bg-amber-200 border-white ring-8 ring-yellow-300 scale-115 shadow-2xl'
              : readyForGoal
              ? 'bg-rose-100 border-yellow-300 ring-8 ring-yellow-200/90 scale-110 shadow-2xl z-10'
              : 'bg-white/95 border-white shadow-lg opacity-90'
          }`}
          aria-label="Үлкен бақ гүлі"
        >
          <AnswerBurst3D active={goalReached} />
          <FlowerSvg petalHex="#F43F5E" bloomed={goalReached} size={78} />
        </button>

        {/* Animated Pixar 3D Butterfly + Visual Next-Flower Thought Bubble */}
        <div
          style={{
            left: `${currentButterflyPos.x}%`,
            top: `${currentButterflyPos.y}%`,
          }}
          className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none transition-all duration-700 ease-out z-20"
        >
          {/* Thought-bubble showing which flower the butterfly wants next (zero reading!) */}
          {!goalReached && (
            <div
              className={`absolute -top-15 left-1/2 -translate-x-1/2 px-2.5 py-1.5 rounded-2xl bg-white border-3 border-sky-300 shadow-lg flex items-center justify-center transition-transform ${
                bubblePulse ? 'scale-125 ring-4 ring-yellow-300' : ''
              }`}
            >
              <FlowerSvg
                petalHex={nextTargetStep ? nextTargetStep.petalHex : '#F43F5E'}
                bloomed={true}
                size={34}
              />
              <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-3 h-3 bg-white border-r-2 border-b-2 border-sky-300 rotate-45" />
            </div>
          )}

          {/* Friendly Smiling Pixar 3D Butterfly */}
          <svg width="84" height="72" viewBox="0 0 84 72" className="drop-shadow-xl">
            <ellipse cx="22" cy="24" rx="18" ry="15" transform="rotate(-18 22 24)" fill="#0EA5E9" stroke="#FFFFFF" strokeWidth="3.5" />
            <ellipse cx="62" cy="24" rx="18" ry="15" transform="rotate(18 62 24)" fill="#0EA5E9" stroke="#FFFFFF" strokeWidth="3.5" />
            <ellipse cx="26" cy="48" rx="14" ry="11" transform="rotate(16 26 48)" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="3" />
            <ellipse cx="58" cy="48" rx="14" ry="11" transform="rotate(-16 58 48)" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="3" />
            <circle cx="20" cy="22" r="5" fill="#FEF08A" opacity="0.85" />
            <circle cx="64" cy="22" r="5" fill="#FEF08A" opacity="0.85" />
            <rect x="38" y="14" width="8" height="44" rx="4" fill="#1E293B" stroke="#FFFFFF" strokeWidth="2" />
            <path d="M40 15 Q34 4 28 6M44 15 Q50 4 56 6" fill="none" stroke="#1E293B" strokeWidth="2.8" strokeLinecap="round" />
          </svg>
        </div>

        {/* Calm Praise Banner */}
        {goalReached && (
          <div className="absolute inset-x-0 bottom-4 flex justify-center px-4 pointer-events-none z-30">
            <div className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 border-4 border-white text-white font-display font-black text-lg sm:text-2xl shadow-2xl">
              <CheckCircle2 className="w-7 h-7 shrink-0" />
              <span>Алақай! Көбелек гүлге қонды!</span>
              <Sparkles className="w-6 h-6 text-yellow-200 shrink-0" />
            </div>
          </div>
        )}
      </div>

      {/* Clear Caregiver/Child Guidance */}
      <p className="text-center font-display font-extrabold text-base sm:text-lg text-teal-950">
        Көбелектің ойындағы жарқыраған гүлді ақырын басып, бақшадағы үлкен гүлге жеткіз!
      </p>
    </div>
  );
};
