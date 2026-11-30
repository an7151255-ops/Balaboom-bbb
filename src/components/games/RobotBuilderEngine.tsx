import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { AgeGroup } from '../../types';
import { audioManager } from '../../utils/audioManager';
import { AnswerBurst3D } from './AnswerBurst3D';
import { CheckCircle2, Hand, Sparkles } from 'lucide-react';

type RobotPartKey = 'antenna' | 'head' | 'body' | 'body_arms' | 'body_full' | 'arms' | 'wheels';

interface RobotPartSpec {
  key: RobotPartKey;
  label: string;
  hintText: string;
  accentHex: string;
  darkHex: string;
}

const AGE_PARTS: Record<AgeGroup, RobotPartSpec[]> = {
  '2': [
    {
      key: 'body_full',
      label: 'Денесі мен дөңгелегі',
      hintText: 'Денесі мен дөңгелегі роботтың төменгі жағына орналасады!',
      accentHex: '#0EA5E9',
      darkHex: '#0369A1',
    },
    {
      key: 'head',
      label: 'Робот басы',
      hintText: 'Роботтың басы жоғарғы жағына орналасады!',
      accentHex: '#14B8A6',
      darkHex: '#0F766E',
    },
  ],
  '3': [
    {
      key: 'wheels',
      label: 'Дөңгелектері',
      hintText: 'Дөңгелектер ең астыңғы жағына орналасады!',
      accentHex: '#F59E0B',
      darkHex: '#B45309',
    },
    {
      key: 'head',
      label: 'Робот басы',
      hintText: 'Роботтың басы ең жоғарғы жағына орналасады!',
      accentHex: '#14B8A6',
      darkHex: '#0F766E',
    },
    {
      key: 'body_arms',
      label: 'Денесі мен қолдары',
      hintText: 'Денесі роботтың дәл ортасына орналасады!',
      accentHex: '#0EA5E9',
      darkHex: '#0369A1',
    },
  ],
  '4': [
    {
      key: 'wheels',
      label: 'Дөңгелектері',
      hintText: 'Дөңгелектер ең астыңғы жағына орналасады!',
      accentHex: '#F59E0B',
      darkHex: '#B45309',
    },
    {
      key: 'head',
      label: 'Басы',
      hintText: 'Роботтың басы антеннаның астына орналасады!',
      accentHex: '#14B8A6',
      darkHex: '#0F766E',
    },
    {
      key: 'antenna',
      label: 'Антенна',
      hintText: 'Антенна роботтың ең төбесіне орналасады!',
      accentHex: '#EC4899',
      darkHex: '#9D174D',
    },
    {
      key: 'body',
      label: 'Денесі',
      hintText: 'Денесі роботтың ортасына орналасады!',
      accentHex: '#0EA5E9',
      darkHex: '#0369A1',
    },
    {
      key: 'arms',
      label: 'Қолдары',
      hintText: 'Қолдары робот денесінің екі жанына орналасады!',
      accentHex: '#8B5CF6',
      darkHex: '#5B21B6',
    },
  ],
};

const SVG_W = 560;
const SVG_H = 340;
const CX = 280;

interface DragSnapshot {
  key: RobotPartKey;
  x: number;
  y: number;
  startX: number;
  startY: number;
  hasMoved: boolean;
}

interface RobotBuilderEngineProps {
  activityId: string;
  ageGroup: AgeGroup;
  calmMode: boolean;
  onSuccess: (msg: string) => void;
  onRetry: (msg: string) => void;
  onTapSound: () => void;
  successMessage: string;
}

export const RobotBuilderEngine: React.FC<RobotBuilderEngineProps> = ({
  activityId,
  ageGroup,
  calmMode,
  onSuccess,
  onRetry,
  onTapSound,
  successMessage,
}) => {
  const uid = useId().replace(/:/g, '');
  const svgRef = useRef<SVGSVGElement | null>(null);

  const parts = AGE_PARTS[ageGroup] || AGE_PARTS['3'];

  const [placedKeys, setPlacedKeys] = useState<RobotPartKey[]>([]);
  const [selectedKey, setSelectedKey] = useState<RobotPartKey | null>(null);
  const [hoveredZone, setHoveredZone] = useState<RobotPartKey | null>(null);
  const [hintZone, setHintZone] = useState<RobotPartKey | null>(null);
  const [lastPlacedKey, setLastPlacedKey] = useState<RobotPartKey | null>(null);
  const [robotAlive, setRobotAlive] = useState(false);

  const [dragState, setDragState] = useState<DragSnapshot | null>(null);
  const dragRef = useRef<DragSnapshot | null>(null);
  const placedRef = useRef<RobotPartKey[]>([]);
  const aliveRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  placedRef.current = placedKeys;
  aliveRef.current = robotAlive;

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    clearTimers();
    setPlacedKeys([]);
    setSelectedKey(null);
    setHoveredZone(null);
    setHintZone(null);
    setLastPlacedKey(null);
    setRobotAlive(false);
    setDragState(null);
    dragRef.current = null;
    return () => clearTimers();
  }, [activityId]);

  const remainingParts = useMemo(
    () => parts.filter((p) => !placedKeys.includes(p.key)),
    [parts, placedKeys]
  );

  // Anatomical zone hit detection across the centered robot blueprint
  const detectRobotZone = (clientX: number, clientY: number): RobotPartKey | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;

    const svgX = ((clientX - rect.left) / rect.width) * SVG_W;
    const svgY = ((clientY - rect.top) / rect.height) * SVG_H;

    if (svgX < 90 || svgX > SVG_W - 90 || svgY < 8 || svgY > SVG_H - 8) {
      return null;
    }

    if (ageGroup === '2') {
      if (svgY <= 165) return 'head';
      return 'body_full';
    }

    if (ageGroup === '3') {
      if (svgY <= 158) return 'head';
      if (svgY <= 252) return 'body_arms';
      return 'wheels';
    }

    // Age 4: 5 anatomical zones (antenna, head, arms on sides, body center, wheels bottom)
    if (svgY <= 78) return 'antenna';
    if (svgY <= 162) return 'head';
    if (svgY <= 252) {
      if (svgX < 214 || svgX > 346) return 'arms';
      return 'body';
    }
    return 'wheels';
  };

  const callbacksRef = useRef({ calmMode, onSuccess, onRetry, onTapSound, successMessage, parts });
  callbacksRef.current = { calmMode, onSuccess, onRetry, onTapSound, successMessage, parts };

  const attemptPlacePart = (draggedKey: RobotPartKey, targetZone: RobotPartKey) => {
    if (aliveRef.current) return;
    if (placedRef.current.includes(draggedKey)) return;

    const cb = callbacksRef.current;
    const spec = cb.parts.find((p) => p.key === draggedKey);
    if (!spec) return;

    if (draggedKey === targetZone) {
      audioManager.playChime('success', cb.calmMode);
      const next = [...placedRef.current, draggedKey];
      placedRef.current = next;
      setPlacedKeys(next);
      setSelectedKey(null);
      setHintZone(null);
      setLastPlacedKey(draggedKey);
      const burstTimer = window.setTimeout(
        () => setLastPlacedKey((prev) => (prev === draggedKey ? null : prev)),
        700
      );
      timersRef.current.push(burstTimer);

      if (next.length >= cb.parts.length) {
        aliveRef.current = true;
        setRobotAlive(true);
        const winTimer = window.setTimeout(() => {
          callbacksRef.current.onSuccess(callbacksRef.current.successMessage);
        }, 1800);
        timersRef.current.push(winTimer);
      }
    } else {
      cb.onTapSound();
      setHintZone(draggedKey);
      setSelectedKey(draggedKey);
      cb.onRetry(spec.hintText);
      const hintTimer = window.setTimeout(() => {
        setHintZone((prev) => (prev === draggedKey ? null : prev));
      }, 2400);
      timersRef.current.push(hintTimer);
    }
  };

  const attemptPlaceRef = useRef(attemptPlacePart);
  attemptPlaceRef.current = attemptPlacePart;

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
        const zone = detectRobotZone(e.clientX, e.clientY);
        setHoveredZone(zone);
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      const current = dragRef.current;
      dragRef.current = null;
      setHoveredZone(null);
      setDragState(null);
      if (!current) return;

      if (current.hasMoved) {
        const zone = detectRobotZone(e.clientX, e.clientY);
        if (zone) {
          attemptPlaceRef.current(current.key, zone);
        } else {
          setSelectedKey(null);
        }
      } else {
        callbacksRef.current.onTapSound();
        setSelectedKey((prev) => (prev === current.key ? null : current.key));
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

  const activeDraggingPart = dragState?.hasMoved
    ? parts.find((p) => p.key === dragState.key) || null
    : null;

  const isPlaced = (k: RobotPartKey) => placedKeys.includes(k);

  // Helper to decide ghost/solid appearance of an anatomical part
  const zoneVisualState = (zoneKey: RobotPartKey) => {
    const placed = isPlaced(zoneKey);
    const hovered = hoveredZone === zoneKey;
    const hinted = hintZone === zoneKey;
    return { placed, hovered, hinted };
  };

  // Render an individual chunky 3D robot part inside the bottom tray / floating drag ghost
  const renderTrayPartGraphic = (key: RobotPartKey, large = false) => {
    const size = large ? 96 : 86;
    if (key === 'antenna') {
      return (
        <svg width={size} height={size} viewBox="0 0 96 96" className="pointer-events-none">
          <rect x="30" y="64" width="36" height="14" rx="7" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="3" />
          <rect x="44" y="34" width="8" height="32" rx="4" fill="#E2E8F0" stroke="#475569" strokeWidth="2.5" />
          <circle cx="48" cy="24" r="15" fill="#FACC15" stroke="#FFFFFF" strokeWidth="3.5" />
          <circle cx="43" cy="19" r="4.5" fill="#FFFFFF" opacity="0.7" />
          <path d="M24 22 Q16 12 24 4M72 22 Q80 12 72 4" fill="none" stroke="#F472B6" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    }

    if (key === 'head') {
      return (
        <svg width={size} height={size} viewBox="0 0 110 96" className="pointer-events-none">
          {ageGroup !== '4' && (
            <>
              <rect x="52" y="6" width="6" height="16" rx="3" fill="#CBD5E1" />
              <circle cx="55" cy="7" r="7" fill="#FACC15" stroke="#FFFFFF" strokeWidth="2.5" />
            </>
          )}
          <rect x="6" y="36" width="12" height="28" rx="6" fill="#0EA5E9" stroke="#FFFFFF" strokeWidth="2.5" />
          <rect x="92" y="36" width="12" height="28" rx="6" fill="#0EA5E9" stroke="#FFFFFF" strokeWidth="2.5" />
          <rect x="16" y="20" width="78" height="62" rx="22" fill="#14B8A6" stroke="#FFFFFF" strokeWidth="4" />
          <rect x="26" y="30" width="58" height="34" rx="13" fill="#0F172A" stroke="#67E8F9" strokeWidth="2" />
          <circle cx="42" cy="47" r="7.5" fill="#38BDF8" />
          <circle cx="68" cy="47" r="7.5" fill="#38BDF8" />
          <circle cx="44" cy="44.5" r="2.6" fill="#FFFFFF" />
          <circle cx="70" cy="44.5" r="2.6" fill="#FFFFFF" />
          <path d="M44 70 Q55 77 66 70" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    }

    if (key === 'arms') {
      return (
        <svg width={size} height={size} viewBox="0 0 110 96" className="pointer-events-none">
          {/* Left arm */}
          <rect x="10" y="20" width="22" height="44" rx="11" fill="#8B5CF6" stroke="#FFFFFF" strokeWidth="3.5" />
          <path d="M12 66 C12 80 30 80 30 66" fill="none" stroke="#FACC15" strokeWidth="6" strokeLinecap="round" />
          {/* Connector dash */}
          <line x1="38" y1="42" x2="72" y2="42" stroke="#CBD5E1" strokeWidth="4" strokeDasharray="5 4" />
          {/* Right arm */}
          <rect x="78" y="20" width="22" height="44" rx="11" fill="#8B5CF6" stroke="#FFFFFF" strokeWidth="3.5" />
          <path d="M80 66 C80 80 98 80 98 66" fill="none" stroke="#FACC15" strokeWidth="6" strokeLinecap="round" />
        </svg>
      );
    }

    if (key === 'wheels') {
      return (
        <svg width={size} height={size} viewBox="0 0 110 96" className="pointer-events-none">
          <rect x="26" y="26" width="58" height="18" rx="8" fill="#64748B" stroke="#FFFFFF" strokeWidth="3" />
          <circle cx="32" cy="56" r="22" fill="#1E293B" stroke="#FFFFFF" strokeWidth="4" />
          <circle cx="32" cy="56" r="10" fill="#F59E0B" stroke="#FEF08A" strokeWidth="2.5" />
          <circle cx="78" cy="56" r="22" fill="#1E293B" stroke="#FFFFFF" strokeWidth="4" />
          <circle cx="78" cy="56" r="10" fill="#F59E0B" stroke="#FEF08A" strokeWidth="2.5" />
        </svg>
      );
    }

    if (key === 'body_full') {
      return (
        <svg width={size} height={size} viewBox="0 0 110 100" className="pointer-events-none">
          <rect x="8" y="22" width="16" height="36" rx="8" fill="#14B8A6" stroke="#FFFFFF" strokeWidth="2.5" />
          <rect x="86" y="22" width="16" height="36" rx="8" fill="#14B8A6" stroke="#FFFFFF" strokeWidth="2.5" />
          <rect x="22" y="10" width="66" height="54" rx="16" fill="#0EA5E9" stroke="#FFFFFF" strokeWidth="4" />
          <circle cx="55" cy="36" r="14" fill="#FACC15" stroke="#FFFFFF" strokeWidth="3" />
          <circle cx="36" cy="78" r="14" fill="#1E293B" stroke="#FFFFFF" strokeWidth="3.5" />
          <circle cx="36" cy="78" r="5.5" fill="#38BDF8" />
          <circle cx="74" cy="78" r="14" fill="#1E293B" stroke="#FFFFFF" strokeWidth="3.5" />
          <circle cx="74" cy="78" r="5.5" fill="#38BDF8" />
        </svg>
      );
    }

    // 'body' or 'body_arms'
    return (
      <svg width={size} height={size} viewBox="0 0 110 96" className="pointer-events-none">
        {key === 'body_arms' && (
          <>
            <rect x="6" y="24" width="18" height="40" rx="9" fill="#14B8A6" stroke="#FFFFFF" strokeWidth="3" />
            <rect x="86" y="24" width="18" height="40" rx="9" fill="#14B8A6" stroke="#FFFFFF" strokeWidth="3" />
          </>
        )}
        <rect x="22" y="14" width="66" height="64" rx="18" fill="#0EA5E9" stroke="#FFFFFF" strokeWidth="4" />
        <rect x="33" y="25" width="44" height="34" rx="10" fill="#1E3A8A" stroke="#67E8F9" strokeWidth="2" />
        <circle cx="55" cy="42" r="11" fill="#FACC15" stroke="#FFFFFF" strokeWidth="2.5" />
        <circle cx="40" cy="68" r="4" fill="#4ADE80" />
        <circle cx="55" cy="68" r="4" fill="#FACC15" />
        <circle cx="70" cy="68" r="4" fill="#F472B6" />
      </svg>
    );
  };

  return (
    <div className="space-y-5 select-none">
      {/* Visual Part Progress Dots (No numbers needed!) */}
      <div className="flex flex-wrap items-center justify-center gap-2.5 rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 border-3 border-white px-5 py-2.5 shadow-[0_6px_0_#1E3A8A] max-w-xl mx-auto">
        {parts.map((p) => {
          const done = isPlaced(p.key);
          const hinted = hintZone === p.key;
          return (
            <div
              key={p.key}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full border-2 transition-all ${
                done
                  ? 'bg-emerald-500 border-white scale-105 shadow-md'
                  : hinted
                  ? 'bg-amber-400 border-white scale-105 animate-pulse'
                  : 'bg-black/25 border-white/50 opacity-85'
              }`}
            >
              {done && <CheckCircle2 className="w-4 h-4 text-white shrink-0" />}
              <span className="font-display font-black text-xs sm:text-sm text-white">
                {p.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Main Workshop Blueprint Stage: Real Anatomical Pixar 3D Robot Assembly */}
      <div
        className={`relative rounded-[34px] border-4 overflow-hidden transition-all duration-500 ${
          robotAlive
            ? 'border-yellow-300 ring-6 ring-emerald-300 shadow-[0_12px_0_#15803D,0_24px_48px_rgba(16,185,129,0.45)]'
            : 'border-cyan-300 ring-3 ring-blue-400/70 shadow-[0_12px_0_#1E3A8A,0_22px_42px_rgba(15,23,42,0.42)]'
        }`}
        style={{
          background:
            'radial-gradient(circle at 50% 35%, #1E3A8A 0%, #0F172A 68%, #020617 100%)',
        }}
      >
        <svg
          ref={svgRef}
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          className="w-full h-auto block touch-none"
        >
          <defs>
            <pattern id={`${uid}-grid`} width="28" height="28" patternUnits="userSpaceOnUse">
              <path d="M 28 0 L 0 0 0 28" fill="none" stroke="#38BDF8" strokeOpacity="0.12" strokeWidth="1" />
            </pattern>
            <linearGradient id={`${uid}-teal`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2DD4BF" />
              <stop offset="100%" stopColor="#0F766E" />
            </linearGradient>
            <linearGradient id={`${uid}-blue`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#0369A1" />
            </linearGradient>
            <linearGradient id={`${uid}-violet`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#A78BFA" />
              <stop offset="100%" stopColor="#5B21B6" />
            </linearGradient>
            <filter id={`${uid}-glow`} x="-25%" y="-25%" width="150%" height="150%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Blueprint Grid + Workshop Platform */}
          <rect width={SVG_W} height={SVG_H} fill={`url(#${uid}-grid)`} />
          <ellipse cx={CX} cy="316" rx="165" ry="18" fill="#0EA5E9" fillOpacity="0.22" stroke="#38BDF8" strokeOpacity="0.45" strokeWidth="2.5" />

          {/* Subtle Decorative Workshop Gears in Corners */}
          <g transform="translate(70 68)" opacity="0.28" className={robotAlive ? 'animate-spin' : ''}>
            <circle cx="0" cy="0" r="24" fill="none" stroke="#38BDF8" strokeWidth="8" strokeDasharray="10 7" />
            <circle cx="0" cy="0" r="10" fill="#38BDF8" />
          </g>
          <g transform="translate(490 78)" opacity="0.28" className={robotAlive ? 'animate-spin' : ''}>
            <circle cx="0" cy="0" r="22" fill="none" stroke="#FBBF24" strokeWidth="8" strokeDasharray="10 7" />
            <circle cx="0" cy="0" r="9" fill="#FBBF24" />
          </g>

          {/* Whole Robot Group — Gently Bounces When Assembled & Alive! */}
          <g className={robotAlive ? 'animate-gentle-float' : ''}>
            {/* -------------------------------------------------- */}
            {/* ZONE 1: ANTENNA (Age 4 separate part; built into Head for Ages 2-3) */}
            {/* -------------------------------------------------- */}
            {ageGroup === '4' && (() => {
              const { placed, hovered, hinted } = zoneVisualState('antenna');
              const strokeCol = hovered || hinted ? '#FDE047' : '#67E8F9';
              return (
                <g
                  onClick={() => selectedKey && attemptPlacePart(selectedKey, 'antenna')}
                  className={!placed ? 'cursor-pointer' : ''}
                  filter={robotAlive || lastPlacedKey === 'antenna' ? `url(#${uid}-glow)` : undefined}
                >
                  {placed ? (
                    <g>
                      <rect x="260" y="62" width="40" height="14" rx="7" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="3" />
                      <rect x="276" y="34" width="8" height="30" rx="4" fill="#E2E8F0" stroke="#475569" strokeWidth="2" />
                      <circle cx="280" cy="26" r="14" fill={robotAlive ? '#FDE047' : '#EC4899'} stroke="#FFFFFF" strokeWidth="3.5" />
                      <circle cx="275" cy="21" r="4" fill="#FFFFFF" opacity="0.7" />
                      {robotAlive && (
                        <>
                          <path d="M254 24 Q244 14 254 4M306 24 Q316 14 306 4" fill="none" stroke="#FDE047" strokeWidth="4" strokeLinecap="round" />
                          <path d="M242 28 Q228 14 242 0M318 28 Q332 14 318 0" fill="none" stroke="#67E8F9" strokeWidth="3" strokeLinecap="round" />
                        </>
                      )}
                    </g>
                  ) : (
                    <g opacity={hovered || hinted ? 0.95 : 0.45}>
                      <rect
                        x="258"
                        y="60"
                        width="44"
                        height="16"
                        rx="8"
                        fill={hovered || hinted ? '#FDE047' : '#38BDF8'}
                        fillOpacity="0.22"
                        stroke={strokeCol}
                        strokeWidth="3"
                        strokeDasharray="6 5"
                      />
                      <line x1="280" y1="36" x2="280" y2="60" stroke={strokeCol} strokeWidth="4" strokeDasharray="5 4" />
                      <circle
                        cx="280"
                        cy="26"
                        r="14"
                        fill={hovered || hinted ? '#FDE047' : '#38BDF8'}
                        fillOpacity="0.25"
                        stroke={strokeCol}
                        strokeWidth="3"
                        strokeDasharray="6 5"
                      />
                    </g>
                  )}
                </g>
              );
            })()}

            {/* -------------------------------------------------- */}
            {/* ZONE 2: HEAD (Ages 2, 3, 4) */}
            {/* -------------------------------------------------- */}
            {(() => {
              const { placed, hovered, hinted } = zoneVisualState('head');
              const strokeCol = hovered || hinted ? '#FDE047' : '#67E8F9';
              const showBuiltInAntenna = ageGroup !== '4';
              return (
                <g
                  onClick={() => selectedKey && attemptPlacePart(selectedKey, 'head')}
                  className={!placed ? 'cursor-pointer' : ''}
                  filter={robotAlive || lastPlacedKey === 'head' ? `url(#${uid}-glow)` : undefined}
                >
                  {placed ? (
                    <g>
                      {showBuiltInAntenna && (
                        <>
                          <rect x="276" y="42" width="8" height="32" rx="4" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />
                          <circle cx="280" cy="36" r="12" fill={robotAlive ? '#FDE047' : '#FACC15'} stroke="#FFFFFF" strokeWidth="3" />
                        </>
                      )}
                      {/* Neck connector */}
                      <rect x="262" y="152" width="36" height="14" rx="5" fill="#64748B" stroke="#FFFFFF" strokeWidth="2.5" />
                      {/* Ear Bolts */}
                      <rect x="196" y="96" width="18" height="38" rx="9" fill="#0EA5E9" stroke="#FFFFFF" strokeWidth="3.5" />
                      <rect x="346" y="96" width="18" height="38" rx="9" fill="#0EA5E9" stroke="#FFFFFF" strokeWidth="3.5" />
                      {/* Head Shell */}
                      <rect
                        x="212"
                        y="72"
                        width="136"
                        height="86"
                        rx="28"
                        fill={`url(#${uid}-teal)`}
                        stroke="#FFFFFF"
                        strokeWidth="4.5"
                      />
                      {/* Glossy forehead highlight */}
                      <ellipse cx="256" cy="84" rx="34" ry="5" fill="#FFFFFF" opacity="0.35" />
                      {/* Visor Screen */}
                      <rect x="228" y="88" width="104" height="46" rx="16" fill="#0F172A" stroke="#67E8F9" strokeWidth="2.5" />
                      {/* Expressive Eyes */}
                      {robotAlive ? (
                        <>
                          <path d="M244 111 Q254 99 264 111" fill="none" stroke="#67E8F9" strokeWidth="5.5" strokeLinecap="round" />
                          <path d="M296 111 Q306 99 316 111" fill="none" stroke="#67E8F9" strokeWidth="5.5" strokeLinecap="round" />
                        </>
                      ) : (
                        <>
                          <circle cx="254" cy="111" r="10.5" fill="#38BDF8" />
                          <circle cx="306" cy="111" r="10.5" fill="#38BDF8" />
                          <circle cx="257" cy="107.5" r="3.5" fill="#FFFFFF" />
                          <circle cx="309" cy="107.5" r="3.5" fill="#FFFFFF" />
                        </>
                      )}
                      {/* Happy Smile */}
                      <path
                        d={robotAlive ? 'M260 140 Q280 153 300 140' : 'M264 141 Q280 149 296 141'}
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth="4"
                        strokeLinecap="round"
                      />
                    </g>
                  ) : (
                    <g opacity={hovered || hinted ? 0.95 : 0.45}>
                      {showBuiltInAntenna && (
                        <>
                          <line x1="280" y1="42" x2="280" y2="72" stroke={strokeCol} strokeWidth="4" strokeDasharray="5 4" />
                          <circle cx="280" cy="36" r="11" fill={strokeCol} fillOpacity="0.25" stroke={strokeCol} strokeWidth="3" strokeDasharray="5 4" />
                        </>
                      )}
                      <rect
                        x="212"
                        y="72"
                        width="136"
                        height="86"
                        rx="28"
                        fill={hovered || hinted ? '#FDE047' : '#38BDF8'}
                        fillOpacity="0.18"
                        stroke={strokeCol}
                        strokeWidth="3.5"
                        strokeDasharray="10 7"
                      />
                      <circle cx="254" cy="111" r="9" fill="none" stroke={strokeCol} strokeWidth="2.5" strokeDasharray="5 4" />
                      <circle cx="306" cy="111" r="9" fill="none" stroke={strokeCol} strokeWidth="2.5" strokeDasharray="5 4" />
                    </g>
                  )}
                </g>
              );
            })()}

            {/* -------------------------------------------------- */}
            {/* ZONE 3: ARMS (Age 4 separate part; built into Body for Ages 2-3) */}
            {/* -------------------------------------------------- */}
            {ageGroup === '4' && (() => {
              const { placed, hovered, hinted } = zoneVisualState('arms');
              const strokeCol = hovered || hinted ? '#FDE047' : '#67E8F9';
              return (
                <g
                  onClick={() => selectedKey && attemptPlacePart(selectedKey, 'arms')}
                  className={!placed ? 'cursor-pointer' : ''}
                  filter={robotAlive || lastPlacedKey === 'arms' ? `url(#${uid}-glow)` : undefined}
                >
                  {placed ? (
                    <g>
                      {/* Left Arm + Clamp */}
                      <rect x="192" y="176" width="24" height="14" rx="6" fill="#64748B" stroke="#FFFFFF" strokeWidth="2.5" />
                      <rect x="164" y="170" width="32" height="62" rx="15" fill={`url(#${uid}-violet)`} stroke="#FFFFFF" strokeWidth="4" />
                      <path d="M168 234 C168 250 192 250 192 234" fill="none" stroke="#FACC15" strokeWidth="6.5" strokeLinecap="round" />

                      {/* Right Arm + Clamp */}
                      <rect x="344" y="176" width="24" height="14" rx="6" fill="#64748B" stroke="#FFFFFF" strokeWidth="2.5" />
                      <rect x="364" y="170" width="32" height="62" rx="15" fill={`url(#${uid}-violet)`} stroke="#FFFFFF" strokeWidth="4" />
                      <path d="M368 234 C368 250 392 250 392 234" fill="none" stroke="#FACC15" strokeWidth="6.5" strokeLinecap="round" />
                    </g>
                  ) : (
                    <g opacity={hovered || hinted ? 0.95 : 0.45}>
                      <rect
                        x="164"
                        y="170"
                        width="32"
                        height="62"
                        rx="15"
                        fill={hovered || hinted ? '#FDE047' : '#A78BFA'}
                        fillOpacity="0.2"
                        stroke={strokeCol}
                        strokeWidth="3.5"
                        strokeDasharray="8 6"
                      />
                      <rect
                        x="364"
                        y="170"
                        width="32"
                        height="62"
                        rx="15"
                        fill={hovered || hinted ? '#FDE047' : '#A78BFA'}
                        fillOpacity="0.2"
                        stroke={strokeCol}
                        strokeWidth="3.5"
                        strokeDasharray="8 6"
                      />
                    </g>
                  )}
                </g>
              );
            })()}

            {/* -------------------------------------------------- */}
            {/* ZONE 4: TORSO BODY (+ built-in arms/wheels depending on age) */}
            {/* -------------------------------------------------- */}
            {(() => {
              const activeBodyKey: RobotPartKey =
                ageGroup === '2' ? 'body_full' : ageGroup === '3' ? 'body_arms' : 'body';
              const { placed, hovered, hinted } = zoneVisualState(activeBodyKey);
              const strokeCol = hovered || hinted ? '#FDE047' : '#67E8F9';
              const hasBuiltInArms = ageGroup === '2' || ageGroup === '3';
              const hasBuiltInWheels = ageGroup === '2';

              return (
                <g
                  onClick={() => selectedKey && attemptPlacePart(selectedKey, activeBodyKey)}
                  className={!placed ? 'cursor-pointer' : ''}
                  filter={robotAlive || lastPlacedKey === activeBodyKey ? `url(#${uid}-glow)` : undefined}
                >
                  {placed ? (
                    <g>
                      {hasBuiltInArms && (
                        <>
                          <rect x="166" y="172" width="32" height="60" rx="15" fill={`url(#${uid}-teal)`} stroke="#FFFFFF" strokeWidth="4" />
                          <path d="M170 234 C170 248 194 248 194 234" fill="none" stroke="#FACC15" strokeWidth="6" strokeLinecap="round" />
                          <rect x="362" y="172" width="32" height="60" rx="15" fill={`url(#${uid}-teal)`} stroke="#FFFFFF" strokeWidth="4" />
                          <path d="M366 234 C366 248 390 248 390 234" fill="none" stroke="#FACC15" strokeWidth="6" strokeLinecap="round" />
                        </>
                      )}

                      {/* Main Torso Chassis */}
                      <rect
                        x="214"
                        y="162"
                        width="132"
                        height="90"
                        rx="24"
                        fill={`url(#${uid}-blue)`}
                        stroke="#FFFFFF"
                        strokeWidth="4.5"
                      />
                      {/* Chest Display Panel */}
                      <rect x="234" y="176" width="92" height="48" rx="14" fill="#0F172A" stroke="#67E8F9" strokeWidth="2.5" />
                      {/* Glowing Power Core Star */}
                      <circle cx="280" cy="200" r="16" fill={robotAlive ? '#34D399' : '#FACC15'} stroke="#FFFFFF" strokeWidth="2.5" />
                      <polygon
                        points="280,189 283,196 291,197 285,202 287,210 280,206 273,210 275,202 269,197 277,196"
                        fill="#FFFFFF"
                      />
                      {/* Status LEDs */}
                      <circle cx="250" cy="236" r="5" fill="#4ADE80" stroke="#FFFFFF" strokeWidth="1.5" />
                      <circle cx="280" cy="236" r="5" fill="#FACC15" stroke="#FFFFFF" strokeWidth="1.5" />
                      <circle cx="310" cy="236" r="5" fill="#F472B6" stroke="#FFFFFF" strokeWidth="1.5" />

                      {hasBuiltInWheels && (
                        <g>
                          <rect x="234" y="250" width="92" height="18" rx="8" fill="#64748B" stroke="#FFFFFF" strokeWidth="3" />
                          <circle cx="240" cy="284" r="26" fill="#1E293B" stroke="#FFFFFF" strokeWidth="4.5" />
                          <circle cx="240" cy="284" r="11" fill="#F59E0B" stroke="#FEF08A" strokeWidth="2.5" />
                          <circle cx="320" cy="284" r="26" fill="#1E293B" stroke="#FFFFFF" strokeWidth="4.5" />
                          <circle cx="320" cy="284" r="11" fill="#F59E0B" stroke="#FEF08A" strokeWidth="2.5" />
                        </g>
                      )}
                    </g>
                  ) : (
                    <g opacity={hovered || hinted ? 0.95 : 0.45}>
                      {hasBuiltInArms && (
                        <>
                          <rect x="166" y="172" width="32" height="60" rx="15" fill={strokeCol} fillOpacity="0.16" stroke={strokeCol} strokeWidth="3" strokeDasharray="8 6" />
                          <rect x="362" y="172" width="32" height="60" rx="15" fill={strokeCol} fillOpacity="0.16" stroke={strokeCol} strokeWidth="3" strokeDasharray="8 6" />
                        </>
                      )}
                      <rect
                        x="214"
                        y="162"
                        width="132"
                        height="90"
                        rx="24"
                        fill={hovered || hinted ? '#FDE047' : '#38BDF8'}
                        fillOpacity="0.18"
                        stroke={strokeCol}
                        strokeWidth="3.5"
                        strokeDasharray="10 7"
                      />
                      <circle cx="280" cy="200" r="15" fill="none" stroke={strokeCol} strokeWidth="2.5" strokeDasharray="6 4" />
                      {hasBuiltInWheels && (
                        <>
                          <circle cx="240" cy="284" r="25" fill={strokeCol} fillOpacity="0.16" stroke={strokeCol} strokeWidth="3" strokeDasharray="8 6" />
                          <circle cx="320" cy="284" r="25" fill={strokeCol} fillOpacity="0.16" stroke={strokeCol} strokeWidth="3" strokeDasharray="8 6" />
                        </>
                      )}
                    </g>
                  )}
                </g>
              );
            })()}

            {/* -------------------------------------------------- */}
            {/* ZONE 5: WHEELS (Ages 3 & 4 separate part) */}
            {/* -------------------------------------------------- */}
            {ageGroup !== '2' && (() => {
              const { placed, hovered, hinted } = zoneVisualState('wheels');
              const strokeCol = hovered || hinted ? '#FDE047' : '#67E8F9';
              return (
                <g
                  onClick={() => selectedKey && attemptPlacePart(selectedKey, 'wheels')}
                  className={!placed ? 'cursor-pointer' : ''}
                  filter={robotAlive || lastPlacedKey === 'wheels' ? `url(#${uid}-glow)` : undefined}
                >
                  {placed ? (
                    <g>
                      <rect x="234" y="250" width="92" height="18" rx="8" fill="#64748B" stroke="#FFFFFF" strokeWidth="3" />
                      <circle cx="240" cy="284" r="27" fill="#1E293B" stroke="#FFFFFF" strokeWidth="4.5" />
                      <circle cx="240" cy="284" r="12" fill="#F59E0B" stroke="#FEF08A" strokeWidth="3" />
                      <circle cx="320" cy="284" r="27" fill="#1E293B" stroke="#FFFFFF" strokeWidth="4.5" />
                      <circle cx="320" cy="284" r="12" fill="#F59E0B" stroke="#FEF08A" strokeWidth="3" />
                    </g>
                  ) : (
                    <g opacity={hovered || hinted ? 0.95 : 0.45}>
                      <rect
                        x="234"
                        y="252"
                        width="92"
                        height="16"
                        rx="8"
                        fill={hovered || hinted ? '#FDE047' : '#38BDF8'}
                        fillOpacity="0.18"
                        stroke={strokeCol}
                        strokeWidth="3"
                        strokeDasharray="7 5"
                      />
                      <circle
                        cx="240"
                        cy="284"
                        r="26"
                        fill={hovered || hinted ? '#FDE047' : '#38BDF8'}
                        fillOpacity="0.18"
                        stroke={strokeCol}
                        strokeWidth="3.5"
                        strokeDasharray="8 6"
                      />
                      <circle
                        cx="320"
                        cy="284"
                        r="26"
                        fill={hovered || hinted ? '#FDE047' : '#38BDF8'}
                        fillOpacity="0.18"
                        stroke={strokeCol}
                        strokeWidth="3.5"
                        strokeDasharray="8 6"
                      />
                    </g>
                  )}
                </g>
              );
            })()}
          </g>
        </svg>

        <AnswerBurst3D active={Boolean(lastPlacedKey) || robotAlive} />

        {/* Alive Robot Celebration Banner */}
        {robotAlive && (
          <div className="absolute inset-x-0 top-4 flex justify-center px-4 pointer-events-none z-20">
            <div className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-gradient-to-r from-emerald-500 via-green-500 to-teal-500 border-4 border-white text-white font-display font-black text-lg sm:text-2xl shadow-2xl">
              <CheckCircle2 className="w-7 h-7 shrink-0" />
              <span>Алақай! Ақылды робот дайын болды!</span>
              <Sparkles className="w-6 h-6 text-yellow-200 shrink-0" />
            </div>
          </div>
        )}
      </div>

      {/* Bottom Tray: BIG Chunky Tactile 3D Robot Parts */}
      {!robotAlive && (
        <div className="space-y-3">
          <p className="font-display font-black text-base sm:text-lg text-slate-900 flex items-center justify-center gap-2 text-center">
            <Hand className="w-5 h-5 text-orange-600 shrink-0" />
            <span>Роботтың ірі бөлшегін сүйреп (немесе түртіп), сәйкес орнына қой!</span>
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4">
            {remainingParts.map((part) => {
              const isDraggingThis = dragState?.hasMoved && dragState.key === part.key;
              const isSelected = selectedKey === part.key;

              return (
                <button
                  key={part.key}
                  type="button"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    const snapshot: DragSnapshot = {
                      key: part.key,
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
                    background: `linear-gradient(155deg, ${part.accentHex} 0%, ${part.darkHex} 100%)`,
                  }}
                  className={`pixar-card-3d toy-gloss-3d p-4 sm:p-5 rounded-[30px] border-4 border-white flex flex-col items-center justify-center gap-2.5 min-w-[144px] sm:min-w-[162px] cursor-grab active:cursor-grabbing transition-all ${
                    isDraggingThis
                      ? 'opacity-35 scale-95'
                      : isSelected
                      ? 'ring-4 ring-yellow-300 scale-[1.07] shadow-[0_10px_0_rgba(15,23,42,0.36)]'
                      : 'shadow-[0_9px_0_rgba(15,23,42,0.32)] hover:ring-3 hover:ring-yellow-300'
                  }`}
                >
                  <div className="w-26 h-24 rounded-2xl bg-slate-900/90 border-2 border-cyan-300/70 shadow-inner flex items-center justify-center pointer-events-none">
                    {renderTrayPartGraphic(part.key)}
                  </div>
                  <span
                    className="font-display font-black text-base sm:text-lg text-white pointer-events-none"
                    style={{ textShadow: '0 2px 0 rgba(15,23,42,0.45)' }}
                  >
                    {part.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Floating 3D Part Ghost Under Finger/Mouse While Dragging */}
      {activeDraggingPart && dragState && (
        <div
          aria-hidden="true"
          className="fixed z-50 pointer-events-none -translate-x-1/2 -translate-y-1/2"
          style={{ left: dragState.x, top: dragState.y }}
        >
          <div
            className="p-3 rounded-[28px] border-4 border-white shadow-2xl flex flex-col items-center gap-1 scale-110"
            style={{
              background: `linear-gradient(155deg, ${activeDraggingPart.accentHex} 0%, ${activeDraggingPart.darkHex} 100%)`,
            }}
          >
            <div className="w-28 h-24 rounded-2xl bg-slate-900/90 flex items-center justify-center">
              {renderTrayPartGraphic(activeDraggingPart.key, true)}
            </div>
            <span className="font-display font-black text-sm text-white">
              {activeDraggingPart.label}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
