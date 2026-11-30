import React, { useEffect, useId, useRef, useState } from 'react';
import { AgeGroup } from '../../types';
import { AnswerBurst3D } from './AnswerBurst3D';
import { Check, Minus, Plus, Scale, Sparkles } from 'lucide-react';

interface NumberCompareEngineProps {
  activityId: string;
  ageGroup: AgeGroup;
  calmMode?: boolean;
  onSuccess: (msg: string) => void;
  onRetry: (msg: string) => void;
  onTapSound: () => void;
  successMessage: string;
}

type ItemKind = 'apple' | 'star' | 'orange';

type CompareRound =
  | {
      id: string;
      mode: 'pick-compare';
      ask: 'more' | 'less';
      itemKind: ItemKind;
      prompt: string;
      baskets: { id: string; count: number }[];
      correctBasketId: string;
      successBanner: string;
      retryHint: string;
    }
  | {
      id: string;
      mode: 'balance-scale';
      leftCount: number;
      initialRightCount: number;
      maxRightCount: number;
      prompt: string;
      successBanner: string;
    }
  | {
      id: string;
      mode: 'match-number';
      targetNumber: number;
      itemKind: ItemKind;
      prompt: string;
      baskets: { id: string; count: number }[];
      correctBasketId: string;
      successBanner: string;
      retryHint: string;
    };

const ROUNDS_BY_AGE: Record<AgeGroup, CompareRound[]> = {
  '2': [
    {
      id: 'nc2_1',
      mode: 'pick-compare',
      ask: 'more',
      itemKind: 'apple',
      prompt: '1-айналым: Қай себетте қызыл алма КӨП?',
      baskets: [
        { id: 'b2_1', count: 1 },
        { id: 'b2_3', count: 3 },
      ],
      correctBasketId: 'b2_3',
      successBanner: 'Дәл таптың! Бұл себетте 3 алма — көп!',
      retryHint: 'Екі себетке қарашы: қайсысында алма көбірек?',
    },
    {
      id: 'nc2_2',
      mode: 'match-number',
      targetNumber: 2,
      itemKind: 'star',
      prompt: '2-айналым: «2» санына сәйкес екі жұлдызды себетті тап!',
      baskets: [
        { id: 'b2_s1', count: 1 },
        { id: 'b2_s2', count: 2 },
      ],
      correctBasketId: 'b2_s2',
      successBanner: 'Алақай! Бір, екі — дәл 2 жұлдыз!',
      retryHint: 'Жұлдыздарды саусақпен санап көрші: бір, екі!',
    },
  ],
  '3': [
    {
      id: 'nc3_1',
      mode: 'pick-compare',
      ask: 'more',
      itemKind: 'orange',
      prompt: '1-айналым: Қай себетте апельсин ЕҢ КӨП?',
      baskets: [
        { id: 'b3_2', count: 2 },
        { id: 'b3_4', count: 4 },
        { id: 'b3_1', count: 1 },
      ],
      correctBasketId: 'b3_4',
      successBanner: 'Тамаша! 4 апельсині бар себетте ең көп!',
      retryHint: 'Үш себетті салыстыр — ең көп апельсин қайсысында?',
    },
    {
      id: 'nc3_2',
      mode: 'balance-scale',
      leftCount: 3,
      initialRightCount: 1,
      maxRightCount: 5,
      prompt: '2-айналым: Таразыны теңестір! Оң жаққа жұлдыз қос!',
      successBanner: 'Керемет! Екі жағында да 3 жұлдыз — таразы теңелді!',
    },
    {
      id: 'nc3_3',
      mode: 'match-number',
      targetNumber: 3,
      itemKind: 'apple',
      prompt: '3-айналым: «3» санына сәйкес үш алмалы себетті тап!',
      baskets: [
        { id: 'b3_a2', count: 2 },
        { id: 'b3_a3', count: 3 },
        { id: 'b3_a4', count: 4 },
      ],
      correctBasketId: 'b3_a3',
      successBanner: 'Бәрекелді! Бір, екі, үш — дәл 3 алма!',
      retryHint: 'Алмаларды бір-бірден санап көрші: 1, 2, 3!',
    },
  ],
  '4': [
    {
      id: 'nc4_1',
      mode: 'pick-compare',
      ask: 'more',
      itemKind: 'apple',
      prompt: '1-айналым: Екі себетті салыстыр! Қай себетте алма КӨП?',
      baskets: [
        { id: 'b4_3', count: 3 },
        { id: 'b4_5', count: 5 },
      ],
      correctBasketId: 'b4_5',
      successBanner: 'Дәл таптың! 5 алма 3 алмадан көп!',
      retryHint: 'Екі себеттегі алмаларды санап салыстырып көрші!',
    },
    {
      id: 'nc4_2',
      mode: 'balance-scale',
      leftCount: 5,
      initialRightCount: 2,
      maxRightCount: 7,
      prompt: '2-айналым: Таразыны теңестір! Екі жағы тең болуы үшін жұлдыз қос!',
      successBanner: 'Ғажап логика! 5 пен 5 теңелді — таразы түзу тұр!',
    },
    {
      id: 'nc4_3',
      mode: 'match-number',
      targetNumber: 5,
      itemKind: 'star',
      prompt: '3-айналым: «5» санына дәл сәйкес бес жұлдызды себетті тап!',
      baskets: [
        { id: 'b4_m3', count: 3 },
        { id: 'b4_m4', count: 4 },
        { id: 'b4_m5', count: 5 },
        { id: 'b4_m6', count: 6 },
      ],
      correctBasketId: 'b4_m5',
      successBanner: 'Данышпансың! Бір, екі, үш, төрт, бес — дәл 5 жұлдыз!',
      retryHint: 'Жұлдыздарды асықпай саусақпен санап шықшы!',
    },
  ],
};

const Item3DSvg: React.FC<{ kind: ItemKind; size?: number }> = ({ kind, size = 34 }) => {
  const uid = useId().replace(/:/g, '');
  if (kind === 'apple') {
    return (
      <svg width={size} height={size} viewBox="0 0 60 60" fill="none">
        <defs>
          <radialGradient id={`ap3-${uid}`} cx="34%" cy="30%" r="72%">
            <stop offset="0%" stopColor="#FCA5A5" />
            <stop offset="45%" stopColor="#EF4444" />
            <stop offset="100%" stopColor="#991B1B" />
          </radialGradient>
        </defs>
        <path d="M30 14 C30 8 35 5 40 5" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
        <path d="M31 13 C39 7 48 9 46 16 C40 19 34 16 31 13 Z" fill="#22C55E" stroke="#15803D" strokeWidth="1.5" />
        <path
          d="M30 19 C20 14 8 22 10 36 C12 49 21 55 30 52 C39 55 48 49 50 36 C52 22 40 14 30 19 Z"
          fill={`url(#ap3-${uid})`}
          stroke="#FFFFFF"
          strokeWidth="2.5"
        />
        <ellipse cx="21" cy="28" rx="4" ry="8" transform="rotate(14 21 28)" fill="#FFFFFF" opacity="0.6" />
      </svg>
    );
  }
  if (kind === 'orange') {
    return (
      <svg width={size} height={size} viewBox="0 0 60 60" fill="none">
        <defs>
          <radialGradient id={`or3-${uid}`} cx="34%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="45%" stopColor="#FB923C" />
            <stop offset="100%" stopColor="#C2410C" />
          </radialGradient>
        </defs>
        <circle cx="30" cy="33" r="21" fill={`url(#or3-${uid})`} stroke="#FFFFFF" strokeWidth="2.5" />
        <path d="M30 12 C34 6 43 7 42 13 C38 16 33 15 30 12 Z" fill="#22C55E" stroke="#15803D" strokeWidth="1.5" />
        <ellipse cx="22" cy="24" rx="5.5" ry="3.2" transform="rotate(-28 22 24)" fill="#FFFFFF" opacity="0.65" />
      </svg>
    );
  }
  // star
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" fill="none">
      <defs>
        <radialGradient id={`st3-${uid}`} cx="38%" cy="32%" r="70%">
          <stop offset="0%" stopColor="#FEF9C3" />
          <stop offset="50%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#D97706" />
        </radialGradient>
      </defs>
      <polygon
        points="30,6 37,21 54,23 41,34 45,51 30,42 15,51 19,34 6,23 23,21"
        fill={`url(#st3-${uid})`}
        stroke="#FFFFFF"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <circle cx="24" cy="24" r="3" fill="#FFFFFF" opacity="0.7" />
    </svg>
  );
};

const Basket3DCard: React.FC<{
  count: number;
  kind: ItemKind;
  isWrong: boolean;
  isCorrect: boolean;
  showCountBadge: boolean;
  disabled: boolean;
  onClick: () => void;
}> = ({ count, kind, isWrong, isCorrect, showCountBadge, disabled, onClick }) => {
  const uid = useId().replace(/:/g, '');
  const itemSize = count >= 5 ? 38 : count >= 3 ? 44 : 52;

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`pixar-card-3d toy-gloss-3d relative p-4 sm:p-5 rounded-[30px] border-4 border-white flex flex-col items-center justify-between gap-2 min-h-[210px] transition-all cursor-pointer ${
        isCorrect
          ? 'bg-gradient-to-b from-emerald-400 to-green-600 ring-4 ring-emerald-200 shadow-[0_9px_0_#15803D] scale-[1.04]'
          : isWrong
          ? 'bg-gradient-to-b from-rose-400 to-red-600 ring-4 ring-rose-200 shadow-[0_8px_0_#9F1239] translate-x-1'
          : 'bg-gradient-to-b from-violet-500 via-purple-600 to-indigo-700 ring-2 ring-white/55 hover:ring-amber-300 shadow-[0_9px_0_#4C1D95]'
      }`}
    >
      <AnswerBurst3D active={isCorrect} />

      {/* 3D Tray + Countable 3D Items */}
      <div className="relative w-full flex-1 rounded-[24px] bg-gradient-to-b from-amber-50 via-white to-amber-100 border-2 border-amber-200 shadow-inner p-3 flex flex-col items-center justify-end overflow-hidden">
        {/* Items arranged neatly in 1 or 2 clean rows */}
        <div
          className="relative z-10 flex flex-wrap items-center justify-center gap-1.5 mb-2"
          style={{ maxWidth: count >= 4 ? '156px' : '148px' }}
        >
          {Array.from({ length: count }).map((_, idx) => (
            <div key={idx} className="drop-shadow-sm">
              <Item3DSvg kind={kind} size={itemSize} />
            </div>
          ))}
        </div>

        {/* 3D Wooden Basket Base */}
        <svg viewBox="0 0 180 44" className="w-full max-w-[175px] h-auto shrink-0">
          <defs>
            <linearGradient id={`bsk-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F59E0B" />
              <stop offset="55%" stopColor="#D97706" />
              <stop offset="100%" stopColor="#92400E" />
            </linearGradient>
          </defs>
          <path d="M18 14 H162 L146 39 C144 42, 36 42, 34 39 Z" fill={`url(#bsk-${uid})`} stroke="#78350F" strokeWidth="2.5" />
          <rect x="10" y="6" width="160" height="12" rx="6" fill="#FBBF24" stroke="#78350F" strokeWidth="2.5" />
          <line x1="46" y1="18" x2="52" y2="38" stroke="#92400E" strokeWidth="2.5" opacity="0.55" />
          <line x1="90" y1="18" x2="90" y2="38" stroke="#92400E" strokeWidth="2.5" opacity="0.55" />
          <line x1="134" y1="18" x2="128" y2="38" stroke="#92400E" strokeWidth="2.5" opacity="0.55" />
        </svg>
      </div>

      {/* Reveal number badge only after solving, OR calm visual prompt */}
      <div className="h-8 flex items-center justify-center">
        {showCountBadge ? (
          <span className="px-4 py-0.5 rounded-full bg-white text-emerald-700 font-display font-black text-lg shadow">
            {count}
          </span>
        ) : (
          <span className="text-xs font-display font-extrabold text-amber-100 tracking-wide">
            Таңдау
          </span>
        )}
      </div>
    </button>
  );
};

export const NumberCompareEngine: React.FC<NumberCompareEngineProps> = ({
  activityId,
  ageGroup,
  calmMode = false,
  onSuccess,
  onRetry,
  onTapSound,
  successMessage,
}) => {
  const uid = useId().replace(/:/g, '');
  const rounds = ROUNDS_BY_AGE[ageGroup] || ROUNDS_BY_AGE['3'];

  const [roundIdx, setRoundIdx] = useState(0);
  const [roundSolved, setRoundSolved] = useState(false);
  const [wrongId, setWrongId] = useState<string | null>(null);
  const [rightScaleCount, setRightScaleCount] = useState(0);
  const timerRef = useRef<number | null>(null);

  const currentRound = rounds[Math.min(roundIdx, rounds.length - 1)];

  useEffect(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setRoundIdx(0);
    setRoundSolved(false);
    setWrongId(null);
    const first = rounds[0];
    setRightScaleCount(first.mode === 'balance-scale' ? first.initialRightCount : 0);
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activityId, ageGroup]);

  useEffect(() => {
    if (currentRound.mode === 'balance-scale') {
      setRightScaleCount(currentRound.initialRightCount);
    }
  }, [roundIdx, currentRound]);

  const advanceOrWin = () => {
    setRoundSolved(true);
    const isLast = roundIdx >= rounds.length - 1;
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      if (isLast) {
        onSuccess(successMessage);
      } else {
        setRoundSolved(false);
        setWrongId(null);
        setRoundIdx((r) => r + 1);
      }
    }, 1250);
  };

  const handleBasketPick = (basketId: string) => {
    if (roundSolved || currentRound.mode === 'balance-scale') return;
    onTapSound();
    if (basketId === currentRound.correctBasketId) {
      setWrongId(null);
      advanceOrWin();
    } else {
      setWrongId(basketId);
      onRetry(currentRound.retryHint);
      window.setTimeout(() => setWrongId(null), 600);
    }
  };

  const handleCheckScale = () => {
    if (roundSolved || currentRound.mode !== 'balance-scale') return;
    onTapSound();
    if (rightScaleCount === currentRound.leftCount) {
      advanceOrWin();
    } else if (rightScaleCount < currentRound.leftCount) {
      onRetry(
        `Сол жақта ${currentRound.leftCount} жұлдыз бар, ал оң жақта әлі аз! Тағы жұлдыз қос!`
      );
    } else {
      onRetry('Оң жағы ауырлап кетті! Артық жұлдызды алып таста!');
    }
  };

  // Scale tilt calculation (-14deg when left heavier, 0deg when balanced, +14deg when right heavier)
  const renderBalanceScale = (round: Extract<CompareRound, { mode: 'balance-scale' }>) => {
    const diff = rightScaleCount - round.leftCount;
    const tiltDeg = Math.max(-14, Math.min(14, diff * 5.5));
    const isBalanced = diff === 0;

    return (
      <div className="space-y-5">
        <div
          className={`relative mx-auto w-full max-w-[620px] rounded-[30px] border-4 p-3 transition-all shadow-[0_10px_0_#5B21B6,0_20px_32px_rgba(76,29,149,0.3)] ${
            roundSolved
              ? 'bg-gradient-to-b from-emerald-300 to-green-500 border-white ring-4 ring-emerald-200'
              : 'bg-gradient-to-b from-indigo-900 via-violet-900 to-purple-950 border-white ring-2 ring-violet-300'
          }`}
        >
          <div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-20"
          >
            <AnswerBurst3D active={roundSolved} />
          </div>

          <svg viewBox="0 0 560 275" className="w-full h-auto select-none block">
            <defs>
              <linearGradient id={`beam-${uid}`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#FDE047" />
                <stop offset="50%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#FDE047" />
              </linearGradient>
              <linearGradient id={`pan-${uid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FEF08A" />
                <stop offset="100%" stopColor="#D97706" />
              </linearGradient>
            </defs>

            {/* Wooden Desk Surface */}
            <rect x="0" y="228" width="560" height="47" rx="12" fill="#4C1D95" opacity="0.65" />
            <ellipse cx="280" cy="236" rx="115" ry="12" fill="#0F172A" opacity="0.4" />

            {/* Pedestal Base & Pillar */}
            <rect x="206" y="216" width="148" height="22" rx="10" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="3" />
            <rect x="268" y="88" width="24" height="130" rx="10" fill="#FBBF24" stroke="#FFFFFF" strokeWidth="3" />

            {/* Rotating Balance Beam + Pans */}
            <g
              style={{
                transform: `rotate(${tiltDeg}deg)`,
                transformOrigin: '280px 92px',
                transition: calmMode ? 'none' : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              {/* Beam Bar */}
              <rect x="116" y="82" width="328" height="18" rx="9" fill={`url(#beam-${uid})`} stroke="#FFFFFF" strokeWidth="3" />

              {/* Left Pan Group (counter-rotated so pan stays upright!) */}
              <g
                transform="translate(132, 91)"
                style={{
                  transform: `translate(132px, 91px) rotate(${-tiltDeg}deg)`,
                  transformOrigin: '0px 0px',
                  transition: calmMode ? 'none' : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                <line x1="0" y1="0" x2="-44" y2="74" stroke="#E2E8F0" strokeWidth="3" />
                <line x1="0" y1="0" x2="44" y2="74" stroke="#E2E8F0" strokeWidth="3" />
                {/* Stars sitting in Left Pan */}
                <g transform="translate(-52, 18)">
                  {Array.from({ length: round.leftCount }).map((_, idx) => {
                    const col = idx % 3;
                    const row = Math.floor(idx / 3);
                    return (
                      <g key={idx} transform={`translate(${col * 32 + row * 14}, ${32 - row * 26})`}>
                        <Item3DSvg kind="star" size={32} />
                      </g>
                    );
                  })}
                </g>
                <path d="M-56 74 H56 C50 96, -50 96, -56 74 Z" fill={`url(#pan-${uid})`} stroke="#FFFFFF" strokeWidth="3" />
              </g>

              {/* Right Pan Group (counter-rotated so pan stays upright!) */}
              <g
                transform="translate(428, 91)"
                style={{
                  transform: `translate(428px, 91px) rotate(${-tiltDeg}deg)`,
                  transformOrigin: '0px 0px',
                  transition: calmMode ? 'none' : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                <line x1="0" y1="0" x2="-44" y2="74" stroke="#E2E8F0" strokeWidth="3" />
                <line x1="0" y1="0" x2="44" y2="74" stroke="#E2E8F0" strokeWidth="3" />
                {/* Stars sitting in Right Pan */}
                <g transform="translate(-52, 18)">
                  {Array.from({ length: rightScaleCount }).map((_, idx) => {
                    const col = idx % 3;
                    const row = Math.floor(idx / 3);
                    return (
                      <g key={idx} transform={`translate(${col * 32 + row * 14}, ${32 - row * 26})`}>
                        <Item3DSvg kind="star" size={32} />
                      </g>
                    );
                  })}
                </g>
                <path d="M-56 74 H56 C50 96, -50 96, -56 74 Z" fill={`url(#pan-${uid})`} stroke="#FFFFFF" strokeWidth="3" />
              </g>
            </g>

            {/* Center Pivot Jewel showing = / < / > visually */}
            <circle
              cx="280"
              cy="92"
              r="22"
              fill={isBalanced ? '#22C55E' : '#3B82F6'}
              stroke="#FFFFFF"
              strokeWidth="4"
            />
            <text x="280" y="100" textAnchor="middle" fill="#FFFFFF" fontSize="24" fontWeight="900">
              {isBalanced ? '=' : diff < 0 ? '>' : '<'}
            </text>

            {/* Clear Side Counters at Bottom */}
            <rect x="88" y="232" width="88" height="34" rx="12" fill="#FFFFFF" stroke="#FACC15" strokeWidth="3" />
            <text x="132" y="256" textAnchor="middle" fill="#4C1D95" fontSize="22" fontWeight="900">
              {round.leftCount}
            </text>

            <rect x="384" y="232" width="88" height="34" rx="12" fill="#FFFFFF" stroke={isBalanced ? '#22C55E' : '#38BDF8'} strokeWidth="3" />
            <text x="428" y="256" textAnchor="middle" fill={isBalanced ? '#15803D' : '#1E3A8A'} fontSize="22" fontWeight="900">
              {rightScaleCount}
            </text>
          </svg>

          {roundSolved && (
            <div className="mt-2 rounded-2xl bg-emerald-600 border-2 border-white px-4 py-2 text-center font-display font-black text-white text-sm sm:text-base flex items-center justify-center gap-2 shadow-md">
              <Sparkles className="w-5 h-5 text-yellow-200 shrink-0" />
              <span>{round.successBanner}</span>
            </div>
          )}
        </div>

        {/* Scale Adjustment Controls */}
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          <button
            type="button"
            disabled={roundSolved || rightScaleCount <= 0}
            onClick={() => {
              onTapSound();
              setRightScaleCount((c) => Math.max(0, c - 1));
            }}
            className="pixar-btn-arcade px-5 py-3.5 rounded-2xl bg-gradient-to-b from-rose-400 to-red-600 border-3 border-white text-white font-display font-black text-base shadow-[0_6px_0_#9F1239] flex items-center gap-2 cursor-pointer disabled:opacity-45"
          >
            <Minus className="w-5 h-5 stroke-[3]" />
            <span>Алып таста</span>
          </button>

          <button
            type="button"
            disabled={roundSolved || rightScaleCount >= round.maxRightCount}
            onClick={() => {
              onTapSound();
              setRightScaleCount((c) => Math.min(round.maxRightCount, c + 1));
            }}
            className="pixar-btn-arcade px-5 py-3.5 rounded-2xl bg-gradient-to-b from-amber-300 to-orange-500 border-3 border-white text-amber-950 font-display font-black text-base shadow-[0_6px_0_#B45309] flex items-center gap-2 cursor-pointer disabled:opacity-45"
          >
            <Plus className="w-5 h-5 stroke-[3]" />
            <span>Жұлдыз қос</span>
          </button>

          <button
            type="button"
            disabled={roundSolved}
            onClick={handleCheckScale}
            className={`pixar-btn-arcade px-6 py-3.5 rounded-2xl bg-gradient-to-b from-emerald-400 to-green-600 border-3 border-white text-white font-display font-black text-base shadow-[0_6px_0_#15803D] flex items-center gap-2 cursor-pointer disabled:opacity-50 ${
              isBalanced && !roundSolved ? 'ring-4 ring-emerald-200' : ''
            }`}
          >
            <Check className="w-5 h-5 stroke-[3]" />
            <span>Тексеру</span>
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* Round Progression Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 max-w-2xl mx-auto">
        <span className="font-display font-black text-base sm:text-lg text-violet-950 flex items-center gap-2 tabular-nums">
          <Scale className="w-5 h-5 text-violet-600" />
          <span>
            {roundIdx + 1}-айналым / {rounds.length}
          </span>
        </span>
        <div className="flex items-center gap-2">
          {rounds.map((r, idx) => {
            const done = idx < roundIdx || (idx === roundIdx && roundSolved);
            const active = idx === roundIdx && !roundSolved;
            return (
              <div
                key={r.id}
                className={`w-10 h-10 rounded-2xl border-2 font-display font-black text-base flex items-center justify-center transition-all ${
                  done
                    ? 'bg-emerald-500 border-white text-white shadow-[0_3px_0_#15803D]'
                    : active
                    ? 'bg-amber-400 border-white text-amber-950 scale-110 shadow-[0_3px_0_#B45309]'
                    : 'bg-white/85 border-violet-200 text-slate-500'
                }`}
              >
                {done ? <Check className="w-5 h-5 stroke-[3]" /> : idx + 1}
              </div>
            );
          })}
        </div>
      </div>

      {/* Clear Logical Prompt */}
      <div className="rounded-2xl bg-white/95 border-3 border-violet-200 px-5 py-3.5 text-center shadow-sm max-w-2xl mx-auto">
        <p className="font-display font-black text-lg sm:text-xl text-violet-950">
          {currentRound.prompt}
        </p>
      </div>

      {/* Target 3D Number Plaque for match-number round */}
      {currentRound.mode === 'match-number' && (
        <div className="flex flex-wrap items-center justify-center gap-4 rounded-[28px] bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 border-4 border-white px-6 py-4 shadow-lg max-w-xl mx-auto text-white">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-b from-amber-300 to-orange-500 border-3 border-white shadow-[0_5px_0_#B45309] flex items-center justify-center font-display font-black text-5xl text-amber-950">
            {currentRound.targetNumber}
          </div>
          <div className="flex flex-col items-center sm:items-start gap-2">
            <span className="font-display font-black text-lg sm:text-xl">
              Дәл осынша затты санап тап:
            </span>
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white/95 border-2 border-amber-200 shadow-inner">
              {Array.from({ length: currentRound.targetNumber }).map((_, idx) => (
                <span
                  key={idx}
                  className="w-4 h-4 rounded-full bg-gradient-to-b from-amber-400 to-orange-500 border border-amber-700 inline-block shadow-sm"
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Stage Content */}
      {currentRound.mode === 'balance-scale' ? (
        renderBalanceScale(currentRound)
      ) : (
        <div className="space-y-4">
          <div
            className={`grid gap-4 sm:gap-5 mx-auto ${
              currentRound.baskets.length === 2
                ? 'grid-cols-1 sm:grid-cols-2 max-w-2xl'
                : currentRound.baskets.length === 4
                ? 'grid-cols-2 sm:grid-cols-4 max-w-4xl'
                : 'grid-cols-1 sm:grid-cols-3 max-w-3xl'
            }`}
          >
            {currentRound.baskets.map((basket) => (
              <Basket3DCard
                key={basket.id}
                count={basket.count}
                kind={currentRound.itemKind}
                isWrong={wrongId === basket.id}
                isCorrect={roundSolved && basket.id === currentRound.correctBasketId}
                showCountBadge={roundSolved}
                disabled={roundSolved}
                onClick={() => handleBasketPick(basket.id)}
              />
            ))}
          </div>

          {roundSolved && (
            <div className="max-w-xl mx-auto rounded-2xl bg-emerald-500 border-3 border-white px-5 py-3 text-center font-display font-black text-white text-base sm:text-lg shadow-lg flex items-center justify-center gap-2">
              <Sparkles className="w-5 h-5 text-yellow-200 shrink-0" />
              <span>{currentRound.successBanner}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
