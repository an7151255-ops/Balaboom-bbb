import React, { useEffect, useId, useRef, useState } from 'react';
import { audioManager } from '../../utils/audioManager';
import { AnswerBurst3D } from './AnswerBurst3D';
import { CheckCircle2, Sparkles, Star } from 'lucide-react';

interface StarAnchor {
  id: string;
  anchorX: number; // percentage in night sky (0..100)
  anchorY: number;
  orbitRx: number;
  orbitRy: number;
  speed: number;
  phaseOffset: number;
}

const STAR_STAGES: StarAnchor[] = [
  { id: 'sw_1', anchorX: 25, anchorY: 36, orbitRx: 8, orbitRy: 7, speed: 0.65, phaseOffset: 0.2 },
  { id: 'sw_2', anchorX: 44, anchorY: 54, orbitRx: 9, orbitRy: 8, speed: 0.68, phaseOffset: 1.7 },
  { id: 'sw_3', anchorX: 62, anchorY: 34, orbitRx: 8, orbitRy: 7, speed: 0.65, phaseOffset: 3.1 },
  { id: 'sw_4', anchorX: 79, anchorY: 52, orbitRx: 7, orbitRy: 7, speed: 0.62, phaseOffset: 4.5 },
];

interface StarWatchEngineProps {
  activityId: string;
  calmMode: boolean;
  onSuccess: (msg: string) => void;
  onRetry: (msg: string) => void;
  onTapSound: () => void;
  successMessage: string;
}

export const StarWatchEngine: React.FC<StarWatchEngineProps> = ({
  activityId,
  calmMode,
  onSuccess,
  onRetry,
  onTapSound,
  successMessage,
}) => {
  const uid = useId().replace(/:/g, '');
  const [caughtCount, setCaughtCount] = useState(0);
  const [burstIdx, setBurstIdx] = useState<number | null>(null);
  const [cloudBounce, setCloudBounce] = useState<number | null>(null);
  const [allCaught, setAllCaught] = useState(false);
  const [starPos, setStarPos] = useState({ x: STAR_STAGES[0].anchorX, y: STAR_STAGES[0].anchorY });

  const animRef = useRef<number>(0);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    clearTimers();
    setCaughtCount(0);
    setBurstIdx(null);
    setCloudBounce(null);
    setAllCaught(false);
    setStarPos({ x: STAR_STAGES[0].anchorX, y: STAR_STAGES[0].anchorY });
    return () => clearTimers();
  }, [activityId]);

  // Smooth, predictable gentle orbit for the active golden star (calm & zero-frustration for SEN)
  useEffect(() => {
    if (allCaught) return;
    const stage = STAR_STAGES[caughtCount];
    if (!stage) return;

    const start = performance.now();
    const speedFactor = calmMode ? 0.68 : 0.9;

    const tick = (now: number) => {
      const t = ((now - start) / 1000) * stage.speed * speedFactor + stage.phaseOffset;
      const x = stage.anchorX + Math.sin(t) * stage.orbitRx;
      const y = stage.anchorY + Math.cos(t * 0.9) * stage.orbitRy;
      setStarPos({ x, y });
      animRef.current = requestAnimationFrame(tick);
    };

    animRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animRef.current);
  }, [caughtCount, allCaught, calmMode]);

  const handleCatchStar = () => {
    if (allCaught || burstIdx === caughtCount) return;

    const currentIdx = caughtCount;
    audioManager.playChime('success', calmMode);
    setBurstIdx(currentIdx);

    const nextCount = currentIdx + 1;
    if (nextCount >= STAR_STAGES.length) {
      setCaughtCount(STAR_STAGES.length);
      setAllCaught(true);
      const id = window.setTimeout(() => {
        onSuccess(successMessage);
      }, 1450);
      timersRef.current.push(id);
    } else {
      const id = window.setTimeout(() => {
        setBurstIdx(null);
        setCaughtCount(nextCount);
        audioManager.playChime('prompt', calmMode);
      }, 450);
      timersRef.current.push(id);
    }
  };

  const handleCloudTap = (cloudId: number) => {
    if (allCaught) return;
    onTapSound();
    setCloudBounce(cloudId);
    onRetry('Бұл жұмсақ бұлт! Жарқыраған алтын жұлдызды ақырын түрт!');
    const id = window.setTimeout(() => {
      setCloudBounce((prev) => (prev === cloudId ? null : prev));
    }, 650);
    timersRef.current.push(id);
  };

  const activeStage = STAR_STAGES[caughtCount];

  return (
    <div className="space-y-5 select-none">
      {/* Visual Star-Socket Progress Strip (Zero numbers, zero counting!) */}
      <div className="flex items-center justify-center gap-3 rounded-3xl bg-gradient-to-r from-indigo-900 via-blue-900 to-teal-800 border-3 border-white/90 px-6 py-3 shadow-[0_6px_0_#1E1B4B] max-w-md mx-auto">
        {STAR_STAGES.map((st, idx) => {
          const isLit = idx < caughtCount;
          const isCurrent = idx === caughtCount && !allCaught;
          return (
            <div
              key={st.id}
              className={`w-11 h-11 rounded-full border-3 flex items-center justify-center transition-all duration-300 ${
                isLit
                  ? 'bg-gradient-to-b from-yellow-300 to-amber-500 border-white scale-110 shadow-[0_0_16px_rgba(253,224,71,0.75)]'
                  : isCurrent
                  ? 'bg-indigo-800/80 border-amber-300 scale-105 ring-3 ring-amber-200/40'
                  : 'bg-indigo-950/60 border-white/35 opacity-70'
              }`}
            >
              <Star
                className={`w-6 h-6 transition-all ${
                  isLit
                    ? 'fill-amber-950 text-amber-950'
                    : isCurrent
                    ? 'text-amber-300'
                    : 'text-white/40'
                }`}
              />
            </div>
          );
        })}
      </div>

      {/* Serene Twilight Pixar 3D Night Sky Stage */}
      <div
        className="relative w-full h-80 sm:h-96 rounded-[34px] border-4 border-white overflow-hidden shadow-[0_12px_0_#1E1B4B,0_22px_40px_rgba(15,23,42,0.36)]"
        style={{
          background:
            'linear-gradient(180deg, #0F172A 0%, #1E3A8A 48%, #0F766E 88%, #064E3B 100%)',
        }}
      >
        {/* Static Soft Background Stars & Moon & Cozy Sleeping Hill */}
        <svg
          viewBox="0 0 640 340"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id={`${uid}-moon`} cx="35%" cy="35%" r="70%">
              <stop offset="0%" stopColor="#FEF9C3" />
              <stop offset="100%" stopColor="#FDE047" />
            </radialGradient>
            <filter id={`${uid}-starglow`} x="-35%" y="-35%" width="170%" height="170%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Subtle calm twinkle dots */}
          {[
            { x: 140, y: 46, r: 2.5 },
            { x: 260, y: 34, r: 2 },
            { x: 380, y: 42, r: 2.5 },
            { x: 520, y: 38, r: 3 },
            { x: 585, y: 88, r: 2 },
            { x: 96, y: 170, r: 2 },
          ].map((d, idx) => (
            <circle key={idx} cx={d.x} cy={d.y} r={d.r} fill="#E0F2FE" opacity="0.55" />
          ))}

          {/* Smiling Crescent Moon */}
          <g transform="translate(74 66)">
            <circle cx="0" cy="0" r="36" fill="#FEF9C3" opacity="0.16" />
            <path
              d="M6 -28 C-14 -28 -28 -14 -28 4 C-28 22 -14 34 6 34 C16 34 24 30 28 24 C14 25 2 16 0 2 C-2 -12 8 -22 20 -26 C15 -27 11 -28 6 -28 Z"
              fill={`url(#${uid}-moon)`}
              stroke="#FFFFFF"
              strokeWidth="2.5"
            />
            <circle cx="-13" cy="2" r="2.2" fill="#78350F" />
            <path d="M-15 10 Q-10 14 -5 10" fill="none" stroke="#78350F" strokeWidth="2" strokeLinecap="round" />
          </g>

          {/* Cozy Soft Rolling Meadow Hills at Bottom */}
          <path d="M0 282 Q160 248 320 278 T640 270 L640 340 L0 340 Z" fill="#047857" />
          <path d="M0 298 Q220 272 440 296 T640 288 L640 340 L0 340 Z" fill="#065F46" />

          {/* Friendly Little Owl Watching Quietly on Hill */}
          <g transform="translate(572 268)">
            <ellipse cx="0" cy="0" rx="22" ry="26" fill="#A855F7" stroke="#FFFFFF" strokeWidth="2.5" />
            <ellipse cx="0" cy="7" rx="13" ry="15" fill="#FDE68A" />
            <circle cx="-8" cy="-8" r="7" fill="#FFFFFF" />
            <circle cx="8" cy="-8" r="7" fill="#FFFFFF" />
            <circle cx="-8" cy="-8" r="3.2" fill="#0F172A" />
            <circle cx="8" cy="-8" r="3.2" fill="#0F172A" />
            <polygon points="0,-4 -4,2 4,2" fill="#F59E0B" />
          </g>

          {/* Glowing Constellation Lines Connecting Caught Stars */}
          {caughtCount > 1 && (
            <polyline
              fill="none"
              stroke="#FDE047"
              strokeOpacity="0.72"
              strokeWidth="4"
              strokeDasharray="8 6"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={STAR_STAGES.slice(0, caughtCount)
                .map((s) => `${(s.anchorX / 100) * 640},${(s.anchorY / 100) * 340}`)
                .join(' ')}
            />
          )}

          {/* Soft Constellation Target Rings for Upcoming & Caught Stars */}
          {STAR_STAGES.map((st, idx) => {
            const cx = (st.anchorX / 100) * 640;
            const cy = (st.anchorY / 100) * 340;
            const isCaught = idx < caughtCount;
            if (!isCaught) return null;
            return (
              <g key={st.id} transform={`translate(${cx} ${cy})`} filter={`url(#${uid}-starglow)`}>
                <polygon
                  points="0,-20 6,-6 20,-5 9,5 12,19 0,11 -12,19 -9,5 -20,-5 -6,-6"
                  fill="#FDE047"
                  stroke="#FFFFFF"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
              </g>
            );
          })}
        </svg>

        {/* Two Calm Interactive Fluffy Clouds (Gentle distractors without harsh error!) */}
        <button
          type="button"
          onClick={() => handleCloudTap(1)}
          style={{ left: '16%', top: '70%' }}
          className={`absolute -translate-x-1/2 -translate-y-1/2 px-5 py-3 rounded-full bg-white/85 border-2 border-sky-200 shadow-lg cursor-pointer transition-transform ${
            cloudBounce === 1 ? 'scale-90' : 'hover:scale-105'
          }`}
          aria-label="Бұлт"
        >
          <span className="flex items-center gap-1">
            <span className="w-6 h-6 rounded-full bg-sky-100 inline-block" />
            <span className="w-8 h-8 rounded-full bg-white inline-block -ml-3" />
            <span className="w-6 h-6 rounded-full bg-sky-100 inline-block -ml-3" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleCloudTap(2)}
          style={{ left: '72%', top: '20%' }}
          className={`absolute -translate-x-1/2 -translate-y-1/2 px-5 py-3 rounded-full bg-white/85 border-2 border-sky-200 shadow-lg cursor-pointer transition-transform ${
            cloudBounce === 2 ? 'scale-90' : 'hover:scale-105'
          }`}
          aria-label="Бұлт"
        >
          <span className="flex items-center gap-1">
            <span className="w-6 h-6 rounded-full bg-sky-100 inline-block" />
            <span className="w-8 h-8 rounded-full bg-white inline-block -ml-3" />
            <span className="w-6 h-6 rounded-full bg-sky-100 inline-block -ml-3" />
          </span>
        </button>

        {/* Active Smiling Golden 3D Star Moving Gently Across the Sky */}
        {!allCaught && activeStage && (
          <button
            type="button"
            onClick={handleCatchStar}
            style={{
              left: `${starPos.x}%`,
              top: `${starPos.y}%`,
              touchAction: 'manipulation',
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-amber-300/30 border-3 border-amber-200/80 shadow-[0_0_28px_rgba(253,224,71,0.65)] flex items-center justify-center hover:scale-110 active:scale-95 transition-transform cursor-pointer z-10"
            aria-label="Алтын жұлдыз"
          >
            <AnswerBurst3D active={burstIdx === caughtCount} />
            <svg width="74" height="74" viewBox="0 0 80 80" className="drop-shadow-lg pointer-events-none">
              <defs>
                <radialGradient id={`${uid}-star3d`} cx="35%" cy="30%" r="72%">
                  <stop offset="0%" stopColor="#FEF9C3" />
                  <stop offset="55%" stopColor="#FACC15" />
                  <stop offset="100%" stopColor="#EA580C" />
                </radialGradient>
              </defs>
              <polygon
                points="40,6 49,27 72,29 54,44 60,67 40,55 20,67 26,44 8,29 31,27"
                fill={`url(#${uid}-star3d)`}
                stroke="#FFFFFF"
                strokeWidth="4"
                strokeLinejoin="round"
              />
              {/* Cute Friendly Smile on the Star */}
              <circle cx="33" cy="36" r="2.8" fill="#451A03" />
              <circle cx="47" cy="36" r="2.8" fill="#451A03" />
              <path d="M34 44 Q40 49 46 44" fill="none" stroke="#451A03" strokeWidth="2.8" strokeLinecap="round" />
            </svg>
          </button>
        )}

        <AnswerBurst3D active={allCaught} />

        {/* Calm Praise Banner on Completing All 4 Stars */}
        {allCaught && (
          <div className="absolute inset-x-0 bottom-5 flex justify-center px-4 pointer-events-none z-20">
            <div className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 border-4 border-white text-white font-display font-black text-lg sm:text-2xl shadow-2xl">
              <CheckCircle2 className="w-7 h-7 shrink-0" />
              <span>Жарайсың! Барлық жұлдызды ұстап алдың!</span>
              <Sparkles className="w-6 h-6 text-yellow-200 shrink-0" />
            </div>
          </div>
        )}
      </div>

      {/* Simple Visual Helper Caption (Clear for caregivers & children alike) */}
      <p className="text-center font-display font-extrabold text-base sm:text-lg text-teal-950">
        Жайлап жүзіп жүрген алтын жұлдызды ақырын түрт!
      </p>
    </div>
  );
};
