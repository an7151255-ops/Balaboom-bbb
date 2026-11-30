import React, { useEffect, useRef, useState } from 'react';
import { ActivityDefinition, VisualItem } from '../../types';
import { audioManager } from '../../utils/audioManager';
import { KazakhIllustration } from '../icons/KazakhIllustration';
import { AnswerBurst3D } from './AnswerBurst3D';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpFromLine,
  Check,
  Eye,
  HelpCircle,
  Maximize2,
  Minimize2,
  Search,
  Sparkles,
  Star,
  Volume2,
} from 'lucide-react';

interface DiscoveryAndMathEngineProps {
  activity: ActivityDefinition;
  isAge2: boolean;
  isInclusive: boolean;
  inclusiveObjectCount: number;
  calmMode: boolean;
  onSuccess: (msg: string) => void;
  onRetry: (msg: string) => void;
  onTapSound: () => void;
}

const PIXAR_CARD_PALETTE = [
  'from-sky-500 via-cyan-500 to-blue-600 shadow-[0_9px_0_#0369A1]',
  'from-orange-500 via-amber-500 to-rose-500 shadow-[0_9px_0_#C2410C]',
  'from-violet-500 via-purple-600 to-indigo-600 shadow-[0_9px_0_#5B21B6]',
  'from-emerald-500 via-green-500 to-teal-600 shadow-[0_9px_0_#15803D]',
  'from-rose-500 via-pink-500 to-fuchsia-600 shadow-[0_9px_0_#9D174D]',
  'from-indigo-500 via-blue-600 to-cyan-600 shadow-[0_9px_0_#1E3A8A]',
];

export const DiscoveryAndMathEngine: React.FC<DiscoveryAndMathEngineProps> = ({
  activity,
  isAge2,
  isInclusive,
  inclusiveObjectCount,
  calmMode,
  onSuccess,
  onRetry,
  onTapSound,
}) => {
  const [foundIds, setFoundIds] = useState<string[]>([]);
  const [orderedIds, setOrderedIds] = useState<string[]>([]);
  const [memoryPhase, setMemoryPhase] = useState<'preview' | 'hidden'>('preview');
  const [burstItemId, setBurstItemId] = useState<string | null>(null);
  const [winPending, setWinPending] = useState(false);
  const [soundRoundIdx, setSoundRoundIdx] = useState(0);
  const [roundSolvedMsg, setRoundSolvedMsg] = useState<string | null>(null);
  const [isSoundPlaying, setIsSoundPlaying] = useState(false);
  const [followPos, setFollowPos] = useState({ x: 50, y: 50 });
  const animRef = useRef<number>(0);
  const soundTimerRef = useRef<number | null>(null);
  const roundAdvanceRef = useRef<number | null>(null);

  const mountedRef = useRef(true);
  const labWinSeqRef = useRef(0);
  const isLabWorld = activity.worldId === 'lab';

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      labWinSeqRef.current += 1;
    };
  }, []);

  useEffect(() => {
    labWinSeqRef.current += 1;
    setFoundIds([]);
    setOrderedIds([]);
    setMemoryPhase('preview');
    setBurstItemId(null);
    setWinPending(false);
    setSoundRoundIdx(0);
    setRoundSolvedMsg(null);
    setIsSoundPlaying(false);
    return () => {
      if (soundTimerRef.current !== null) window.clearTimeout(soundTimerRef.current);
      if (roundAdvanceRef.current !== null) window.clearTimeout(roundAdvanceRef.current);
      audioManager.stopObjectSound();
    };
  }, [activity.id]);

  const completeLabActivityWithPraise = () => {
    const seq = ++labWinSeqRef.current;
    setWinPending(true);
    audioManager.playObjectSound('labSparkle', calmMode || isInclusive);
    window.setTimeout(() => {
      if (!mountedRef.current || labWinSeqRef.current !== seq) return;
      onSuccess(activity.successFeedback);
    }, 480);
  };

  useEffect(() => {
    if (activity.engine !== 'calm-follow') return;
    const start = performance.now();
    const speed = calmMode || isInclusive ? 0.52 : 0.9;
    const loop = (now: number) => {
      const t = ((now - start) / 1000) * speed;
      const x = 50 + Math.sin(t * 1.1) * 32;
      const y = 50 + Math.cos(t * 0.85) * 24;
      setFollowPos({ x, y });
      animRef.current = requestAnimationFrame(loop);
    };
    animRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animRef.current);
  }, [activity.engine, calmMode, isInclusive]);

  const soundRounds = activity.engine === 'sound-match' ? activity.soundRounds : undefined;
  const activeRound =
    soundRounds && soundRounds.length > 0
      ? soundRounds[Math.min(soundRoundIdx, soundRounds.length - 1)]
      : undefined;

  const triggerObjectSound = (soundType: string) => {
    if (soundTimerRef.current !== null) {
      window.clearTimeout(soundTimerRef.current);
      soundTimerRef.current = null;
    }
    const durMs = audioManager.playObjectSound(soundType, calmMode || isInclusive);
    setIsSoundPlaying(true);
    soundTimerRef.current = window.setTimeout(() => {
      setIsSoundPlaying(false);
      soundTimerRef.current = null;
    }, Math.max(700, durMs || 1200));
  };

  useEffect(() => {
    if (activity.engine !== 'sound-match') return;
    const st = activeRound?.soundType || activity.targetPromptItem?.soundType;
    if (!st) return;
    const delay = soundRoundIdx === 0 ? 550 : 320;
    const t = window.setTimeout(() => {
      triggerObjectSound(st);
    }, delay);
    return () => {
      window.clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activity.id, activity.engine, soundRoundIdx]);

  const getVisibleItems = (rawItems: VisualItem[] = []): VisualItem[] => {
    if (!isInclusive) return rawItems;
    const limit = Math.max(1, inclusiveObjectCount);
    if (rawItems.length <= limit) return rawItems;
    const correctSet = new Set(activity.correctIds || []);
    const mustKeep = rawItems.filter((i) => correctSet.has(i.id));
    const others = rawItems.filter((i) => !correctSet.has(i.id));
    return [...mustKeep, ...others].slice(0, Math.max(limit, mustKeep.length));
  };

  // 1. CALM-FOLLOW ENGINE (Calm 3D Sensory Sky & Bubbles)
  if (activity.engine === 'calm-follow') {
    const target = activity.items?.[0];
    if (!target) return null;
    return (
      <div className="glass-stage-3d relative w-full h-76 sm:h-88 rounded-[30px] bg-gradient-to-b from-teal-700 via-teal-500 to-emerald-500 border-4 border-white ring-2 ring-teal-300 overflow-hidden">
        <span className="absolute left-[14%] top-[24%] w-16 h-16 rounded-full bg-white/15 border border-white/35 pointer-events-none" />
        <span className="absolute right-[18%] top-[20%] w-20 h-20 rounded-full bg-teal-200/15 border border-white/30 pointer-events-none" />
        <span className="absolute left-[26%] bottom-[16%] w-12 h-12 rounded-full bg-purple-200/20 border border-white/30 pointer-events-none" />
        <span className="absolute right-[24%] bottom-[20%] w-14 h-14 rounded-full bg-pink-200/20 border border-white/30 pointer-events-none" />

        <button
          disabled={winPending}
          onClick={() => {
            if (winPending) return;
            onTapSound();
            setWinPending(true);
            setBurstItemId(target.id);
            setTimeout(() => onSuccess(activity.successFeedback), 380);
          }}
          style={{ left: `${followPos.x}%`, top: `${followPos.y}%` }}
          className="toy-gloss-3d absolute -translate-x-1/2 -translate-y-1/2 p-5 rounded-full bg-gradient-to-b from-amber-200 to-amber-400 border-4 border-white ring-8 ring-teal-200/50 shadow-2xl hover:scale-110 active:scale-95 transition-transform cursor-pointer"
          aria-label={target.label}
        >
          <AnswerBurst3D active={burstItemId === target.id} />
          <KazakhIllustration name={target.icon} color={target.color} sizePx={isAge2 ? 98 : 86} />
        </button>
      </div>
    );
  }

  // 2. COMPARE-MEASURE ENGINE
  if (activity.engine === 'compare-measure' && activity.comparePrompt) {
    const cp = activity.comparePrompt;
    const isHeavyMode = cp.mode === 'heavy-light';
    const targetItem = cp.correctSide === 'left' ? cp.leftItem : cp.rightItem;
    const otherItem = cp.correctSide === 'left' ? cp.rightItem : cp.leftItem;

    const handleSidePick = (side: 'left' | 'right') => {
      if (winPending) return;
      onTapSound();
      if (side === cp.correctSide) {
        setWinPending(true);
        setBurstItemId(side);
        setTimeout(() => onSuccess(`${activity.successFeedback} ${cp.reason}`), 380);
      } else {
        onRetry(activity.retryFeedback);
      }
    };

    const getSizePx = (item: VisualItem) => {
      if (item.size === 'lg') return 108;
      if (item.size === 'sm') return 56;
      return 84;
    };

    const renderCompareVisualGoal = () => {
      if (cp.mode === 'big-small') {
        const wantBig = targetItem.size === 'lg' || otherItem.size === 'sm';
        return (
          <div className="flex items-center justify-center gap-4 rounded-3xl bg-gradient-to-r from-violet-600 to-fuchsia-600 border-3 border-white px-5 py-3 max-w-md mx-auto shadow-md text-white">
            <div className="flex items-end gap-2">
              <div
                className={`rounded-xl flex items-center justify-center p-1.5 ${
                  wantBig
                    ? 'bg-emerald-400 border-2 border-white scale-105'
                    : 'bg-white/25 border border-white/40 opacity-55'
                }`}
              >
                <Maximize2 className="w-7 h-7 text-white" />
              </div>
              <div
                className={`rounded-xl flex items-center justify-center p-1 ${
                  !wantBig
                    ? 'bg-emerald-400 border-2 border-white scale-105'
                    : 'bg-white/25 border border-white/40 opacity-55'
                }`}
              >
                <Minimize2 className="w-5 h-5 text-white" />
              </div>
            </div>
            <span className="font-display font-black text-lg">
              {wantBig ? 'Үлкенін тап!' : 'Кішкентайын тап!'}
            </span>
          </div>
        );
      }

      if (cp.mode === 'tall-short') {
        const wantTall = targetItem.size === 'lg';
        return (
          <div className="flex items-center justify-center gap-4 rounded-3xl bg-gradient-to-r from-emerald-500 to-green-600 border-3 border-white px-5 py-3 max-w-md mx-auto shadow-md text-white">
            <div className="flex items-end gap-2 h-10">
              <span
                className={`w-4 rounded-t-md ${
                  wantTall ? 'h-10 bg-amber-300' : 'h-10 bg-white/30'
                }`}
              />
              <span
                className={`w-4 rounded-t-md ${
                  !wantTall ? 'h-5 bg-amber-300' : 'h-5 bg-white/30'
                }`}
              />
            </div>
            <ArrowUpFromLine className="w-5 h-5 text-amber-200" />
            <span className="font-display font-black text-lg">
              {wantTall ? 'Биігін тап!' : 'Аласасын тап!'}
            </span>
          </div>
        );
      }

      if (cp.mode === 'one-many' || cp.mode === 'more-less') {
        const targetCount = targetItem.count ?? 1;
        const otherCount = otherItem.count ?? 1;
        const wantMany = targetCount > otherCount;
        return (
          <div className="flex items-center justify-center gap-4 rounded-3xl bg-gradient-to-r from-amber-500 to-orange-600 border-3 border-white px-5 py-3 max-w-md mx-auto shadow-md text-white">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border-2 border-amber-300">
              {Array.from({ length: wantMany ? 4 : 1 }).map((_, idx) => (
                <span
                  key={idx}
                  className="w-3.5 h-3.5 rounded-full bg-orange-500 inline-block"
                />
              ))}
            </div>
            <span className="font-display font-black text-lg">
              {wantMany ? 'Көбін тап!' : 'Біреуін (азын) тап!'}
            </span>
          </div>
        );
      }

      if (cp.mode === 'heavy-light') {
        return (
          <div className="flex items-center justify-center gap-3 rounded-3xl bg-gradient-to-r from-sky-500 to-blue-600 border-3 border-white px-5 py-3 max-w-md mx-auto shadow-md text-white">
            <ArrowDown className="w-6 h-6 text-amber-300" />
            <span className="font-display font-black text-lg">
              Қайсысы ауыр? (Төмен түскенін тап)
            </span>
          </div>
        );
      }

      return null;
    };

    return (
      <div className="space-y-5">
        {renderCompareVisualGoal()}

        {isHeavyMode && (
          <div className="mx-auto max-w-md flex flex-col items-center pt-1">
            <div className="relative w-72 flex items-center justify-between">
              <div
                className={`transition-transform ${
                  cp.correctSide === 'left' ? 'translate-y-4' : '-translate-y-2'
                }`}
              >
                {cp.correctSide === 'left' && (
                  <ArrowDown className="w-6 h-6 text-amber-600 mx-auto mb-0.5" />
                )}
              </div>
              <div
                className={`transition-transform ${
                  cp.correctSide === 'right' ? 'translate-y-4' : '-translate-y-2'
                }`}
              >
                {cp.correctSide === 'right' && (
                  <ArrowDown className="w-6 h-6 text-amber-600 mx-auto mb-0.5" />
                )}
              </div>
            </div>
            <div
              className="w-72 h-3.5 rounded-full bg-gradient-to-r from-slate-600 via-slate-800 to-slate-600 shadow-md transition-transform"
              style={{
                transform: cp.correctSide === 'right' ? 'rotate(10deg)' : 'rotate(-10deg)',
              }}
            />
            <div className="w-0 h-0 border-l-[18px] border-r-[18px] border-b-[26px] border-l-transparent border-r-transparent border-b-amber-500" />
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-2xl mx-auto">
          {(['left', 'right'] as const).map((side, idx) => {
            const item = side === 'left' ? cp.leftItem : cp.rightItem;
            return (
              <button
                key={side}
                disabled={winPending}
                onClick={() => handleSidePick(side)}
                className={`pixar-card-3d toy-gloss-3d p-6 rounded-[30px] border-4 border-white bg-gradient-to-br ${
                  PIXAR_CARD_PALETTE[idx % PIXAR_CARD_PALETTE.length]
                } ring-2 ring-white/50 hover:ring-amber-300 flex flex-col items-center justify-center gap-3 min-h-[210px] cursor-pointer`}
              >
                <AnswerBurst3D active={burstItemId === side} />
                <div className="w-32 h-32 rounded-3xl bg-white/95 shadow-inner flex items-center justify-center">
                  <KazakhIllustration
                    name={item.icon}
                    color={item.color}
                    count={item.count}
                    sizePx={getSizePx(item)}
                  />
                </div>
                <span
                  className="font-display font-black text-xl text-white"
                  style={{ textShadow: '0 2px 0 rgba(15,23,42,0.35)' }}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // 3. SIZE-ORDER ENGINE
  if (activity.engine === 'size-order') {
    const items = activity.items || [];
    const expectedOrder = activity.correctIds || [];

    const handlePickSize = (item: VisualItem) => {
      if (orderedIds.includes(item.id) || winPending) return;
      onTapSound();
      const nextIdx = orderedIds.length;
      if (expectedOrder[nextIdx] === item.id) {
        const next = [...orderedIds, item.id];
        setOrderedIds(next);
        setBurstItemId(item.id);
        if (next.length === expectedOrder.length) {
          setWinPending(true);
          setTimeout(() => onSuccess(activity.successFeedback), 400);
        } else {
          setTimeout(() => setBurstItemId(null), 650);
        }
      } else {
        onRetry(activity.retryFeedback);
      }
    };

    return (
      <div className="space-y-6">
        <div className="glass-stage-3d rounded-[30px] bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 border-4 border-white p-4 flex flex-wrap items-center justify-center gap-2 sm:gap-3 min-h-[144px]">
          {expectedOrder.map((expId, idx) => {
            const pickedId = orderedIds[idx];
            const pickedItem = items.find((i) => i.id === pickedId);
            const expectedItem = items.find((i) => i.id === expId);
            const isNextSlot = idx === orderedIds.length;
            const ghostSize =
              expectedItem?.size === 'sm' ? 38 : expectedItem?.size === 'md' ? 58 : 80;

            return (
              <React.Fragment key={expId}>
                <div
                  className={`toy-gloss-3d relative w-28 h-28 rounded-2xl border-3 flex flex-col items-center justify-center transition-all shadow-md ${
                    pickedItem
                      ? 'bg-emerald-50 border-emerald-400'
                      : isNextSlot
                      ? 'bg-white border-amber-400 border-dashed ring-4 ring-amber-300/80'
                      : 'bg-white/85 border-violet-200 border-dashed'
                  }`}
                >
                  <span className="absolute top-1.5 left-2 text-xs font-display font-black text-violet-700">
                    {idx + 1}
                  </span>
                  {pickedItem ? (
                    <KazakhIllustration
                      name={pickedItem.icon}
                      color={pickedItem.color}
                      sizePx={
                        pickedItem.size === 'sm' ? 42 : pickedItem.size === 'md' ? 62 : 82
                      }
                    />
                  ) : expectedItem ? (
                    <div className="opacity-30 grayscale pointer-events-none">
                      <KazakhIllustration
                        name={expectedItem.icon}
                        color={expectedItem.color}
                        sizePx={ghostSize}
                      />
                    </div>
                  ) : (
                    <span className="font-display font-bold text-2xl text-violet-400">
                      {idx + 1}
                    </span>
                  )}
                </div>
                {idx < expectedOrder.length - 1 && (
                  <ArrowRight className="w-5 h-5 text-amber-300 shrink-0" />
                )}
              </React.Fragment>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {items.map((item, idx) => {
            const already = orderedIds.includes(item.id);
            const sz = item.size === 'sm' ? 48 : item.size === 'md' ? 68 : 88;
            return (
              <button
                key={item.id}
                disabled={already || winPending}
                onClick={() => handlePickSize(item)}
                className={`pixar-card-3d toy-gloss-3d p-5 rounded-[30px] border-4 border-white flex flex-col items-center justify-center gap-2 min-h-[168px] cursor-pointer ${
                  already
                    ? 'bg-slate-200 opacity-40 cursor-default'
                    : `bg-gradient-to-br ${PIXAR_CARD_PALETTE[idx % PIXAR_CARD_PALETTE.length]} ring-2 ring-white/50 hover:ring-amber-300`
                }`}
              >
                <AnswerBurst3D active={burstItemId === item.id} />
                <div className="w-24 h-24 rounded-2xl bg-white/95 shadow-inner flex items-center justify-center">
                  <KazakhIllustration name={item.icon} color={item.color} sizePx={sz} />
                </div>
                <span
                  className="font-display font-black text-base text-white"
                  style={{ textShadow: '0 1.5px 0 rgba(15,23,42,0.35)' }}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // 4. MEMORY-HIDDEN ENGINE
  if (activity.engine === 'memory-hidden') {
    const items = getVisibleItems(activity.items);
    const target = activity.targetPromptItem;

    return (
      <div className="space-y-5">
        {target && (
          <div className="flex items-center justify-center gap-3 rounded-3xl px-5 py-3 shadow-md bg-gradient-to-r from-sky-500 via-cyan-600 to-indigo-600 border-3 border-white text-white">
            <div className="animate-gentle-float p-1.5 rounded-2xl bg-white/95 shadow-inner">
              <KazakhIllustration name={target.icon} color={target.color} sizePx={54} />
            </div>
            <span className="font-display font-black text-lg">
              {memoryPhase === 'preview'
                ? `Есте сақта: «${target.label}» қай орында тұр?`
                : `Қане тап: «${target.label}» қай қораптың артында?`}
            </span>
          </div>
        )}

        <div
          className={`grid gap-4 max-w-2xl mx-auto ${
            items.length <= 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-3'
          }`}
        >
          {items.map((item, idx) => {
            const isCorrect = activity.correctIds?.includes(item.id);
            const revealed = memoryPhase === 'preview' || foundIds.includes(item.id);

            return (
              <button
                key={item.id}
                disabled={winPending}
                onClick={() => {
                  if (memoryPhase === 'preview' || winPending) return;
                  if (isCorrect) {
                    setFoundIds([item.id]);
                    setBurstItemId(item.id);
                    if (isLabWorld) {
                      completeLabActivityWithPraise();
                    } else {
                      onTapSound();
                      setWinPending(true);
                      setTimeout(() => {
                        onSuccess(activity.successFeedback);
                      }, 380);
                    }
                  } else {
                    if (!isLabWorld) onTapSound();
                    onRetry(activity.retryFeedback);
                  }
                }}
                className={`pixar-card-3d toy-gloss-3d p-5 rounded-[30px] border-4 border-white flex flex-col items-center justify-center gap-3 min-h-[192px] transition-all ${
                  memoryPhase === 'preview'
                    ? isCorrect
                      ? 'bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 ring-4 ring-amber-200 shadow-[0_9px_0_#C2410C] cursor-default'
                      : `bg-gradient-to-br ${PIXAR_CARD_PALETTE[idx % PIXAR_CARD_PALETTE.length]} ring-2 ring-white/50 cursor-default`
                    : revealed
                    ? 'bg-gradient-to-b from-emerald-400 to-green-600 ring-4 ring-yellow-300 shadow-[0_9px_0_#15803D] scale-[1.03]'
                    : 'bg-gradient-to-b from-indigo-500 via-blue-600 to-cyan-600 ring-3 ring-cyan-200 text-white shadow-[0_9px_0_#1D4ED8,0_16px_26px_rgba(30,58,138,0.3)] cursor-pointer'
                }`}
              >
                <AnswerBurst3D active={burstItemId === item.id} />
                {revealed ? (
                  <>
                    <div className="animate-gentle-float w-24 h-24 rounded-2xl bg-white/95 shadow-inner flex items-center justify-center">
                      <KazakhIllustration name={item.icon} color={item.color} sizePx={78} />
                    </div>
                    <span
                      className="font-display font-black text-lg text-white"
                      style={{ textShadow: '0 1.5px 0 rgba(15,23,42,0.35)' }}
                    >
                      {item.label}
                    </span>
                  </>
                ) : (
                  <>
                    <div className="animate-gentle-float">
                      <KazakhIllustration name="chest" color="#F59E0B" sizePx={82} />
                    </div>
                    <span className="font-display font-black text-xl text-white drop-shadow-sm">
                      {idx + 1}-қорап
                    </span>
                  </>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex justify-center">
          {memoryPhase === 'preview' ? (
            <button
              onClick={() => {
                if (isLabWorld) {
                  audioManager.playObjectSound('labHide', calmMode || isInclusive);
                } else {
                  onTapSound();
                }
                setMemoryPhase('hidden');
              }}
              className="pixar-btn-arcade bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 border-3 border-white text-amber-950 shadow-[0_7px_0_#B45309] px-8 py-4 rounded-3xl font-display font-black text-lg cursor-pointer"
            >
              Есте сақтадым! Жасыр
            </button>
          ) : (
            <button
              onClick={() => {
                if (winPending) return;
                if (isLabWorld) {
                  audioManager.playObjectSound('labReveal', calmMode || isInclusive);
                } else {
                  onTapSound();
                }
                setMemoryPhase('preview');
              }}
              className="pixar-btn-arcade px-6 py-3 rounded-2xl bg-gradient-to-b from-sky-400 to-blue-600 border-3 border-white text-white font-display font-extrabold shadow-[0_5px_0_#1D4ED8] flex items-center gap-2 cursor-pointer"
            >
              <Eye className="w-5 h-5" />
              Қайта қарап алу
            </button>
          )}
        </div>
      </div>
    );
  }

  // 5. TAP-TARGET, SOUND-MATCH, COUNT-MATCH, DIFFERENCE-FIND
  const items = activeRound ? getVisibleItems(activeRound.items) : getVisibleItems(activity.items);
  const explicitTarget = activeRound
    ? {
        id: activeRound.id,
        label: activeRound.prompt,
        icon: 'soundWave',
        soundType: activeRound.soundType,
      }
    : activity.targetPromptItem;
  const correctIds = activeRound ? [activeRound.correctId] : activity.correctIds || [];

  const isSunRainRiddle = activity.id === 'nature_3_07';
  const autoTargetItem =
    !explicitTarget &&
    activity.engine === 'tap-target' &&
    !isSunRainRiddle &&
    correctIds.length === 1 &&
    items.length > 1
      ? items.find((i) => i.id === correctIds[0])
      : undefined;

  const hasMixedSizes = items.some((i) => i.size === 'sm') && items.some((i) => i.size === 'lg');

  const getTargetCount = (t: VisualItem): number | null => {
    if (t.count && t.count > 0) return t.count;
    const match = /^number(\d+)$/.exec(t.icon);
    if (match) return Number(match[1]);
    return null;
  };

  const SOUNDABLE_ICONS = new Set([
    'cat',
    'dog',
    'cow',
    'duck',
    'frog',
    'bird',
    'sheep',
    'horse',
    'rain',
    'wind',
  ]);

  const handleCardTap = (item: VisualItem) => {
    if (winPending || roundSolvedMsg) return;
    const isSoundable = SOUNDABLE_ICONS.has(item.icon);

    if (activeRound && soundRounds) {
      if (item.id === activeRound.correctId) {
        onTapSound();
        audioManager.stopObjectSound();
        setIsSoundPlaying(false);
        setFoundIds([item.id]);
        setBurstItemId(item.id);
        setRoundSolvedMsg(activeRound.roundSuccessFeedback);
        const isLastRound = soundRoundIdx >= soundRounds.length - 1;
        if (isLastRound) {
          setWinPending(true);
          roundAdvanceRef.current = window.setTimeout(
            () => onSuccess(activity.successFeedback),
            900
          );
        } else {
          void audioManager.playGameCue(activity.id, 'correct');
          roundAdvanceRef.current = window.setTimeout(() => {
            setFoundIds([]);
            setBurstItemId(null);
            setRoundSolvedMsg(null);
            setSoundRoundIdx((r) => r + 1);
          }, 1350);
        }
      } else {
        if (isSoundable) {
          triggerObjectSound(item.icon);
        } else {
          onTapSound();
        }
        onRetry(activeRound.roundRetryFeedback);
      }
      return;
    }

    if (isSoundable) {
      audioManager.playObjectSound(item.icon, calmMode || isInclusive);
    } else if (!isLabWorld) {
      onTapSound();
    }

    if (correctIds.includes(item.id)) {
      setBurstItemId(item.id);
      if (correctIds.length > 1) {
        const next = foundIds.includes(item.id) ? foundIds : [...foundIds, item.id];
        setFoundIds(next);
        if (next.length >= correctIds.length) {
          if (isLabWorld) {
            completeLabActivityWithPraise();
          } else {
            setWinPending(true);
            setTimeout(() => onSuccess(activity.successFeedback), isSoundable ? 560 : 380);
          }
        } else {
          if (isLabWorld) onTapSound();
          setTimeout(() => setBurstItemId(null), 700);
        }
      } else {
        setFoundIds([item.id]);
        if (isLabWorld) {
          completeLabActivityWithPraise();
        } else {
          setWinPending(true);
          setTimeout(() => onSuccess(activity.successFeedback), isSoundable ? 560 : 380);
        }
      }
    } else {
      onRetry(activity.retryFeedback);
    }
  };

  return (
    <div className="space-y-5">
      {soundRounds && soundRounds.length > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-3 max-w-2xl mx-auto px-2">
          <span className="font-display font-black text-base sm:text-lg text-slate-900 tabular-nums">
            {soundRoundIdx + 1}-айналым / {soundRounds.length}
          </span>
          <div className="flex items-center gap-2">
            {soundRounds.map((sr, idx) => {
              const done = idx < soundRoundIdx || (idx === soundRoundIdx && !!roundSolvedMsg);
              const active = idx === soundRoundIdx && !roundSolvedMsg;
              return (
                <div
                  key={sr.id}
                  className={`w-10 h-10 rounded-2xl border-2 font-display font-black text-base flex items-center justify-center transition-all ${
                    done
                      ? 'bg-emerald-500 border-white text-white shadow-[0_3px_0_#15803D]'
                      : active
                      ? 'bg-amber-400 border-white text-amber-950 scale-110 shadow-[0_3px_0_#B45309]'
                      : 'bg-white/85 border-slate-300 text-slate-500'
                  }`}
                >
                  {done ? <Check className="w-5 h-5 stroke-[3]" /> : idx + 1}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {explicitTarget && (
        <div
          onClick={() => {
            if (activity.engine === 'sound-match' && explicitTarget.soundType) {
              triggerObjectSound(explicitTarget.soundType);
            }
          }}
          className={`flex flex-wrap items-center justify-center gap-4 rounded-3xl px-6 py-4 shadow-md max-w-2xl mx-auto bg-gradient-to-r from-sky-500 via-cyan-600 to-indigo-600 border-3 border-white text-white ${
            activity.engine === 'sound-match' ? 'cursor-pointer hover:brightness-105' : ''
          }`}
        >
          <div
            className={`p-2 rounded-2xl bg-white border-2 border-cyan-200 shadow-sm transition-transform ${
              isSoundPlaying ? 'scale-105 ring-4 ring-amber-300' : ''
            }`}
          >
            <KazakhIllustration
              name={explicitTarget.icon}
              color={explicitTarget.color}
              sizePx={68}
            />
          </div>
          <div className="flex flex-col items-center sm:items-start gap-2 text-center sm:text-left">
            <span className="font-display font-black text-lg sm:text-xl text-white">
              {explicitTarget.label}
            </span>

            {activity.engine === 'count-match' &&
              (() => {
                const cnt = getTargetCount(explicitTarget);
                if (!cnt) return null;
                return (
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-amber-300 border-2 border-white">
                    {Array.from({ length: cnt }).map((_, idx) => (
                      <span
                        key={idx}
                        className="w-4 h-4 rounded-full bg-amber-950 border border-white inline-block"
                      />
                    ))}
                  </div>
                );
              })()}

            {activity.engine === 'sound-match' && explicitTarget.soundType && (
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    triggerObjectSound(explicitTarget.soundType!);
                  }}
                  className="pixar-btn-arcade px-6 py-3 rounded-2xl bg-gradient-to-b from-amber-300 to-orange-500 border-2 border-white text-amber-950 font-display font-black text-base shadow-[0_5px_0_#B45309] flex items-center gap-2 cursor-pointer"
                >
                  <Volume2 className="w-6 h-6" />
                  {isSoundPlaying ? 'Тыңдалуда...' : 'Дыбысты тыңда'}
                </button>
                {isSoundPlaying && (
                  <div className="flex items-end gap-1 h-8 px-2" aria-hidden="true">
                    <span className="w-1.5 h-4 rounded-full bg-amber-300 animate-pulse" />
                    <span className="w-1.5 h-7 rounded-full bg-white animate-pulse" />
                    <span className="w-1.5 h-5 rounded-full bg-amber-200 animate-pulse" />
                    <span className="w-1.5 h-8 rounded-full bg-white animate-pulse" />
                    <span className="w-1.5 h-4 rounded-full bg-amber-300 animate-pulse" />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {roundSolvedMsg && (
        <div className="max-w-xl mx-auto rounded-2xl bg-emerald-500 border-3 border-white px-5 py-3 text-center font-display font-black text-white text-base sm:text-lg shadow-lg flex items-center justify-center gap-2">
          <Sparkles className="w-5 h-5 text-yellow-200 shrink-0" />
          <span>{roundSolvedMsg}</span>
        </div>
      )}

      {autoTargetItem && (
        <div className="flex items-center justify-center gap-4 rounded-3xl px-6 py-3.5 shadow-md max-w-lg mx-auto bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 border-3 border-white text-white">
          <div className="p-2.5 rounded-2xl bg-white border-2 border-amber-200 shadow-inner flex items-center justify-center min-w-[84px] min-h-[84px]">
            <KazakhIllustration
              name={autoTargetItem.icon}
              color={autoTargetItem.color}
              sizePx={
                hasMixedSizes ? (autoTargetItem.size === 'sm' ? 42 : 76) : 68
              }
            />
          </div>
          <div className="flex flex-col items-start">
            <span className="text-xs font-display font-black tracking-wide text-amber-100">
              Мынаны тап!
            </span>
            <span className="font-display font-black text-xl text-white">
              {autoTargetItem.label}
            </span>
          </div>
        </div>
      )}

      {isSunRainRiddle && (
        <div className="flex items-center justify-center gap-3 rounded-3xl bg-gradient-to-r from-sky-500 to-cyan-600 border-3 border-white px-6 py-3.5 shadow-md max-w-lg mx-auto">
          <KazakhIllustration name="sun" color="#FDD835" sizePx={56} />
          <span className="font-display font-black text-3xl text-white">+</span>
          <KazakhIllustration name="rain" color="#1976D2" sizePx={56} />
          <span className="font-display font-black text-3xl text-white">=</span>
          <div className="w-14 h-14 rounded-2xl bg-white border-3 border-dashed border-amber-400 flex items-center justify-center font-display font-black text-3xl text-amber-500">
            ?
          </div>
        </div>
      )}

      {correctIds.length > 1 && (
        <div className="flex items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-600 border-2 border-white px-5 py-2.5 max-w-md mx-auto shadow-md">
          {correctIds.map((cid, idx) => {
            const lit = idx < foundIds.length;
            return (
              <Star
                key={cid}
                className={`w-8 h-8 transition-all ${
                  lit
                    ? 'text-amber-300 fill-amber-300 scale-110'
                    : 'text-white/40 fill-white/15'
                }`}
              />
            );
          })}
          <span className="font-display font-black text-base text-white ml-1">
            {foundIds.length} / {correctIds.length}
          </span>
        </div>
      )}

      {activity.engine === 'difference-find' && (
        <div className="flex items-center justify-center gap-3 rounded-3xl px-6 py-3 max-w-xl mx-auto bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 border-3 border-white text-white shadow-md">
          <Search className="w-6 h-6 text-amber-300 shrink-0" />
          <span className="font-display font-black text-lg sm:text-xl text-center">
            {activity.instruction}
          </span>
        </div>
      )}

      {/* Vibrant Saturated 3D Pixar Choice Grid */}
      <div
        className={`grid gap-5 mx-auto ${
          items.length === 1
            ? 'grid-cols-1 max-w-sm'
            : items.length === 2
            ? 'grid-cols-1 sm:grid-cols-2 max-w-2xl'
            : items.length === 4
            ? 'grid-cols-2 sm:grid-cols-2 max-w-3xl'
            : 'grid-cols-2 sm:grid-cols-3 max-w-3xl'
        }`}
      >
        {items.map((item, idx) => {
          const isPickedCorrect = foundIds.includes(item.id);
          const sz =
            item.size === 'sm'
              ? 58
              : activity.engine === 'difference-find'
              ? 104
              : isAge2
              ? 86
              : 76;
          return (
            <button
              key={item.id}
              disabled={winPending}
              onClick={() => handleCardTap(item)}
              className={`pixar-card-3d toy-gloss-3d p-5 rounded-[32px] border-4 border-white flex flex-col items-center justify-center gap-3.5 min-h-[225px] transition-all cursor-pointer ${
                isPickedCorrect
                  ? 'bg-gradient-to-b from-emerald-400 to-green-600 ring-4 ring-yellow-300 shadow-[0_9px_0_#15803D] scale-[1.04]'
                  : `bg-gradient-to-br ${PIXAR_CARD_PALETTE[idx % PIXAR_CARD_PALETTE.length]} ring-2 ring-white/50 hover:ring-amber-300`
              }`}
            >
              <AnswerBurst3D active={burstItemId === item.id} />
              <div
                className={`animate-gentle-float rounded-[28px] bg-white/95 shadow-inner flex items-center justify-center ${
                  activity.engine === 'difference-find'
                    ? 'w-32 h-32 sm:w-36 sm:h-36'
                    : 'w-28 h-28'
                }`}
              >
                <KazakhIllustration
                  name={item.icon}
                  color={item.color}
                  count={item.count}
                  sizePx={sz}
                />
              </div>
              <span
                className="font-display font-black text-xl sm:text-2xl text-white"
                style={{ textShadow: '0 2px 0 rgba(15,23,42,0.35)' }}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
