import React, { useEffect, useId, useRef, useState } from 'react';
import { audioManager } from '../../utils/audioManager';
import { AnswerBurst3D } from './AnswerBurst3D';
import { Check, Hand, Sparkles } from 'lucide-react';

interface MagicGardenEngineProps {
  activityId: string;
  calmMode?: boolean;
  onSuccess: (msg: string) => void;
  onRetry: (msg: string) => void;
  onTapSound: () => void;
  successMessage: string;
}

type GardenPieceId = 'seed' | 'water' | 'sun' | 'flower';

interface GardenStep {
  id: GardenPieceId;
  stepNum: number;
  title: string;
  prompt: string;
  hintIfEarly: string;
  solvedBanner: string;
  burstPos: { x: number; y: number };
  palette: string;
}

const GARDEN_STEPS: GardenStep[] = [
  {
    id: 'seed',
    stepNum: 1,
    title: 'Дән егу',
    prompt: '1-қадам: Алдымен топыраққа кішкентай дәнді отырғызайық!',
    hintIfEarly: 'Алдымен топыраққа дәнді отырғызып алайық, сосын су құямыз!',
    solvedBanner: 'Дән жылы топыраққа отырғызылды!',
    burstPos: { x: 50, y: 74 },
    palette: 'from-amber-500 via-orange-500 to-amber-700 shadow-[0_7px_0_#92400E]',
  },
  {
    id: 'water',
    stepNum: 2,
    title: 'Таза су',
    prompt: '2-қадам: Дән өсіп шығуы үшін оған таза су құй!',
    hintIfEarly: 'Топырақ әлі құрғақ! Алдымен дәнге су құяйық!',
    solvedBanner: 'Тамаша! Су ішкен дәннен жасыл өскін шықты!',
    burstPos: { x: 50, y: 58 },
    palette: 'from-sky-400 via-cyan-500 to-blue-600 shadow-[0_7px_0_#1D4ED8]',
  },
  {
    id: 'sun',
    stepNum: 3,
    title: 'Күн сәулесі',
    prompt: '3-қадам: Жасыл өскін өсуі үшін аспанға Күнді шақырайық!',
    hintIfEarly: 'Өскін әлі кішкентай! Алдымен күн сәулесімен жылытайық!',
    solvedBanner: 'Күн сәулесімен өскін биіктеп, әдемі бүршік пайда болды!',
    burstPos: { x: 74, y: 24 },
    palette: 'from-yellow-400 via-amber-400 to-orange-500 shadow-[0_7px_0_#B45309]',
  },
  {
    id: 'flower',
    stepNum: 4,
    title: 'Жарқын гүл',
    prompt: '4-қадам: Бүршікті сиқырлы гүлге айналдырып, бақты жайнат!',
    hintIfEarly: '',
    solvedBanner: 'Алақай! Сенің сиқырлы бағыңда әдемі гүлдер жайнады!',
    burstPos: { x: 50, y: 42 },
    palette: 'from-rose-400 via-pink-500 to-red-600 shadow-[0_7px_0_#9F1239]',
  },
];

// Order of choice cards below (intentionally non-sequential so the 4-year-old thinks & picks in order!)
const DISPLAY_ORDER: GardenPieceId[] = ['water', 'seed', 'flower', 'sun'];

const GardenPiece3DIcon: React.FC<{ id: GardenPieceId; size?: number }> = ({
  id,
  size = 70,
}) => {
  const uid = useId().replace(/:/g, '');

  if (id === 'seed') {
    return (
      <svg width={size} height={size} viewBox="0 0 90 90" fill="none">
        <defs>
          <radialGradient id={`sd-${uid}`} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="45%" stopColor="#D97706" />
            <stop offset="100%" stopColor="#78350F" />
          </radialGradient>
        </defs>
        <ellipse cx="45" cy="76" rx="22" ry="5" fill="#0F172A" opacity="0.2" />
        {/* Plump 3D Seed */}
        <path
          d="M45 14 C64 30, 68 58, 45 72 C22 58, 26 30, 45 14 Z"
          fill={`url(#sd-${uid})`}
          stroke="#FFFFFF"
          strokeWidth="3.5"
        />
        {/* Tiny green life shoot tip */}
        <path d="M45 17 C45 9, 54 6, 59 11 C53 16, 48 18, 45 17 Z" fill="#4ADE80" stroke="#FFFFFF" strokeWidth="2" />
        {/* Specular highlight */}
        <ellipse cx="37" cy="40" rx="5.5" ry="12" transform="rotate(-14 37 40)" fill="#FFFFFF" opacity="0.58" />
      </svg>
    );
  }

  if (id === 'water') {
    return (
      <svg width={size} height={size} viewBox="0 0 90 90" fill="none">
        <defs>
          <radialGradient id={`wt-${uid}`} cx="34%" cy="30%" r="72%">
            <stop offset="0%" stopColor="#E0F2FE" />
            <stop offset="40%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#0369A1" />
          </radialGradient>
        </defs>
        <ellipse cx="45" cy="78" rx="22" ry="5" fill="#0F172A" opacity="0.18" />
        {/* 3D Watering Can */}
        <path d="M52 38 L76 22 L80 29 L57 48 Z" fill="#0EA5E9" stroke="#FFFFFF" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M23 42 C11 42, 11 62, 24 62" stroke="#0284C7" strokeWidth="6" strokeLinecap="round" />
        <rect x="23" y="36" width="36" height="36" rx="12" fill={`url(#wt-${uid})`} stroke="#FFFFFF" strokeWidth="3.5" />
        <rect x="29" y="42" width="10" height="22" rx="5" fill="#FFFFFF" opacity="0.38" />
        {/* Sparkling droplet */}
        <path d="M77 38 C77 38, 84 46, 84 51 A7 7 0 1 1 70 51 C70 46, 77 38, 77 38 Z" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="2.5" />
      </svg>
    );
  }

  if (id === 'sun') {
    return (
      <svg width={size} height={size} viewBox="0 0 90 90" fill="none">
        <defs>
          <radialGradient id={`sn-${uid}`} cx="36%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#FEF9C3" />
            <stop offset="50%" stopColor="#FACC15" />
            <stop offset="100%" stopColor="#EA580C" />
          </radialGradient>
        </defs>
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <line
            key={a}
            x1="45"
            y1="10"
            x2="45"
            y2="19"
            stroke="#FDE047"
            strokeWidth="6"
            strokeLinecap="round"
            transform={`rotate(${a} 45 45)`}
          />
        ))}
        <circle cx="45" cy="45" r="24" fill={`url(#sn-${uid})`} stroke="#FFFFFF" strokeWidth="3.5" />
        <circle cx="38" cy="41" r="2.8" fill="#7C2D12" />
        <circle cx="52" cy="41" r="2.8" fill="#7C2D12" />
        <path d="M39 50 Q45 55 51 50" stroke="#7C2D12" strokeWidth="2.8" strokeLinecap="round" fill="none" />
        <ellipse cx="36" cy="31" rx="7" ry="4" transform="rotate(-25 36 31)" fill="#FFFFFF" opacity="0.65" />
      </svg>
    );
  }

  // flower
  return (
    <svg width={size} height={size} viewBox="0 0 90 90" fill="none">
      <defs>
        <radialGradient id={`fl-${uid}`} cx="38%" cy="32%" r="70%">
          <stop offset="0%" stopColor="#FDA4AF" />
          <stop offset="55%" stopColor="#F43F5E" />
          <stop offset="100%" stopColor="#BE123C" />
        </radialGradient>
      </defs>
      <path d="M45 50 V80" stroke="#16A34A" strokeWidth="7" strokeLinecap="round" />
      <ellipse cx="34" cy="68" rx="10" ry="5" fill="#22C55E" stroke="#FFFFFF" strokeWidth="2" transform="rotate(-28 34 68)" />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <ellipse
          key={a}
          cx="45"
          cy="21"
          rx="11"
          ry="15"
          fill={`url(#fl-${uid})`}
          stroke="#FFFFFF"
          strokeWidth="2.5"
          transform={`rotate(${a} 45 38)`}
        />
      ))}
      <circle cx="45" cy="38" r="12" fill="#FACC15" stroke="#FFFFFF" strokeWidth="3" />
      <ellipse cx="41" cy="34" rx="4" ry="2.5" transform="rotate(-25 41 34)" fill="#FFFFFF" opacity="0.7" />
    </svg>
  );
};

export const MagicGardenEngine: React.FC<MagicGardenEngineProps> = ({
  activityId,
  calmMode = false,
  onSuccess,
  onRetry,
  onTapSound,
  successMessage,
}) => {
  const uid = useId().replace(/:/g, '');
  // completedCount: 0..4 (0=empty soil, 1=seed planted, 2=watered+sprout, 3=sun+bud, 4=blooming flower garden!)
  const [completedCount, setCompletedCount] = useState(0);
  const [stepBanner, setStepBanner] = useState<string | null>(null);
  const [burstingStep, setBurstingStep] = useState<GardenStep | null>(null);
  const [wrongId, setWrongId] = useState<GardenPieceId | null>(null);
  const [draggingId, setDraggingId] = useState<GardenPieceId | null>(null);
  const [dragPos, setDragPos] = useState({ x: 0, y: 0 });
  const [overStage, setOverStage] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const dragStartRef = useRef<{
    x: number;
    y: number;
    id: GardenPieceId;
    moved: boolean;
  } | null>(null);

  useEffect(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setCompletedCount(0);
    setStepBanner(null);
    setBurstingStep(null);
    setWrongId(null);
    setDraggingId(null);
    setOverStage(false);
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [activityId]);

  const isAllDone = completedCount >= GARDEN_STEPS.length;
  const activeStep = GARDEN_STEPS[Math.min(completedCount, GARDEN_STEPS.length - 1)];

  const handlePickPiece = (pieceId: GardenPieceId) => {
    if (isAllDone) return;
    // Ignore already completed pieces
    const pieceIndex = GARDEN_STEPS.findIndex((s) => s.id === pieceId);
    if (pieceIndex < completedCount) return;

    if (pieceId === activeStep.id) {
      if (pieceId === 'seed') {
        audioManager.playObjectSound('leaf', calmMode);
      } else if (pieceId === 'water') {
        audioManager.playObjectSound('water', calmMode);
      } else if (pieceId === 'sun') {
        audioManager.playChime('prompt', calmMode);
      } else {
        audioManager.playChime('success', calmMode);
      }
      const nextCount = completedCount + 1;
      setWrongId(null);
      setCompletedCount(nextCount);
      setBurstingStep(activeStep);
      setStepBanner(activeStep.solvedBanner);

      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (nextCount >= GARDEN_STEPS.length) {
        timerRef.current = window.setTimeout(() => {
          timerRef.current = null;
          onSuccess(successMessage);
        }, 1450);
      } else {
        timerRef.current = window.setTimeout(() => {
          timerRef.current = null;
          setBurstingStep(null);
        }, 1100);
      }
    } else {
      onTapSound();
      setWrongId(pieceId);
      onRetry(activeStep.hintIfEarly);
      window.setTimeout(() => setWrongId(null), 650);
    }
  };

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (!dragStartRef.current) return;
      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;
      if (!dragStartRef.current.moved && Math.hypot(dx, dy) > 10) {
        dragStartRef.current.moved = true;
        setDraggingId(dragStartRef.current.id);
      }
      if (dragStartRef.current.moved) {
        setDragPos({ x: e.clientX, y: e.clientY });
        if (stageRef.current) {
          const rect = stageRef.current.getBoundingClientRect();
          const inside =
            e.clientX >= rect.left &&
            e.clientX <= rect.right &&
            e.clientY >= rect.top &&
            e.clientY <= rect.bottom;
          setOverStage(inside);
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!dragStartRef.current) return;
      const info = dragStartRef.current;
      dragStartRef.current = null;

      if (!info.moved) {
        handlePickPiece(info.id);
      } else if (stageRef.current) {
        const rect = stageRef.current.getBoundingClientRect();
        const inside =
          e.clientX >= rect.left &&
          e.clientX <= rect.right &&
          e.clientY >= rect.top &&
          e.clientY <= rect.bottom;
        if (inside) {
          handlePickPiece(info.id);
        }
      }
      setDraggingId(null);
      setOverStage(false);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  });

  const handleCardPointerDown = (e: React.PointerEvent, id: GardenPieceId) => {
    const idx = GARDEN_STEPS.findIndex((s) => s.id === id);
    if (isAllDone || idx < completedCount) return;
    e.preventDefault();
    dragStartRef.current = { x: e.clientX, y: e.clientY, id, moved: false };
    setDragPos({ x: e.clientX, y: e.clientY });
  };

  const hasSeed = completedCount >= 1;
  const hasWater = completedCount >= 2;
  const hasSun = completedCount >= 3;
  const hasBloom = completedCount >= 4;

  return (
    <div className="space-y-5">
      {/* 4-Step Sequential Progression Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 max-w-2xl mx-auto">
        <div className="flex items-center gap-2 font-display font-black text-base sm:text-lg text-emerald-950">
          <Sparkles className="w-5 h-5 text-amber-500 shrink-0" />
          <span>{isAllDone ? '4 / 4 · Бақша жайнады!' : `${completedCount + 1}-қадам / 4`}</span>
        </div>

        <div className="flex items-center gap-2">
          {GARDEN_STEPS.map((st, idx) => {
            const done = idx < completedCount;
            const current = idx === completedCount && !isAllDone;
            return (
              <div
                key={st.id}
                className={`px-3 py-1.5 rounded-2xl border-2 font-display font-black text-xs sm:text-sm flex items-center gap-1.5 transition-all ${
                  done
                    ? 'bg-emerald-500 border-white text-white shadow-[0_3px_0_#15803D]'
                    : current
                    ? 'bg-amber-400 border-white text-amber-950 scale-105 shadow-[0_3px_0_#B45309]'
                    : 'bg-white/85 border-emerald-200 text-slate-500'
                }`}
              >
                {done ? <Check className="w-4 h-4 stroke-[3]" /> : <span>{st.stepNum}</span>}
                <span className="hidden sm:inline">{st.title}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main 3D Pixar Garden Interactive Stage */}
      <div
        ref={stageRef}
        className={`relative mx-auto w-full max-w-[650px] rounded-[32px] border-4 p-2 sm:p-3 transition-all shadow-[0_12px_0_#15803D,0_22px_36px_rgba(20,83,45,0.34)] ${
          isAllDone
            ? 'bg-gradient-to-b from-emerald-300 to-green-500 border-white ring-4 ring-yellow-300'
            : overStage
            ? 'bg-gradient-to-b from-amber-200 to-emerald-300 border-white ring-4 ring-amber-400 scale-[1.01]'
            : 'bg-gradient-to-b from-sky-300 via-emerald-200 to-green-400 border-white ring-3 ring-emerald-300'
        }`}
      >
        {burstingStep && (
          <div
            className="absolute pointer-events-none z-20"
            style={{
              left: `${burstingStep.burstPos.x}%`,
              top: `${burstingStep.burstPos.y}%`,
              transform: 'translate(-50%, -50%)',
            }}
          >
            <AnswerBurst3D active />
          </div>
        )}

        <svg viewBox="0 0 560 300" className="w-full h-auto select-none block">
          <defs>
            <linearGradient id={`sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={hasSun ? '#38BDF8' : '#7DD3FC'} />
              <stop offset="65%" stopColor={hasSun ? '#FEF9C3' : '#E0F2FE'} />
              <stop offset="100%" stopColor="#DCFCE7" />
            </linearGradient>
            <radialGradient id={`sun3d-${uid}`} cx="36%" cy="32%" r="70%">
              <stop offset="0%" stopColor="#FEF9C3" />
              <stop offset="48%" stopColor="#FACC15" />
              <stop offset="100%" stopColor="#EA580C" />
            </radialGradient>
            <radialGradient id={`sunHalo-${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#FACC15" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`hill1-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#86EFAC" />
              <stop offset="100%" stopColor="#22C55E" />
            </linearGradient>
            <linearGradient id={`hill2-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4ADE80" />
              <stop offset="100%" stopColor="#16A34A" />
            </linearGradient>
            <linearGradient id={`soil-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={hasWater ? '#78350F' : '#B45309'} />
              <stop offset="100%" stopColor={hasWater ? '#451A03' : '#78350F'} />
            </linearGradient>
            <linearGradient id={`pot-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FB923C" />
              <stop offset="55%" stopColor="#EA580C" />
              <stop offset="100%" stopColor="#9A3412" />
            </linearGradient>
            <linearGradient id={`stem-${uid}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#86EFAC" />
              <stop offset="45%" stopColor="#22C55E" />
              <stop offset="100%" stopColor="#15803D" />
            </linearGradient>
            <radialGradient id={`petal3d-${uid}`} cx="38%" cy="30%" r="72%">
              <stop offset="0%" stopColor="#FDA4AF" />
              <stop offset="50%" stopColor="#F43F5E" />
              <stop offset="100%" stopColor="#BE123C" />
            </radialGradient>
            <radialGradient id={`goldCore-${uid}`} cx="35%" cy="30%" r="72%">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="55%" stopColor="#FACC15" />
              <stop offset="100%" stopColor="#D97706" />
            </radialGradient>
          </defs>

          {/* 3D Sky & Soft Clouds */}
          <rect x="0" y="0" width="560" height="300" rx="24" fill={`url(#sky-${uid})`} />

          {/* Left Fluffy 3D Cloud */}
          <g opacity="0.92">
            <circle cx="96" cy="58" r="24" fill="#FFFFFF" />
            <circle cx="122" cy="52" r="28" fill="#FFFFFF" />
            <circle cx="148" cy="60" r="22" fill="#FFFFFF" />
            <rect x="78" y="56" width="88" height="24" rx="12" fill="#F8FAFC" />
          </g>

          {/* Sun Zone (Top Right): Dashed Target on Step 3, Radiant 3D Sun once placed */}
          {hasSun ? (
            <g transform="translate(446, 62)">
              <circle cx="0" cy="0" r="64" fill={`url(#sunHalo-${uid})`} />
              {/* Soft Sunbeams */}
              <polygon points="-24,26 -160,180 -95,180" fill="#FEF08A" opacity="0.22" />
              {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a) => (
                <line
                  key={a}
                  x1="0"
                  y1="-42"
                  x2="0"
                  y2="-52"
                  stroke="#FDE047"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                  transform={`rotate(${a})`}
                />
              ))}
              <circle cx="0" cy="0" r="34" fill={`url(#sun3d-${uid})`} stroke="#FFFFFF" strokeWidth="4" />
              <circle cx="-10" cy="-4" r="3.8" fill="#7C2D12" />
              <circle cx="10" cy="-4" r="3.8" fill="#7C2D12" />
              <path d="M-9 8 Q0 15 9 8" stroke="#7C2D12" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              <ellipse cx="-12" cy="-16" rx="9" ry="5" transform="rotate(-28 -12 -16)" fill="#FFFFFF" opacity="0.65" />
            </g>
          ) : completedCount === 2 ? (
            <g transform="translate(446, 62)">
              {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
                <line
                  key={a}
                  x1="0"
                  y1="-33"
                  x2="0"
                  y2="-41"
                  stroke="#F59E0B"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray="4 3"
                  transform={`rotate(${a})`}
                />
              ))}
              <circle
                cx="0"
                cy="0"
                r="26"
                fill="#FEF9C3"
                fillOpacity="0.72"
                stroke="#F59E0B"
                strokeWidth="3.5"
                strokeDasharray="7 5"
              />
            </g>
          ) : null}

          {/* Rolling 3D Meadow Hills */}
          <path d="M0 225 Q150 185 320 222 T560 212 V300 H0 Z" fill={`url(#hill1-${uid})`} />
          <path d="M0 245 Q190 215 390 246 T560 238 V300 H0 Z" fill={`url(#hill2-${uid})`} />

          {/* 3D Terracotta Flower Bed / Raised Pot */}
          <g transform="translate(280, 242)">
            {/* Cast Ground Shadow */}
            <ellipse cx="0" cy="40" rx="138" ry="14" fill="#14532D" opacity="0.32" />
            {/* 3D Pot Body */}
            <path
              d="M-118 -14 H118 L98 34 C96 40, -96 40, -98 34 Z"
              fill={`url(#pot-${uid})`}
              stroke="#FFFFFF"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            {/* Rim */}
            <rect x="-130" y="-28" width="260" height="22" rx="11" fill="#FB923C" stroke="#FFFFFF" strokeWidth="4" />
            {/* Soil Mound */}
            <ellipse cx="0" cy="-24" rx="108" ry="18" fill={`url(#soil-${uid})`} stroke="#451A03" strokeWidth="2.5" />
          </g>

          {/* STEP 1: Planting Hole Target OR Planted Seed */}
          {!hasSeed && (
            <g transform="translate(280, 218)">
              <ellipse
                cx="0"
                cy="0"
                rx="32"
                ry="12"
                fill="#451A03"
                stroke="#FACC15"
                strokeWidth="3.5"
                strokeDasharray="7 5"
              />
              {/* Seed silhouette */}
              <path
                d="M0 -56 C14 -44, 16 -24, 0 -16 C-16 -24, -14 -44, 0 -56 Z"
                fill="#FEF3C7"
                fillOpacity="0.88"
                stroke="#D97706"
                strokeWidth="3"
                strokeDasharray="6 4"
              />
            </g>
          )}

          {hasSeed && !hasWater && (
            <g transform="translate(280, 216)">
              {/* Cozy planted 3D seed peeking in soil */}
              <path
                d="M0 -18 C13 -7, 15 10, 0 18 C-15 10, -13 -7, 0 -18 Z"
                fill="#D97706"
                stroke="#FFFFFF"
                strokeWidth="2.5"
              />
              <ellipse cx="-4" cy="-3" rx="3" ry="6" fill="#FFFFFF" opacity="0.55" />
              {/* Step 2 Water Drop Target */}
              <g transform="translate(0, -64)">
                <path
                  d="M0 -24 C0 -24, 18 -4, 18 8 A18 18 0 1 1 -18 8 C-18 -4, 0 -24, 0 -24 Z"
                  fill="#E0F2FE"
                  fillOpacity="0.9"
                  stroke="#0284C7"
                  strokeWidth="3.5"
                  strokeDasharray="7 5"
                />
              </g>
            </g>
          )}

          {/* STEP 2+: 3D Water Droplets Celebration + Growing 3D Sprout */}
          {hasWater && (
            <g>
              {/* Sparkling water mist drops near soil */}
              {!hasSun && (
                <g opacity="0.9">
                  <path d="M236 142 C236 142, 243 151, 243 156 A7 7 0 1 1 229 156 C229 151, 236 142, 236 142 Z" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="2" />
                  <path d="M324 148 C324 148, 331 157, 331 162 A7 7 0 1 1 317 162 C317 157, 324 148, 324 148 Z" fill="#0EA5E9" stroke="#FFFFFF" strokeWidth="2" />
                </g>
              )}

              {/* Growing 3D Stem & Leaves */}
              <g transform="translate(280, 218)">
                <path
                  d={hasSun ? 'M0 0 Q-6 -62 0 -116' : 'M0 0 Q-3 -32 0 -56'}
                  fill="none"
                  stroke={`url(#stem-${uid})`}
                  strokeWidth={hasSun ? 14 : 11}
                  strokeLinecap="round"
                />
                {/* Left 3D Leaf */}
                <g transform={hasSun ? 'translate(-2, -52) rotate(-32)' : 'translate(-2, -30) rotate(-32)'}>
                  <ellipse cx="-22" cy="0" rx="24" ry="12" fill="#22C55E" stroke="#FFFFFF" strokeWidth="3" />
                  <ellipse cx="-24" cy="-3" rx="14" ry="4" fill="#86EFAC" opacity="0.7" />
                </g>
                {/* Right 3D Leaf */}
                <g transform={hasSun ? 'translate(2, -72) rotate(28)' : 'translate(2, -38) rotate(28)'}>
                  <ellipse cx="22" cy="0" rx="24" ry="12" fill="#16A34A" stroke="#FFFFFF" strokeWidth="3" />
                  <ellipse cx="20" cy="-3" rx="14" ry="4" fill="#86EFAC" opacity="0.65" />
                </g>

                {/* Step 3: Closed bud or Step 4 flower silhouette target */}
                {hasSun && !hasBloom && (
                  <g transform="translate(0, -124)">
                    {/* Dashed Flower Petal Silhouette Halo */}
                    {[0, 60, 120, 180, 240, 300].map((a) => (
                      <ellipse
                        key={a}
                        cx="0"
                        cy="-24"
                        rx="12"
                        ry="16"
                        fill="#FFE4E6"
                        fillOpacity="0.6"
                        stroke="#F43F5E"
                        strokeWidth="2.5"
                        strokeDasharray="5 4"
                        transform={`rotate(${a})`}
                      />
                    ))}
                    {/* Cute closed flower bud */}
                    <path d="M0 -20 C14 -9, 14 12, 0 16 C-14 12, -14 -9, 0 -20 Z" fill="#FB7185" stroke="#FFFFFF" strokeWidth="3" />
                    <path d="M-11 9 Q0 20 11 9" fill="#22C55E" stroke="#FFFFFF" strokeWidth="2" />
                  </g>
                )}

                {/* STEP 4: Full 3D Pixar Blooming Garden + Side Mini Flowers + Butterfly! */}
                {hasBloom && (
                  <g>
                    {/* Main Giant 3D Center Flower */}
                    <g transform="translate(0, -126)">
                      <circle cx="0" cy="0" r="56" fill="#FEF08A" opacity="0.28" />
                      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
                        <ellipse
                          key={a}
                          cx="0"
                          cy="-28"
                          rx="16"
                          ry="22"
                          fill={`url(#petal3d-${uid})`}
                          stroke="#FFFFFF"
                          strokeWidth="3"
                          transform={`rotate(${a})`}
                        />
                      ))}
                      <circle cx="0" cy="0" r="19" fill={`url(#goldCore-${uid})`} stroke="#FFFFFF" strokeWidth="3.5" />
                      <circle cx="-6" cy="-3" r="2.5" fill="#78350F" />
                      <circle cx="6" cy="-3" r="2.5" fill="#78350F" />
                      <path d="M-5 5 Q0 10 5 5" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                    </g>

                    {/* Companion Left & Right Mini 3D Flowers */}
                    <g transform="translate(-72, -16)">
                      <path d="M0 16 V-24" stroke="#16A34A" strokeWidth="7" strokeLinecap="round" />
                      {[0, 72, 144, 216, 288].map((a) => (
                        <circle key={a} cx="0" cy="-36" r="10" fill="#FB923C" stroke="#FFFFFF" strokeWidth="2" transform={`rotate(${a} 0 -24)`} />
                      ))}
                      <circle cx="0" cy="-24" r="8" fill="#FACC15" stroke="#FFFFFF" strokeWidth="2" />
                    </g>
                    <g transform="translate(74, -16)">
                      <path d="M0 16 V-26" stroke="#16A34A" strokeWidth="7" strokeLinecap="round" />
                      {[0, 72, 144, 216, 288].map((a) => (
                        <circle key={a} cx="0" cy="-38" r="10" fill="#A855F7" stroke="#FFFFFF" strokeWidth="2" transform={`rotate(${a} 0 -26)`} />
                      ))}
                      <circle cx="0" cy="-26" r="8" fill="#FDE047" stroke="#FFFFFF" strokeWidth="2" />
                    </g>

                    {/* Cute 3D Butterfly visiting the bloom */}
                    <g
                      transform="translate(-88, -148)"
                      className={calmMode ? '' : 'animate-gentle-float'}
                    >
                      <ellipse cx="-11" cy="-6" rx="12" ry="9" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="2.5" transform="rotate(-24 -11 -6)" />
                      <ellipse cx="11" cy="-6" rx="12" ry="9" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="2.5" transform="rotate(24 11 -6)" />
                      <ellipse cx="-8" cy="7" rx="8" ry="6" fill="#FACC15" stroke="#FFFFFF" strokeWidth="2" transform="rotate(18 -8 7)" />
                      <ellipse cx="8" cy="7" rx="8" ry="6" fill="#FACC15" stroke="#FFFFFF" strokeWidth="2" transform="rotate(-18 8 7)" />
                      <rect x="-3" y="-10" width="6" height="22" rx="3" fill="#1E293B" />
                    </g>
                  </g>
                )}
              </g>
            </g>
          )}
        </svg>

        {stepBanner && (
          <div className="mt-2.5 rounded-2xl bg-emerald-600 border-2 border-white px-4 py-2 text-center font-display font-black text-white text-sm sm:text-base flex items-center justify-center gap-2 shadow-md">
            <Sparkles className="w-5 h-5 text-yellow-200 shrink-0" />
            <span>{stepBanner}</span>
          </div>
        )}
      </div>

      {/* Clear Sequential Instruction Box */}
      <div className="rounded-2xl bg-white/95 border-3 border-emerald-200 px-5 py-3.5 text-center shadow-sm max-w-2xl mx-auto">
        <p className="font-display font-black text-lg sm:text-xl text-emerald-950">
          {isAllDone
            ? 'Керемет! Сиқырлы бағың толық гүлдеп, жайнап кетті!'
            : activeStep.prompt}
        </p>
        {!isAllDone && (
          <p className="mt-1 text-xs sm:text-sm font-bold text-slate-500 flex items-center justify-center gap-1.5">
            <Hand className="w-4 h-4 text-orange-500" />
            Кезектегі 3D элементті бас немесе бақшаға сүйреп апар
          </p>
        )}
      </div>

      {/* 4 Glossy 3D Element Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-4 max-w-3xl mx-auto">
        {DISPLAY_ORDER.map((pieceId) => {
          const stepInfo = GARDEN_STEPS.find((s) => s.id === pieceId)!;
          const pieceIdx = GARDEN_STEPS.findIndex((s) => s.id === pieceId);
          const isUsed = pieceIdx < completedCount;
          const isWrong = wrongId === pieceId;
          const isDragged = draggingId === pieceId;

          return (
            <button
              key={pieceId}
              type="button"
              disabled={isUsed || isAllDone}
              onPointerDown={(e) => handleCardPointerDown(e, pieceId)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handlePickPiece(pieceId);
                }
              }}
              style={{ touchAction: 'none' }}
              className={`pixar-card-3d toy-gloss-3d p-4 rounded-[28px] border-4 border-white flex flex-col items-center justify-center gap-2.5 min-h-[148px] select-none transition-all ${
                isUsed
                  ? 'bg-gradient-to-b from-emerald-400 to-green-600 opacity-75 shadow-[0_5px_0_#15803D] cursor-default'
                  : isWrong
                  ? 'bg-gradient-to-b from-rose-400 to-red-600 ring-4 ring-rose-200 shadow-[0_7px_0_#9F1239] translate-x-1 cursor-pointer'
                  : `bg-gradient-to-br ${stepInfo.palette} hover:-translate-y-1 cursor-grab active:cursor-grabbing`
              } ${isDragged ? 'opacity-40 scale-95' : ''}`}
            >
              <div className="relative w-20 h-20 rounded-2xl bg-white/95 shadow-inner flex items-center justify-center pointer-events-none">
                <GardenPiece3DIcon id={pieceId} size={68} />
                {isUsed && (
                  <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-emerald-500 border-2 border-white text-white flex items-center justify-center shadow">
                    <Check className="w-4 h-4 stroke-[3]" />
                  </span>
                )}
              </div>
              <span
                className="font-display font-black text-sm sm:text-base text-white text-center leading-tight pointer-events-none"
                style={{ textShadow: '0 1.5px 0 rgba(15,23,42,0.4)' }}
              >
                {stepInfo.title}
              </span>
            </button>
          );
        })}
      </div>

      {/* Floating 3D Drag Ghost */}
      {draggingId && (
        <div
          className="fixed z-50 pointer-events-none -translate-x-1/2 -translate-y-1/2 rounded-3xl bg-white/95 border-4 border-amber-400 p-3 shadow-2xl scale-110"
          style={{ left: dragPos.x, top: dragPos.y }}
        >
          <GardenPiece3DIcon id={draggingId} size={74} />
        </div>
      )}
    </div>
  );
};
