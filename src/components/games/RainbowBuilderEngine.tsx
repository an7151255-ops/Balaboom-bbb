import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { audioManager } from '../../utils/audioManager';
import { AnswerBurst3D } from './AnswerBurst3D';
import { Hand, Sparkles, CheckCircle2 } from 'lucide-react';

interface RainbowBandSpec {
  id: string;
  order: number; // 1 = outermost Red .. 7 = innermost Violet
  name: string;
  hex: string;
  darkHex: string;
  lightHex: string;
  radius: number;
}

const RAINBOW_BANDS: RainbowBandSpec[] = [
  { id: 'rb_1_red', order: 1, name: 'Қызыл', hex: '#EF4444', darkHex: '#B91C1C', lightHex: '#FCA5A5', radius: 222 },
  { id: 'rb_2_orange', order: 2, name: 'Қызғылт сары', hex: '#F97316', darkHex: '#C2410C', lightHex: '#FDBA74', radius: 196 },
  { id: 'rb_3_yellow', order: 3, name: 'Сары', hex: '#FACC15', darkHex: '#B45309', lightHex: '#FEF08A', radius: 170 },
  { id: 'rb_4_green', order: 4, name: 'Жасыл', hex: '#22C55E', darkHex: '#15803D', lightHex: '#86EFAC', radius: 144 },
  { id: 'rb_5_cyan', order: 5, name: 'Көгілдір', hex: '#38BDF8', darkHex: '#0284C7', lightHex: '#BAE6FD', radius: 118 },
  { id: 'rb_6_blue', order: 6, name: 'Көк', hex: '#2563EB', darkHex: '#1E3A8A', lightHex: '#93C5FD', radius: 92 },
  { id: 'rb_7_violet', order: 7, name: 'Күлгін', hex: '#9333EA', darkHex: '#5B21B6', lightHex: '#D8B4FE', radius: 66 },
];

// Scrambled bottom tray order so child genuinely identifies and orders the 7 colors
const TRAY_ORDER_IDS = [
  'rb_4_green',
  'rb_1_red',
  'rb_6_blue',
  'rb_3_yellow',
  'rb_7_violet',
  'rb_2_orange',
  'rb_5_cyan',
];

const SVG_W = 640;
const SVG_H = 310;
const ARCH_CX = 320;
const ARCH_CY = 272;
const BAND_STROKE = 24;

interface DragSnapshot {
  bandId: string;
  x: number;
  y: number;
  startX: number;
  startY: number;
  hasMoved: boolean;
}

interface RainbowBuilderEngineProps {
  activityId: string;
  calmMode: boolean;
  onSuccess: (msg: string) => void;
  onRetry: (msg: string) => void;
  onTapSound: () => void;
}

export const RainbowBuilderEngine: React.FC<RainbowBuilderEngineProps> = ({
  activityId,
  calmMode,
  onSuccess,
  onRetry,
  onTapSound,
}) => {
  const uid = useId().replace(/:/g, '');
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [lockedBandIds, setLockedBandIds] = useState<string[]>([]);
  const [selectedBandId, setSelectedBandId] = useState<string | null>(null);
  const [hintBandId, setHintBandId] = useState<string | null>(null);
  const [hoveredSlotId, setHoveredSlotId] = useState<string | null>(null);
  const [lastPlacedId, setLastPlacedId] = useState<string | null>(null);
  const [allComplete, setAllComplete] = useState(false);

  // Active pointer drag state (mouse + touchscreen LED compatible)
  const [dragState, setDragState] = useState<DragSnapshot | null>(null);
  const dragRef = useRef<DragSnapshot | null>(null);
  const lockedRef = useRef<string[]>([]);
  const completeRef = useRef(false);
  const finishTimerRef = useRef<number | null>(null);

  lockedRef.current = lockedBandIds;
  completeRef.current = allComplete;

  useEffect(() => {
    setLockedBandIds([]);
    setSelectedBandId(null);
    setHintBandId(null);
    setHoveredSlotId(null);
    setLastPlacedId(null);
    setAllComplete(false);
    setDragState(null);
    dragRef.current = null;
    if (finishTimerRef.current !== null) {
      window.clearTimeout(finishTimerRef.current);
      finishTimerRef.current = null;
    }
  }, [activityId]);

  useEffect(() => {
    return () => {
      if (finishTimerRef.current !== null) {
        window.clearTimeout(finishTimerRef.current);
      }
    };
  }, []);

  const trayBands = useMemo(
    () =>
      TRAY_ORDER_IDS.map((id) => RAINBOW_BANDS.find((b) => b.id === id)!).filter(
        (b) => !lockedBandIds.includes(b.id)
      ),
    [lockedBandIds]
  );

  // Polar/radial hit detection against the concentric rainbow arch SVG coordinates
  const detectTargetSlot = (clientX: number, clientY: number): RainbowBandSpec | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;

    const svgX = ((clientX - rect.left) / rect.width) * SVG_W;
    const svgY = ((clientY - rect.top) / rect.height) * SVG_H;

    // Must be within upper rainbow canvas area (with generous margin near baseline)
    if (svgX < 25 || svgX > SVG_W - 25 || svgY < 10 || svgY > ARCH_CY + 34) {
      return null;
    }

    const dx = svgX - ARCH_CX;
    const dy = ARCH_CY - Math.min(svgY, ARCH_CY);
    const dist = Math.hypot(dx, dy);

    let closest: RainbowBandSpec | null = null;
    let bestDiff = Infinity;

    for (const band of RAINBOW_BANDS) {
      const diff = Math.abs(dist - band.radius);
      if (diff <= 20 && diff < bestDiff) {
        bestDiff = diff;
        closest = band;
      }
    }
    return closest;
  };

  const callbacksRef = useRef({ calmMode, onSuccess, onRetry, onTapSound });
  callbacksRef.current = { calmMode, onSuccess, onRetry, onTapSound };

  const attemptPlaceBand = (draggedId: string, targetSlotId: string) => {
    if (completeRef.current) return;
    if (lockedRef.current.includes(draggedId)) return;

    const draggedBand = RAINBOW_BANDS.find((b) => b.id === draggedId);
    if (!draggedBand) return;

    const cb = callbacksRef.current;

    if (draggedId === targetSlotId) {
      audioManager.playRainbowNote(draggedBand.order, cb.calmMode);
      const next = [...lockedRef.current, draggedId];
      lockedRef.current = next;
      setLockedBandIds(next);
      setSelectedBandId(null);
      setHintBandId(null);
      setLastPlacedId(draggedId);
      window.setTimeout(() => setLastPlacedId((prev) => (prev === draggedId ? null : prev)), 700);

      if (next.length === RAINBOW_BANDS.length) {
        completeRef.current = true;
        setAllComplete(true);
        audioManager.playRainbowCompleteFanfare(cb.calmMode);
        finishTimerRef.current = window.setTimeout(() => {
          callbacksRef.current.onSuccess('Тамаша! Сен кемпірқосақты құрастырдың!');
        }, 1850);
      }
    } else {
      cb.onTapSound();
      // Gently highlight the right destination slot with soft color pulse — never punish!
      setHintBandId(draggedId);
      setSelectedBandId(draggedId);
      cb.onRetry(
        `${draggedBand.name} доғасын жарқыраған ${draggedBand.name.toLowerCase()} жолаққа апарып көрші!`
      );
      window.setTimeout(() => {
        setHintBandId((prev) => (prev === draggedId ? null : prev));
      }, 2400);
    }
  };

  const attemptPlaceRef = useRef(attemptPlaceBand);
  attemptPlaceRef.current = attemptPlaceBand;

  const isDraggingActive = dragState !== null;

  useEffect(() => {
    if (!isDraggingActive) return;

    const handlePointerMove = (e: PointerEvent) => {
      const current = dragRef.current;
      if (!current) return;
      const moved =
        current.hasMoved ||
        Math.hypot(e.clientX - current.startX, e.clientY - current.startY) > 7;
      const next: DragSnapshot = {
        ...current,
        x: e.clientX,
        y: e.clientY,
        hasMoved: moved,
      };
      dragRef.current = next;
      setDragState(next);

      if (moved) {
        const hit = detectTargetSlot(e.clientX, e.clientY);
        setHoveredSlotId(hit ? hit.id : null);
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      const current = dragRef.current;
      dragRef.current = null;
      setHoveredSlotId(null);
      setDragState(null);
      if (!current) return;

      if (current.hasMoved) {
        const hit = detectTargetSlot(e.clientX, e.clientY);
        if (hit) {
          attemptPlaceRef.current(current.bandId, hit.id);
        } else {
          // Dropped outside rainbow — gently return to tray
          setSelectedBandId(null);
        }
      } else {
        // Simple tap: play band musical note and toggle selection so child can tap target arch band too
        const tappedBand = RAINBOW_BANDS.find((b) => b.id === current.bandId);
        if (tappedBand) {
          audioManager.playRainbowNote(tappedBand.order, callbacksRef.current.calmMode);
        } else {
          callbacksRef.current.onTapSound();
        }
        setSelectedBandId((prev) => (prev === current.bandId ? null : current.bandId));
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [isDraggingActive]);

  const activeDraggingBand = dragState?.hasMoved
    ? RAINBOW_BANDS.find((b) => b.id === dragState.bandId) || null
    : null;

  const arcPath = (r: number) =>
    `M ${ARCH_CX - r} ${ARCH_CY} A ${r} ${r} 0 0 1 ${ARCH_CX + r} ${ARCH_CY}`;

  return (
    <div className="space-y-5 select-none">
      {/* Visual Color-Order Guide Strip (Zero numbers — purely visual color dots for 4-year-olds) */}
      <div className="flex flex-wrap items-center justify-center gap-2.5 rounded-3xl bg-gradient-to-r from-sky-500 via-cyan-500 to-indigo-500 border-3 border-white px-5 py-2.5 shadow-[0_6px_0_#0369A1]">
        {RAINBOW_BANDS.map((band) => {
          const isPlaced = lockedBandIds.includes(band.id);
          const isHinted = hintBandId === band.id;
          return (
            <div
              key={band.id}
              aria-label={band.name}
              title={band.name}
              className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full border-3 flex items-center justify-center transition-all duration-300 ${
                isPlaced
                  ? 'border-white scale-110 shadow-[0_4px_10px_rgba(15,23,42,0.28)]'
                  : isHinted
                  ? 'border-yellow-300 scale-115 ring-3 ring-yellow-200 animate-pulse'
                  : 'border-white/75 opacity-60 scale-95'
              }`}
              style={{ backgroundColor: band.hex }}
            >
              {isPlaced ? (
                <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-white drop-shadow-sm" />
              ) : (
                <span className="w-2.5 h-2.5 rounded-full bg-white/80" />
              )}
            </div>
          );
        })}
      </div>

      {/* Bright 3D Sky World Stage with Concentric 7-Band Rainbow Arch */}
      <div
        className={`relative rounded-[34px] border-4 border-white overflow-hidden transition-all duration-500 ${
          allComplete
            ? 'ring-6 ring-yellow-300 shadow-[0_12px_0_#D97706,0_24px_48px_rgba(245,158,11,0.45)]'
            : 'ring-3 ring-sky-300 shadow-[0_10px_0_#0284C7,0_20px_36px_rgba(8,47,73,0.26)]'
        }`}
        style={{
          background:
            'linear-gradient(180deg, #0EA5E9 0%, #38BDF8 38%, #BAE6FD 76%, #FEF08A 100%)',
        }}
      >
        <svg
          ref={svgRef}
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          className="w-full h-auto block touch-none"
        >
          <defs>
            <radialGradient id={`${uid}-sun`} cx="35%" cy="32%" r="70%">
              <stop offset="0%" stopColor="#FEF9C3" />
              <stop offset="55%" stopColor="#FDE047" />
              <stop offset="100%" stopColor="#F59E0B" />
            </radialGradient>
            <filter id={`${uid}-glow`} x="-25%" y="-25%" width="150%" height="150%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* 3D Smiling Golden Sun */}
          <g
            transform="translate(76 64)"
            className={allComplete ? 'scale-110 transition-transform duration-500' : ''}
          >
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
              <rect
                key={a}
                x="-4"
                y="-44"
                width="8"
                height="14"
                rx="4"
                fill="#FDE047"
                transform={`rotate(${a})`}
              />
            ))}
            <circle cx="0" cy="0" r="28" fill={`url(#${uid}-sun)`} stroke="#FFFFFF" strokeWidth="3.5" />
            <circle cx="-8" cy="-4" r="3" fill="#1E293B" />
            <circle cx="8" cy="-4" r="3" fill="#1E293B" />
            <path
              d={allComplete ? 'M-10 5 Q0 16 10 5' : 'M-7 6 Q0 12 7 6'}
              fill="none"
              stroke="#1E293B"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </g>

          {/* Twinkling Sky Stars (Extra sparkle when rainbow completes!) */}
          {[
            { x: 560, y: 50, s: 1 },
            { x: 160, y: 40, s: 0.8 },
            { x: 495, y: 92, s: 0.75 },
            { x: 585, y: 120, s: 0.9 },
          ].map((st, idx) => (
            <polygon
              key={idx}
              transform={`translate(${st.x} ${st.y}) scale(${allComplete ? st.s * 1.25 : st.s})`}
              points="0,-12 3.5,-3.5 12,0 3.5,3.5 0,12 -3.5,3.5 -12,0 -3.5,-3.5"
              fill={allComplete ? '#FEF08A' : '#FFFFFF'}
              opacity={allComplete ? 1 : 0.7}
            />
          ))}

          {/* 7 Concentric Rainbow Bands */}
          {RAINBOW_BANDS.map((band) => {
            const isPlaced = lockedBandIds.includes(band.id);
            const isHovered = hoveredSlotId === band.id;
            const isHinted = hintBandId === band.id;

            return (
              <g
                key={band.id}
                onClick={() => {
                  if (selectedBandId && !isPlaced) {
                    attemptPlaceBand(selectedBandId, band.id);
                  }
                }}
                className={!isPlaced ? 'cursor-pointer' : ''}
              >
                {/* Soft White Backing Track for Clear Sky Contrast when Empty */}
                {!isPlaced && (
                  <path
                    d={arcPath(band.radius)}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeOpacity={isHinted || isHovered ? 0.9 : 0.62}
                    strokeWidth={BAND_STROKE}
                    strokeLinecap="round"
                  />
                )}

                {/* Color-Tinted Guide Track or Locked 3D Colored Band */}
                <path
                  d={arcPath(band.radius)}
                  fill="none"
                  stroke={band.hex}
                  strokeOpacity={isPlaced ? 1 : isHinted ? 0.62 : isHovered ? 0.52 : 0.26}
                  strokeWidth={BAND_STROKE}
                  strokeLinecap="round"
                  filter={allComplete || lastPlacedId === band.id ? `url(#${uid}-glow)` : undefined}
                />

                {/* Colored Dashed Outline when Empty */}
                {!isPlaced && (
                  <path
                    d={arcPath(band.radius)}
                    fill="none"
                    stroke={band.hex}
                    strokeOpacity={isHovered || isHinted ? 1 : 0.72}
                    strokeWidth={isHovered || isHinted ? 3.5 : 2.5}
                    strokeDasharray="9 7"
                    strokeLinecap="round"
                  />
                )}

                {/* Glossy 3D Highlight Rim on Locked Band */}
                {isPlaced && (
                  <path
                    d={arcPath(band.radius + 4)}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeOpacity="0.45"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                )}

                {/* Pure Visual Color-Match Gem Dot at Top Center of Empty Band (No Numbers!) */}
                {!isPlaced && (
                  <g transform={`translate(${ARCH_CX} ${ARCH_CY - band.radius})`}>
                    <circle
                      r={isHinted || isHovered ? 10 : 7.5}
                      fill={band.hex}
                      stroke="#FFFFFF"
                      strokeWidth="2.5"
                    />
                    <circle cx="-2" cy="-2" r="2" fill="#FFFFFF" opacity="0.7" />
                  </g>
                )}
              </g>
            );
          })}

          {/* Fluffy 3D Clouds Anchoring Left & Right Feet of Rainbow */}
          <g className={allComplete ? 'animate-gentle-float' : ''}>
            {/* Left Cloud */}
            <circle cx="88" cy="274" r="34" fill="#FFFFFF" />
            <circle cx="130" cy="260" r="42" fill="#FFFFFF" />
            <circle cx="174" cy="274" r="34" fill="#FFFFFF" />
            <circle cx="212" cy="282" r="26" fill="#F0F9FF" />
            <rect x="74" y="272" width="152" height="38" rx="18" fill="#FFFFFF" />

            {/* Right Cloud */}
            <circle cx="428" cy="282" r="26" fill="#F0F9FF" />
            <circle cx="466" cy="274" r="34" fill="#FFFFFF" />
            <circle cx="510" cy="260" r="42" fill="#FFFFFF" />
            <circle cx="552" cy="274" r="34" fill="#FFFFFF" />
            <rect x="414" y="272" width="152" height="38" rx="18" fill="#FFFFFF" />
          </g>
        </svg>

        <AnswerBurst3D active={Boolean(lastPlacedId) || allComplete} />

        {/* Completion Praise Banner */}
        {allComplete && (
          <div className="absolute inset-x-0 top-4 flex justify-center px-4 pointer-events-none z-20">
            <div className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-gradient-to-r from-emerald-500 via-green-500 to-teal-500 border-4 border-white text-white font-display font-black text-lg sm:text-2xl shadow-2xl">
              <CheckCircle2 className="w-7 h-7 shrink-0" />
              <span>Жарайсың! Кемпірқосақты құрастырдың!</span>
              <Sparkles className="w-6 h-6 text-yellow-200 shrink-0" />
            </div>
          </div>
        )}
      </div>

      {/* Bottom Tray: 7 Large Draggable Colored 3D Rainbow Arc Pieces */}
      {!allComplete && (
        <div className="space-y-3">
          <p className="font-display font-black text-base sm:text-lg text-slate-900 flex items-center justify-center gap-2 text-center">
            <Hand className="w-5 h-5 text-orange-600 shrink-0" />
            <span>Түсті доғаны саусағыңмен (немесе тінтуірмен) өз түсіндегі орынға сүйреп апар!</span>
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            {trayBands.map((band) => {
              const isDraggingThis = dragState?.hasMoved && dragState.bandId === band.id;
              const isSelected = selectedBandId === band.id;

              return (
                <button
                  key={band.id}
                  type="button"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    const snapshot: DragSnapshot = {
                      bandId: band.id,
                      x: e.clientX,
                      y: e.clientY,
                      startX: e.clientX,
                      startY: e.clientY,
                      hasMoved: false,
                    };
                    dragRef.current = snapshot;
                    setDragState(snapshot);
                  }}
                  style={{
                    touchAction: 'none',
                    background: `linear-gradient(155deg, ${band.hex} 0%, ${band.darkHex} 100%)`,
                  }}
                  className={`pixar-card-3d toy-gloss-3d px-4 py-3 rounded-[26px] border-4 border-white flex flex-col items-center gap-1.5 min-w-[116px] sm:min-w-[132px] cursor-grab active:cursor-grabbing transition-all ${
                    isDraggingThis
                      ? 'opacity-35 scale-95'
                      : isSelected
                      ? 'ring-4 ring-yellow-300 scale-[1.08] shadow-[0_10px_0_rgba(15,23,42,0.34)]'
                      : 'shadow-[0_8px_0_rgba(15,23,42,0.3)] hover:ring-3 hover:ring-yellow-300'
                  }`}
                >
                  {/* Curved 3D Arc Preview inside white badge */}
                  <div className="w-20 h-11 rounded-2xl bg-white/95 shadow-inner flex items-center justify-center pointer-events-none">
                    <svg width="66" height="36" viewBox="0 0 66 36">
                      <path
                        d="M9 30 A24 22 0 0 1 57 30"
                        fill="none"
                        stroke={band.hex}
                        strokeWidth="11"
                        strokeLinecap="round"
                      />
                      <path
                        d="M12 29 A21 19 0 0 1 54 29"
                        fill="none"
                        stroke="#FFFFFF"
                        strokeOpacity="0.45"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                  <span
                    className="font-display font-black text-sm sm:text-base text-white pointer-events-none"
                    style={{ textShadow: '0 2px 0 rgba(15,23,42,0.4)' }}
                  >
                    {band.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Floating 3D Arc Ghost Under Finger/Mouse While Dragging */}
      {activeDraggingBand && dragState && (
        <div
          aria-hidden="true"
          className="fixed z-50 pointer-events-none -translate-x-1/2 -translate-y-1/2"
          style={{ left: dragState.x, top: dragState.y }}
        >
          <div
            className="px-5 py-3 rounded-[28px] border-4 border-white shadow-2xl flex flex-col items-center gap-1 scale-110"
            style={{
              background: `linear-gradient(155deg, ${activeDraggingBand.hex} 0%, ${activeDraggingBand.darkHex} 100%)`,
            }}
          >
            <svg width="84" height="44" viewBox="0 0 84 44">
              <path
                d="M10 38 A32 28 0 0 1 74 38"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="15"
                strokeLinecap="round"
              />
              <path
                d="M10 38 A32 28 0 0 1 74 38"
                fill="none"
                stroke={activeDraggingBand.hex}
                strokeWidth="11"
                strokeLinecap="round"
              />
            </svg>
            <span className="font-display font-black text-sm text-white">
              {activeDraggingBand.name}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
