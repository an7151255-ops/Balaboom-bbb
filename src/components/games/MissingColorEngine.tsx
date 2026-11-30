import React, { useEffect, useId, useRef, useState } from 'react';
import { MissingColorStage } from '../../types';
import { audioManager } from '../../utils/audioManager';
import { AnswerBurst3D } from './AnswerBurst3D';
import { CheckCircle2, HelpCircle, Search, Sparkles, Star, Volume2 } from 'lucide-react';

interface MissingColorEngineProps {
  activityId: string;
  stages: MissingColorStage[];
  calmMode: boolean;
  onSuccess: (msg: string) => void;
  onRetry: (msg: string) => void;
  onTapSound: () => void;
  successMessage: string;
  retryMessage: string;
}

const MYSTERY_RIM = '#64748B';
const MYSTERY_FILL = '#F8FAFC';

export const MissingColorEngine: React.FC<MissingColorEngineProps> = ({
  activityId,
  stages,
  calmMode,
  onSuccess,
  onRetry,
  onTapSound,
  successMessage,
  retryMessage,
}) => {
  const uid = useId().replace(/:/g, '');
  const [stageIdx, setStageIdx] = useState(0);
  const [appliedHex, setAppliedHex] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);
  const [wrongChoiceId, setWrongChoiceId] = useState<string | null>(null);
  const [clueHighlight, setClueHighlight] = useState(false);
  const [locked, setLocked] = useState(false);

  const timersRef = useRef<number[]>([]);

  const clearAllTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    clearAllTimers();
    setStageIdx(0);
    setAppliedHex(null);
    setSolved(false);
    setWrongChoiceId(null);
    setClueHighlight(false);
    setLocked(false);
    return () => clearAllTimers();
  }, [activityId]);

  const stage = stages[stageIdx];
  if (!stage) return null;

  const scheduleTimer = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  };

  const triggerCluePulse = () => {
    setClueHighlight(true);
    scheduleTimer(() => setClueHighlight(false), 2800);
  };

  const handleListen = () => {
    audioManager.playInstruction(`${activityId}_q${stageIdx + 1}`);
  };

  const handleShowClue = () => {
    if (locked) return;
    audioManager.playChime('prompt', calmMode);
    triggerCluePulse();
    if (stage.clueText) {
      onRetry(stage.clueText);
    }
  };

  const handlePickColor = (choice: { id: string; name: string; hex: string }) => {
    if (locked) return;
    const isCorrect = choice.id === stage.targetColorId;

    // Immediately paint the mystery object and play a distinct color musical note
    setAppliedHex(choice.hex);
    audioManager.playColorNote(choice.hex, calmMode);

    if (isCorrect) {
      setLocked(true);
      setSolved(true);
      setWrongChoiceId(null);
      setClueHighlight(false);

      const isLast = stageIdx >= stages.length - 1;
      if (isLast) {
        audioManager.playChime('success', calmMode);
      } else {
        void audioManager.playGameCue(activityId, 'correct');
      }

      scheduleTimer(() => {
        if (isLast) {
          onSuccess(successMessage);
        } else {
          setAppliedHex(null);
          setSolved(false);
          setLocked(false);
          setStageIdx((prev) => prev + 1);
          audioManager.playChime('prompt', calmMode);
        }
      }, isLast ? 1150 : 1500);
    } else {
      setWrongChoiceId(choice.id);
      triggerCluePulse();
      onRetry(`${choice.name} сәйкес келмеді. ${stage.clueText || retryMessage}`);
      scheduleTimer(() => {
        setAppliedHex((prev) => (prev === choice.hex ? null : prev));
        setWrongChoiceId((prev) => (prev === choice.id ? null : prev));
      }, 800);
    }
  };

  const renderPixarScene = () => {
    const missingFill = appliedHex;
    const isBlank = !missingFill;

    // 1. BALLOONS — Alternating Pattern Clue (Red - Blue - Red - [?])
    if (stage.sceneType === 'balloons') {
      const renderBalloon = (cx: number, cy: number, color: string | null, isMystery: boolean) => {
        const blank = isMystery && !color;
        const fill = color || MYSTERY_FILL;
        return (
          <g>
            <path d={`M${cx} ${cy + 50} Q${cx - 8} ${cy + 85} ${cx + 4} 232`} fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
            <polygon
              points={`${cx},${cy + 44} ${cx - 6},${cy + 54} ${cx + 6},${cy + 54}`}
              fill={blank ? '#E2E8F0' : fill}
              stroke={blank ? MYSTERY_RIM : '#FFFFFF'}
              strokeWidth="2.5"
            />
            <ellipse
              cx={cx}
              cy={cy}
              rx="40"
              ry="48"
              fill={fill}
              stroke={blank ? MYSTERY_RIM : '#FFFFFF'}
              strokeWidth={blank ? 4.5 : 5}
              strokeDasharray={blank ? '9 7' : undefined}
            />
            {blank ? (
              <text x={cx} y={cy + 14} textAnchor="middle" fill={MYSTERY_RIM} fontFamily="Rubik, sans-serif" fontWeight="900" fontSize="42">
                ?
              </text>
            ) : (
              <ellipse cx={cx - 15} cy={cy - 20} rx="9" ry="16" transform={`rotate(-20 ${cx - 15} ${cy - 20})`} fill="#FFFFFF" opacity="0.58" />
            )}
          </g>
        );
      };

      return (
        <svg viewBox="0 0 560 270" className="w-full h-full block select-none" aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-sky1`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#E0F2FE" />
            </linearGradient>
            <filter id={`${uid}-shd1`} x="-15%" y="-15%" width="135%" height="145%">
              <feDropShadow dx="0" dy="8" stdDeviation="5" floodColor="#0F172A" floodOpacity="0.22" />
            </filter>
          </defs>
          <rect width="560" height="270" rx="28" fill={`url(#${uid}-sky1)`} />
          <g fill="#FFFFFF" opacity="0.88">
            <circle cx="72" cy="48" r="22" />
            <circle cx="96" cy="42" r="26" />
            <circle cx="122" cy="48" r="20" />
            <circle cx="442" cy="46" r="20" />
            <circle cx="468" cy="40" r="24" />
            <circle cx="494" cy="48" r="18" />
          </g>
          <path d="M0 226 Q140 198 280 222 T560 220 L560 270 L0 270 Z" fill="#4ADE80" />
          <path d="M0 238 Q180 218 360 236 T560 232 L560 270 L0 270 Z" fill="#22C55E" />

          {/* Visual Pattern Brackets linking (Red->Blue) and (Red->?) */}
          <g opacity={clueHighlight ? 1 : 0.72}>
            <path
              d="M92 38 Q152 14 212 38"
              fill="none"
              stroke={clueHighlight ? '#FACC15' : '#FFFFFF'}
              strokeWidth={clueHighlight ? 5 : 3}
              strokeDasharray="7 5"
              strokeLinecap="round"
            />
            <path
              d="M342 38 Q402 14 462 38"
              fill="none"
              stroke={clueHighlight ? '#FACC15' : '#FFFFFF'}
              strokeWidth={clueHighlight ? 5 : 3}
              strokeDasharray="7 5"
              strokeLinecap="round"
            />
            {/* Highlight ring on balloon #2 (the matching partner in the pattern) when clue is pulsed */}
            {clueHighlight && (
              <ellipse
                cx="212"
                cy="112"
                rx="48"
                ry="56"
                fill="none"
                stroke="#FACC15"
                strokeWidth="5"
                strokeDasharray="8 6"
              />
            )}
          </g>

          <g filter={`url(#${uid}-shd1)`}>
            {renderBalloon(92, 112, '#EF4444', false)}
            {renderBalloon(212, 112, '#2563EB', false)}
            {renderBalloon(342, 112, '#EF4444', false)}
            {renderBalloon(462, 112, missingFill, true)}
          </g>
        </svg>
      );
    }

    // 2. FLOWERS — Butterfly-to-Flower Flight Trail Clue (Yellow butterfly flies down to [?] flower!)
    if (stage.sceneType === 'flowers') {
      const renderSmallButterfly = (cx: number, cy: number, color: string, glowRing: boolean) => (
        <g transform={`translate(${cx} ${cy})`}>
          {glowRing && (
            <circle cx="0" cy="0" r="36" fill="none" stroke="#FDE047" strokeWidth="5" strokeDasharray="7 5" />
          )}
          <ellipse cx="-14" cy="-6" rx="14" ry="11" transform="rotate(-18 -14 -6)" fill={color} stroke="#FFFFFF" strokeWidth="2.5" />
          <ellipse cx="14" cy="-6" rx="14" ry="11" transform="rotate(18 14 -6)" fill={color} stroke="#FFFFFF" strokeWidth="2.5" />
          <ellipse cx="-10" cy="10" rx="10" ry="8" transform="rotate(14 -10 10)" fill={color} stroke="#FFFFFF" strokeWidth="2" />
          <ellipse cx="10" cy="10" rx="10" ry="8" transform="rotate(-14 10 10)" fill={color} stroke="#FFFFFF" strokeWidth="2" />
          <rect x="-3" y="-13" width="6" height="28" rx="3" fill="#1E293B" />
        </g>
      );

      const renderFlower = (cx: number, cy: number, petalColor: string | null, isMystery: boolean, scale = 1) => {
        const blank = isMystery && !petalColor;
        const fill = petalColor || MYSTERY_FILL;
        return (
          <g transform={`translate(${cx} ${cy}) scale(${scale})`}>
            <path d="M0 10 V88" stroke="#16A34A" strokeWidth="9" strokeLinecap="round" />
            <path d="M0 62 C-22 60 -30 48 -24 38 C-14 38 -4 48 0 62 Z" fill="#22C55E" stroke="#FFFFFF" strokeWidth="2.5" />
            <path d="M0 54 C22 52 30 40 24 30 C14 30 4 40 0 54 Z" fill="#4ADE80" stroke="#FFFFFF" strokeWidth="2.5" />
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <g key={deg} transform={`rotate(${deg})`}>
                <ellipse
                  cx="0"
                  cy="-26"
                  rx="14"
                  ry="18"
                  fill={fill}
                  stroke={blank ? MYSTERY_RIM : '#FFFFFF'}
                  strokeWidth="3.5"
                  strokeDasharray={blank ? '6 5' : undefined}
                />
                {!blank && <ellipse cx="-3" cy="-32" rx="4.5" ry="3" fill="#FFFFFF" opacity="0.55" />}
              </g>
            ))}
            <circle cx="0" cy="0" r="16" fill={blank ? '#E2E8F0' : '#F59E0B'} stroke="#FFFFFF" strokeWidth="3" />
            {blank ? (
              <text x="0" y="7" textAnchor="middle" fill={MYSTERY_RIM} fontFamily="Rubik, sans-serif" fontWeight="900" fontSize="22">
                ?
              </text>
            ) : (
              <>
                <circle cx="-4.5" cy="-2" r="2" fill="#1E293B" />
                <circle cx="4.5" cy="-2" r="2" fill="#1E293B" />
                <path d="M-4.5 4 Q0 8 4.5 4" fill="none" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
              </>
            )}
          </g>
        );
      };

      return (
        <svg viewBox="0 0 560 270" className="w-full h-full block select-none" aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-sky2`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#FEF9C3" />
            </linearGradient>
            <filter id={`${uid}-shd2`} x="-15%" y="-15%" width="135%" height="145%">
              <feDropShadow dx="0" dy="7" stdDeviation="4" floodColor="#0F172A" floodOpacity="0.22" />
            </filter>
          </defs>
          <rect width="560" height="270" rx="28" fill={`url(#${uid}-sky2)`} />
          <path d="M0 220 Q280 198 560 220 L560 270 L0 270 Z" fill="#22C55E" />

          {/* Dotted flight trails connecting each butterfly to its matching flower */}
          <path d="M115 62 Q104 88 115 112" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeDasharray="6 6" />
          <path
            d="M280 62 Q292 86 280 108"
            fill="none"
            stroke={clueHighlight ? '#FACC15' : '#FFFFFF'}
            strokeWidth={clueHighlight ? 6 : 4}
            strokeDasharray="7 6"
          />
          <path d="M445 62 Q456 88 445 112" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeDasharray="6 6" />

          <g filter={`url(#${uid}-shd2)`}>
            {renderSmallButterfly(115, 42, '#EF4444', false)}
            {renderSmallButterfly(280, 42, '#FACC15', clueHighlight)}
            {renderSmallButterfly(445, 42, '#9333EA', false)}

            {renderFlower(115, 162, '#EF4444', false, 0.92)}
            {renderFlower(280, 158, missingFill, true, 1.05)}
            {renderFlower(445, 162, '#9333EA', false, 0.92)}
          </g>
        </svg>
      );
    }

    // 3. CARS — Tire Tracks from Colored Toy Garages Clue (Green middle garage -> curved track -> [?] car!)
    if (stage.sceneType === 'cars') {
      const renderGarage = (cx: number, color: string, labelGlow: boolean) => (
        <g transform={`translate(${cx} 44)`}>
          {labelGlow && (
            <rect x="-46" y="-32" width="92" height="62" rx="14" fill="none" stroke="#FACC15" strokeWidth="5" strokeDasharray="7 5" />
          )}
          <polygon points="-40,-8 0,-30 40,-8" fill={color} stroke="#FFFFFF" strokeWidth="3.5" strokeLinejoin="round" />
          <rect x="-36" y="-8" width="72" height="36" rx="8" fill={color} stroke="#FFFFFF" strokeWidth="3.5" />
          <rect x="-20" y="4" width="40" height="24" rx="5" fill="#1E293B" stroke="#FFFFFF" strokeWidth="2.5" />
        </g>
      );

      const renderCar = (cx: number, cy: number, bodyHex: string | null, isMystery: boolean) => {
        const blank = isMystery && !bodyHex;
        const fill = bodyHex || MYSTERY_FILL;
        return (
          <g transform={`translate(${cx} ${cy})`}>
            <ellipse cx="0" cy="36" rx="48" ry="7" fill="#0F172A" opacity="0.24" />
            <path
              d="M-32 4 C-26 -14 -18 -20 -5 -20 H10 C24 -20 30 -10 36 4 Z"
              fill={fill}
              stroke={blank ? MYSTERY_RIM : '#FFFFFF'}
              strokeWidth="3.5"
              strokeDasharray={blank ? '7 5' : undefined}
              strokeLinejoin="round"
            />
            <path d="M-24 2 L-17 -13 H-2 V2 Z" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2" />
            <path d="M4 -13 H14 L24 2 H4 Z" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2" />
            <rect
              x="-44"
              y="2"
              width="88"
              height="26"
              rx="12"
              fill={fill}
              stroke={blank ? MYSTERY_RIM : '#FFFFFF'}
              strokeWidth="3.5"
              strokeDasharray={blank ? '8 5' : undefined}
            />
            {blank ? (
              <text x="0" y="23" textAnchor="middle" fill={MYSTERY_RIM} fontFamily="Rubik, sans-serif" fontWeight="900" fontSize="22">
                ?
              </text>
            ) : (
              <ellipse cx="-6" cy="9" rx="26" ry="3.5" fill="#FFFFFF" opacity="0.45" />
            )}
            <circle cx="-24" cy="28" r="11.5" fill="#1E293B" stroke="#FFFFFF" strokeWidth="3" />
            <circle cx="24" cy="28" r="11.5" fill="#1E293B" stroke="#FFFFFF" strokeWidth="3" />
            <circle cx="-24" cy="28" r="4.5" fill="#E2E8F0" />
            <circle cx="24" cy="28" r="4.5" fill="#E2E8F0" />
          </g>
        );
      };

      return (
        <svg viewBox="0 0 560 270" className="w-full h-full block select-none" aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-sky3`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="100%" stopColor="#DBEAFE" />
            </linearGradient>
            <filter id={`${uid}-shd3`} x="-15%" y="-15%" width="135%" height="145%">
              <feDropShadow dx="0" dy="7" stdDeviation="4" floodColor="#0F172A" floodOpacity="0.24" />
            </filter>
          </defs>
          <rect width="560" height="270" rx="28" fill={`url(#${uid}-sky3)`} />
          {/* Asphalt road from garages down to cars */}
          <path d="M0 78 H560 V270 H0 Z" fill="#475569" />
          <rect x="0" y="74" width="560" height="8" fill="#22C55E" />

          {/* Clear tire tracks connecting each garage to its car! */}
          {/* 1. Red garage (105) -> Red car (105) */}
          <path d="M105 76 L105 186" fill="none" stroke="#CBD5E1" strokeWidth="14" strokeDasharray="10 8" strokeLinecap="round" opacity="0.55" />
          {/* 2. Yellow garage (455) -> Middle Yellow car (280) */}
          <path d="M455 76 C455 130, 280 124, 280 186" fill="none" stroke="#CBD5E1" strokeWidth="14" strokeDasharray="10 8" strokeLinecap="round" opacity="0.55" />
          {/* 3. Green garage (280) -> Right Mystery car (455) */}
          <path
            d="M280 76 C280 130, 455 124, 455 186"
            fill="none"
            stroke={clueHighlight ? '#FACC15' : '#FFFFFF'}
            strokeWidth={clueHighlight ? 17 : 14}
            strokeDasharray="10 8"
            strokeLinecap="round"
            opacity={clueHighlight ? 0.95 : 0.78}
          />

          <g filter={`url(#${uid}-shd3)`}>
            {renderGarage(105, '#EF4444', false)}
            {renderGarage(280, '#22C55E', clueHighlight)}
            {renderGarage(455, '#FACC15', false)}

            {renderCar(105, 198, '#EF4444', false)}
            {renderCar(280, 198, '#FACC15', false)}
            {renderCar(455, 198, missingFill, true)}
          </g>
        </svg>
      );
    }

    // 4. FRUITS — Fruit & Matching Juice Glass Clue (Mystery fruit next to tall Orange Juice!)
    if (stage.sceneType === 'fruits') {
      const renderJuiceGlass = (cx: number, cy: number, juiceHex: string, glowRing: boolean) => (
        <g transform={`translate(${cx} ${cy})`}>
          {glowRing && (
            <rect x="-26" y="-44" width="52" height="84" rx="16" fill="none" stroke="#F59E0B" strokeWidth="5" strokeDasharray="7 5" />
          )}
          {/* Straw */}
          <path d="M6 -28 L18 -54 L28 -52" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          {/* Glass body */}
          <path d="M-18 -30 H18 L14 30 C13 34 -13 34 -14 30 Z" fill="#FFFFFF" fillOpacity="0.88" stroke="#FFFFFF" strokeWidth="3" />
          {/* Juice inside */}
          <path d="M-15 -14 H15 L12 27 C11 30 -11 30 -12 27 Z" fill={juiceHex} />
          <ellipse cx="0" cy="-14" rx="15" ry="3.5" fill="#FFFFFF" fillOpacity="0.45" />
          <rect x="-10" y="-6" width="4" height="24" rx="2" fill="#FFFFFF" opacity="0.45" />
        </g>
      );

      return (
        <svg viewBox="0 0 560 270" className="w-full h-full block select-none" aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-sky4`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="100%" stopColor="#FFEDD5" />
            </linearGradient>
            <filter id={`${uid}-shd4`} x="-15%" y="-15%" width="135%" height="145%">
              <feDropShadow dx="0" dy="7" stdDeviation="4" floodColor="#78350F" floodOpacity="0.22" />
            </filter>
          </defs>
          <rect width="560" height="270" rx="28" fill={`url(#${uid}-sky4)`} />
          {/* Picnic table */}
          <path d="M0 190 H560 V270 H0 Z" fill="#D97706" />
          <rect x="0" y="184" width="560" height="14" fill="#FBBF24" />

          {/* Matching Pair Mats */}
          <ellipse cx="96" cy="196" rx="68" ry="14" fill="#FEF3C7" opacity="0.7" />
          <ellipse cx="280" cy="196" rx="68" ry="14" fill="#FEF3C7" opacity="0.7" />
          <ellipse cx="464" cy="196" rx="68" ry="14" fill="#FEF3C7" opacity="0.9" />

          <g filter={`url(#${uid}-shd4)`}>
            {/* Pair 1: Red Apple + Red Juice */}
            <g transform="translate(72 150)">
              <path d="M0 -34 C4 -48 16 -52 22 -42 C12 -34 4 -34 0 -34 Z" fill="#22C55E" stroke="#FFFFFF" strokeWidth="2.5" />
              <path d="M0 -28 C-18 -34 -34 -22 -30 4 C-26 26 -10 36 0 32 C10 36 26 26 30 4 C34 -22 18 -34 0 -28 Z" fill="#EF4444" stroke="#FFFFFF" strokeWidth="4" />
              <ellipse cx="-12" cy="-10" rx="5" ry="11" transform="rotate(14 -12 -10)" fill="#FFFFFF" opacity="0.52" />
            </g>
            {renderJuiceGlass(128, 148, '#EF4444', false)}

            {/* Pair 2: Green Pear + Green Juice */}
            <g transform="translate(256 150)">
              <path d="M0 -40 L3 -50" stroke="#78350F" strokeWidth="5" strokeLinecap="round" />
              <path d="M0 -38 C-14 -38 -18 -18 -24 -4 C-30 18 -18 34 0 34 C18 34 30 18 24 -4 C18 -18 14 -38 0 -38 Z" fill="#22C55E" stroke="#FFFFFF" strokeWidth="4" />
              <ellipse cx="-10" cy="8" rx="5" ry="10" transform="rotate(-10 -10 8)" fill="#FFFFFF" opacity="0.5" />
            </g>
            {renderJuiceGlass(312, 148, '#22C55E', false)}

            {/* Pair 3: Mystery Fruit (?) + Bright Orange Juice */}
            <g transform="translate(436 150)">
              <path d="M0 -36 C8 -48 22 -46 24 -38 C16 -32 8 -32 0 -36 Z" fill="#22C55E" stroke="#FFFFFF" strokeWidth="2.5" />
              <circle
                cx="0"
                cy="2"
                r="34"
                fill={missingFill || MYSTERY_FILL}
                stroke={isBlank ? MYSTERY_RIM : '#FFFFFF'}
                strokeWidth="4.5"
                strokeDasharray={isBlank ? '8 6' : undefined}
              />
              {isBlank ? (
                <text x="0" y="14" textAnchor="middle" fill={MYSTERY_RIM} fontFamily="Rubik, sans-serif" fontWeight="900" fontSize="34">
                  ?
                </text>
              ) : (
                <ellipse cx="-13" cy="-12" rx="7" ry="5" transform="rotate(-30 -13 -12)" fill="#FFFFFF" opacity="0.6" />
              )}
            </g>
            {renderJuiceGlass(496, 148, '#F97316', clueHighlight)}
          </g>
        </svg>
      );
    }

    // 5. BUTTERFLIES — Giant Symmetrical Mirror-Wings Butterfly Clue!
    const rightTopFill = missingFill || MYSTERY_FILL;
    return (
      <svg viewBox="0 0 560 270" className="w-full h-full block select-none" aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-sky5`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="68%" stopColor="#BAE6FD" />
            <stop offset="100%" stopColor="#BBF7D0" />
          </linearGradient>
          <filter id={`${uid}-shd5`} x="-15%" y="-15%" width="135%" height="145%">
            <feDropShadow dx="0" dy="8" stdDeviation="5" floodColor="#0F172A" floodOpacity="0.22" />
          </filter>
        </defs>
        <rect width="560" height="270" rx="28" fill={`url(#${uid}-sky5)`} />
        <path d="M0 228 Q280 206 560 228 L560 270 L0 270 Z" fill="#22C55E" />

        {/* Symmetry comparison arc across top of wings */}
        <path
          d="M175 48 Q280 14 385 48"
          fill="none"
          stroke={clueHighlight ? '#FACC15' : '#FFFFFF'}
          strokeWidth={clueHighlight ? 5.5 : 3.5}
          strokeDasharray="8 6"
          strokeLinecap="round"
        />
        <line x1="280" y1="36" x2="280" y2="236" stroke="#FFFFFF" strokeWidth="3" strokeDasharray="6 6" opacity="0.7" />

        <g transform="translate(280 138)" filter={`url(#${uid}-shd5)`}>
          {clueHighlight && (
            <ellipse
              cx="-74"
              cy="-28"
              rx="66"
              ry="52"
              transform="rotate(-16 -74 -28)"
              fill="none"
              stroke="#FDE047"
              strokeWidth="6"
              strokeDasharray="9 6"
            />
          )}

          {/* Left Upper Wing — Purple */}
          <ellipse cx="-74" cy="-28" rx="58" ry="44" transform="rotate(-16 -74 -28)" fill="#9333EA" stroke="#FFFFFF" strokeWidth="5" />
          <circle cx="-82" cy="-34" r="14" fill="#FFFFFF" opacity="0.45" />
          <circle cx="-54" cy="-16" r="7" fill="#FFFFFF" opacity="0.45" />

          {/* Right Upper Wing — Mystery [?] */}
          <ellipse
            cx="74"
            cy="-28"
            rx="58"
            ry="44"
            transform="rotate(16 74 -28)"
            fill={rightTopFill}
            stroke={isBlank ? MYSTERY_RIM : '#FFFFFF'}
            strokeWidth="5"
            strokeDasharray={isBlank ? '10 7' : undefined}
          />
          {isBlank ? (
            <text x="74" y="-14" textAnchor="middle" fill={MYSTERY_RIM} fontFamily="Rubik, sans-serif" fontWeight="900" fontSize="42">
              ?
            </text>
          ) : (
            <>
              <circle cx="82" cy="-34" r="14" fill="#FFFFFF" opacity="0.45" />
              <circle cx="54" cy="-16" r="7" fill="#FFFFFF" opacity="0.45" />
            </>
          )}

          {/* Left & Right Lower Wings — Yellow */}
          <ellipse cx="-54" cy="42" rx="40" ry="32" transform="rotate(14 -54 42)" fill="#FACC15" stroke="#FFFFFF" strokeWidth="4.5" />
          <ellipse cx="54" cy="42" rx="40" ry="32" transform="rotate(-14 54 42)" fill="#FACC15" stroke="#FFFFFF" strokeWidth="4.5" />
          <circle cx="-58" cy="44" r="9" fill="#FFFFFF" opacity="0.48" />
          <circle cx="58" cy="44" r="9" fill="#FFFFFF" opacity="0.48" />

          {/* Butterfly Body & Smile */}
          <rect x="-11" y="-54" width="22" height="114" rx="11" fill="#1E293B" stroke="#FFFFFF" strokeWidth="3" />
          <circle cx="0" cy="-62" r="15" fill="#1E293B" stroke="#FFFFFF" strokeWidth="3" />
          <circle cx="-5" cy="-64" r="2.5" fill="#FFFFFF" />
          <circle cx="5" cy="-64" r="2.5" fill="#FFFFFF" />
          <path d="M-6 -56 Q0 -50 6 -56" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M-6 -75 Q-22 -96 -34 -92M6 -75 Q22 -96 34 -92" fill="none" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
        </g>
      </svg>
    );
  };

  return (
    <div className="space-y-5">
      {/* 5-Stage Visual Star Progress Tracker (No counting needed!) */}
      <div className="flex flex-wrap items-center justify-center gap-2.5 rounded-3xl bg-gradient-to-r from-orange-400 via-amber-400 to-rose-500 border-3 border-white px-5 py-2.5 shadow-[0_6px_0_rgba(180,83,9,0.4)] max-w-md mx-auto">
        <div className="flex items-center gap-2.5">
          {stages.map((st, idx) => {
            const done = idx < stageIdx || (idx === stageIdx && solved);
            const active = idx === stageIdx && !solved;
            return (
              <div
                key={st.id}
                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full border-3 border-white flex items-center justify-center transition-all ${
                  done
                    ? 'bg-gradient-to-b from-yellow-300 to-amber-500 scale-105 shadow-md'
                    : active
                    ? 'bg-white text-orange-600 scale-115 ring-3 ring-yellow-300 shadow-lg'
                    : 'bg-black/20 text-white/75'
                }`}
              >
                <Star
                  className={`w-5 h-5 ${
                    done
                      ? 'fill-amber-950 text-amber-950'
                      : active
                      ? 'fill-amber-300 text-orange-600'
                      : 'text-white/70'
                  }`}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Neutral Mystery Prompt Banner (NEVER reveals target color!) + Clue & Voice Buttons */}
      <div className="rounded-[28px] bg-gradient-to-r from-orange-500 via-amber-500 to-rose-500 border-4 border-white px-5 py-4 shadow-[0_8px_0_#C2410C,0_16px_26px_rgba(124,45,18,0.28)] flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-center sm:text-left">
          <div className="w-11 h-11 rounded-2xl bg-white/95 flex items-center justify-center shrink-0 shadow-md">
            <HelpCircle className="w-7 h-7 text-orange-600" />
          </div>
          <h3
            className="font-display font-black text-lg sm:text-2xl text-white leading-snug"
            style={{ textShadow: '0 2px 0 rgba(124,45,18,0.45)' }}
          >
            {stage.prompt}
          </h3>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleShowClue}
            className="pixar-btn-arcade px-4 py-3 rounded-2xl bg-gradient-to-b from-sky-300 to-cyan-500 border-2 border-white text-slate-950 font-display font-black text-sm sm:text-base shadow-[0_4px_0_#0369A1] flex items-center gap-1.5 cursor-pointer"
          >
            <Search className="w-4 h-4 sm:w-5 sm:h-5" />
            Ізді көр
          </button>
          <button
            type="button"
            onClick={handleListen}
            className="pixar-btn-arcade px-4 py-3 rounded-2xl bg-gradient-to-b from-yellow-300 to-amber-500 border-2 border-white text-amber-950 font-display font-black text-sm sm:text-base shadow-[0_4px_0_#B45309] flex items-center gap-1.5 cursor-pointer"
          >
            <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" />
            Тыңдау
          </button>
        </div>
      </div>

      {/* Big Interactive Pixar 3D Mystery Scene Frame */}
      <div
        className={`relative rounded-[32px] border-4 border-white overflow-hidden shadow-[0_10px_0_#0369A1,0_18px_32px_rgba(15,23,42,0.24)] transition-all duration-300 ${
          solved ? 'ring-6 ring-yellow-300 scale-[1.015]' : 'ring-3 ring-sky-300/80'
        }`}
      >
        <div className="aspect-[16/8] sm:aspect-[20/9] w-full">
          {renderPixarScene()}
        </div>
        <AnswerBurst3D active={solved} />
        {solved && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-2 px-5 py-2 rounded-full bg-emerald-500 border-3 border-white text-white font-display font-black text-base sm:text-lg shadow-xl pointer-events-none">
            <CheckCircle2 className="w-5 h-5" />
            <span>Дұрыс! {stage.targetColorName} түс табылды!</span>
            <Sparkles className="w-5 h-5 text-yellow-200" />
          </div>
        )}
      </div>

      {/* Bottom 3 Big Tactile Color Choice Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto">
        {stage.choices.map((choice) => {
          const isPickedSuccess = solved && choice.id === stage.targetColorId;
          const isPickedWrong = wrongChoiceId === choice.id;

          return (
            <button
              key={choice.id}
              type="button"
              disabled={locked}
              onClick={() => handlePickColor(choice)}
              className={`pixar-card-3d toy-gloss-3d p-5 rounded-[30px] border-4 border-white flex flex-col items-center justify-center gap-3 min-h-[155px] transition-all cursor-pointer ${
                isPickedSuccess
                  ? 'ring-5 ring-yellow-300 scale-105 shadow-[0_10px_0_#15803D]'
                  : isPickedWrong
                  ? 'scale-95 ring-4 ring-amber-200 opacity-85'
                  : 'ring-2 ring-white/60 hover:ring-yellow-300 shadow-[0_9px_0_rgba(15,23,42,0.28)]'
              }`}
              style={{
                background: `linear-gradient(155deg, ${choice.hex} 0%, ${choice.hex}DD 100%)`,
              }}
            >
              <div
                className="paint-orb-3d w-16 h-16 rounded-full border-4 border-white"
                style={{ backgroundColor: choice.hex }}
              />
              <span
                className="font-display font-black text-xl sm:text-2xl text-white"
                style={{ textShadow: '0 2px 0 rgba(15,23,42,0.45)' }}
              >
                {choice.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
