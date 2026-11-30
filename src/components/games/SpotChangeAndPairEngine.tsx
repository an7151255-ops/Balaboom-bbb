import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityDefinition, VisualItem } from '../../types';
import { audioManager } from '../../utils/audioManager';
import { KazakhIllustration } from '../icons/KazakhIllustration';
import { AnswerBurst3D } from './AnswerBurst3D';
import { Check, Eye, HelpCircle, Sparkles } from 'lucide-react';

interface SpotChangeAndPairEngineProps {
  activity: ActivityDefinition;
  isAge2: boolean;
  isInclusive: boolean;
  onSuccess: (msg: string) => void;
  onRetry: (msg: string) => void;
  onTapSound: () => void;
}

const TILE_GRADIENTS = [
  'from-sky-500 via-cyan-500 to-blue-600 shadow-[0_9px_0_#0369A1]',
  'from-orange-500 via-amber-500 to-rose-500 shadow-[0_9px_0_#C2410C]',
  'from-violet-500 via-purple-600 to-indigo-600 shadow-[0_9px_0_#5B21B6]',
  'from-emerald-500 via-green-500 to-teal-600 shadow-[0_9px_0_#0F766E]',
  'from-rose-500 via-pink-500 to-fuchsia-600 shadow-[0_9px_0_#9D174D]',
  'from-indigo-500 via-blue-600 to-cyan-600 shadow-[0_9px_0_#1E3A8A]',
];

export const SpotChangeAndPairEngine: React.FC<SpotChangeAndPairEngineProps> = ({
  activity,
  isAge2,
  isInclusive,
  onSuccess,
  onRetry,
  onTapSound,
}) => {
  const [spotPhase, setSpotPhase] = useState<'observe' | 'find'>('observe');
  const [spotBurstIdx, setSpotBurstIdx] = useState<number | null>(null);
  const [choiceBurstId, setChoiceBurstId] = useState<string | null>(null);
  const [spotLocked, setSpotLocked] = useState(false);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [flipPreview, setFlipPreview] = useState(true);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [pathStepIdx, setPathStepIdx] = useState(-1);
  const [goalReached, setGoalReached] = useState(false);

  const mountedRef = useRef(true);
  const labSeqRef = useRef(0);
  const isLabWorld = activity.worldId === 'lab';

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      labSeqRef.current += 1;
    };
  }, []);

  useEffect(() => {
    labSeqRef.current += 1;
    setSpotPhase('observe');
    setSpotBurstIdx(null);
    setChoiceBurstId(null);
    setSpotLocked(false);
    setMatchedPairIds([]);
    setSelectedLeftId(null);
    setFlipPreview(true);
    setFlippedIndices([]);
    setPathStepIdx(-1);
    setGoalReached(false);
  }, [activity.id]);

  const rightOrder = useMemo(() => {
    const pairs = activity.pairMatch?.pairs || [];
    if (pairs.length <= 1) return pairs;
    return [...pairs.slice(1), pairs[0]];
  }, [activity.pairMatch]);

  const flipDeck = useMemo(() => {
    const pairs = activity.pairMatch?.pairs || [];
    const deck: { pairId: string; item: VisualItem }[] = [];
    pairs.forEach((p) => deck.push({ pairId: p.id, item: p.item }));
    for (let i = pairs.length - 1; i >= 0; i--) {
      deck.push({ pairId: pairs[i].id, item: pairs[i].item });
    }
    return deck;
  }, [activity.pairMatch]);

  // 1. SPOT-CHANGE ENGINE (Қай зат ауысты? & Жоғалған түсті тап!)
  if (activity.engine === 'spot-change' && activity.spotChange) {
    const sc = activity.spotChange;
    const isColorMissing = sc.mode === 'color' && (activity.items?.length ?? 0) > 0;
    const displayItems = sc.items.map((item, idx) => {
      if (spotPhase === 'find' && idx === sc.changedIndex) {
        return sc.afterItem;
      }
      return item;
    });

    return (
      <div className="space-y-6">
        <div className="rounded-3xl px-5 py-3.5 text-center shadow-md bg-gradient-to-r from-sky-500 via-cyan-600 to-indigo-600 border-3 border-white">
          <p className="font-display font-black text-lg sm:text-xl text-white">
            {spotPhase === 'observe'
              ? 'Барлық заттарды мұқият қарап, есте сақта!'
              : isColorMissing
              ? 'Қай түс жоғалып кетті? Төменнен тап!'
              : 'Қай орындағы зат ауысты? Соны бас!'}
          </p>
        </div>

        <div
          className={`grid gap-4 mx-auto ${
            displayItems.length <= 2
              ? 'grid-cols-2 max-w-xl'
              : displayItems.length <= 4
              ? 'grid-cols-2 sm:grid-cols-4 max-w-3xl'
              : 'grid-cols-2 sm:grid-cols-3 max-w-3xl'
          }`}
        >
          {displayItems.map((item, idx) => {
            const showHiddenSlot =
              spotPhase === 'find' && isColorMissing && idx === sc.changedIndex;
            const isWinningHit = spotBurstIdx === idx;

            return (
              <button
                key={`${item.id}-${idx}`}
                type="button"
                disabled={spotPhase === 'observe' || isColorMissing || spotLocked}
                onClick={() => {
                  if (spotPhase !== 'find' || isColorMissing || spotLocked) return;
                  if (idx === sc.changedIndex) {
                    setSpotLocked(true);
                    setSpotBurstIdx(idx);
                    if (isLabWorld) {
                      const mySeq = ++labSeqRef.current;
                      audioManager.playObjectSound('labSparkle', false);
                      window.setTimeout(() => {
                        if (!mountedRef.current || labSeqRef.current !== mySeq) return;
                        onSuccess(activity.successFeedback);
                      }, 460);
                    } else {
                      onTapSound();
                      setTimeout(() => {
                        onSuccess(activity.successFeedback);
                      }, 380);
                    }
                  } else {
                    if (!isLabWorld) onTapSound();
                    onRetry(activity.retryFeedback);
                  }
                }}
                className={`pixar-card-3d toy-gloss-3d p-5 rounded-[30px] border-4 border-white flex flex-col items-center justify-center gap-2.5 min-h-[168px] transition-all ${
                  isWinningHit
                    ? 'bg-gradient-to-b from-emerald-400 to-green-600 ring-4 ring-emerald-200 shadow-[0_9px_0_#15803D] scale-[1.03]'
                    : spotPhase === 'observe'
                    ? `bg-gradient-to-br ${TILE_GRADIENTS[idx % TILE_GRADIENTS.length]} ring-2 ring-white/50 cursor-default`
                    : showHiddenSlot
                    ? 'bg-gradient-to-b from-amber-300 to-orange-500 border-dashed ring-4 ring-amber-200/90 cursor-default shadow-[0_8px_0_#B45309]'
                    : isColorMissing
                    ? `bg-gradient-to-br ${TILE_GRADIENTS[idx % TILE_GRADIENTS.length]} opacity-90 cursor-default`
                    : 'bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 ring-3 ring-amber-200 hover:ring-white shadow-[0_9px_0_#C2410C] cursor-pointer'
                }`}
              >
                <AnswerBurst3D active={isWinningHit} />
                {showHiddenSlot ? (
                  <>
                    <div className="w-18 h-18 rounded-full bg-white/95 border-2 border-amber-300 flex items-center justify-center shadow-inner">
                      <HelpCircle className="w-12 h-12 text-orange-500" />
                    </div>
                    <span className="font-display font-black text-base text-white">
                      Қай түс?
                    </span>
                  </>
                ) : (
                  <>
                    <div className="animate-gentle-float w-22 h-22 rounded-2xl bg-white/95 shadow-inner flex items-center justify-center">
                      <KazakhIllustration
                        name={item.icon}
                        color={item.color}
                        count={item.count}
                        sizePx={isAge2 ? 74 : 64}
                      />
                    </div>
                    <span
                      className="font-display font-black text-base text-white"
                      style={{ textShadow: '0 1.5px 0 rgba(15,23,42,0.35)' }}
                    >
                      {item.label}
                    </span>
                  </>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex justify-center">
          {spotPhase === 'observe' ? (
            <button
              type="button"
              onClick={() => {
                if (isLabWorld) {
                  audioManager.playObjectSound('labSparkle', false);
                } else {
                  onTapSound();
                }
                setSpotPhase('find');
              }}
              className="pixar-btn-arcade px-8 py-4 rounded-3xl bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 border-3 border-white text-amber-950 font-display font-black text-xl shadow-[0_7px_0_#B45309,0_14px_24px_rgba(120,53,15,0.28)] flex items-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-6 h-6" />
              Дайынмын! Өзгерісті көрсет
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                if (spotLocked) return;
                if (isLabWorld) {
                  audioManager.playObjectSound('labReveal', false);
                } else {
                  onTapSound();
                }
                setSpotPhase('observe');
              }}
              className="pixar-btn-arcade px-6 py-3 rounded-2xl bg-gradient-to-b from-sky-400 to-blue-600 border-3 border-white text-white font-display font-extrabold shadow-[0_5px_0_#1D4ED8] flex items-center gap-2 cursor-pointer"
            >
              <Eye className="w-5 h-5" />
              Қайта көру
            </button>
          )}
        </div>

        {spotPhase === 'find' && isColorMissing && activity.items && (
          <div
            className={`grid gap-4 mx-auto ${
              activity.items.length <= 2
                ? 'grid-cols-2 max-w-xl'
                : activity.items.length <= 4
                ? 'grid-cols-2 sm:grid-cols-4 max-w-3xl'
                : 'grid-cols-2 sm:grid-cols-3 max-w-3xl'
            }`}
          >
            {activity.items.map((choice, idx) => (
              <button
                key={choice.id}
                type="button"
                disabled={spotLocked}
                onClick={() => {
                  if (spotLocked) return;
                  onTapSound();
                  if (activity.correctIds?.includes(choice.id)) {
                    setSpotLocked(true);
                    setChoiceBurstId(choice.id);
                    setTimeout(() => onSuccess(activity.successFeedback), 380);
                  } else {
                    onRetry(activity.retryFeedback);
                  }
                }}
                className={`pixar-card-3d toy-gloss-3d p-4 rounded-3xl border-4 border-white bg-gradient-to-br ${
                  TILE_GRADIENTS[idx % TILE_GRADIENTS.length]
                } ring-2 ring-white/50 hover:ring-amber-300 flex flex-col items-center gap-2 cursor-pointer`}
              >
                <AnswerBurst3D active={choiceBurstId === choice.id} />
                <div className="animate-gentle-float w-20 h-20 rounded-2xl bg-white/95 shadow-inner flex items-center justify-center">
                  <KazakhIllustration
                    name={choice.icon}
                    color={choice.color}
                    sizePx={isAge2 ? 68 : 60}
                  />
                </div>
                <span
                  className="font-display font-black text-base sm:text-lg text-white"
                  style={{ textShadow: '0 1.5px 0 rgba(15,23,42,0.35)' }}
                >
                  {choice.label}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  // 2. PAIR-MATCH ENGINE (Бірдейін тап & Суретті есіңде сақта)
  if (activity.engine === 'pair-match' && activity.pairMatch) {
    const pm = activity.pairMatch;

    if (pm.mode === 'flip') {
      const handleFlipCard = (idx: number) => {
        if (flipPreview || spotLocked) return;
        const card = flipDeck[idx];
        if (!card || matchedPairIds.includes(card.pairId) || flippedIndices.includes(idx)) {
          return;
        }
        onTapSound();

        if (flippedIndices.length === 0) {
          setFlippedIndices([idx]);
        } else if (flippedIndices.length === 1) {
          const firstIdx = flippedIndices[0];
          const firstCard = flipDeck[firstIdx];
          const nextFlipped = [firstIdx, idx];
          setFlippedIndices(nextFlipped);

          if (firstCard.pairId === card.pairId) {
            const nextMatched = [...matchedPairIds, card.pairId];
            setMatchedPairIds(nextMatched);
            setFlippedIndices([]);
            setSpotBurstIdx(idx);
            if (nextMatched.length >= pm.pairs.length) {
              setSpotLocked(true);
              setTimeout(() => onSuccess(activity.successFeedback), 420);
            } else {
              setTimeout(() => setSpotBurstIdx(null), 650);
            }
          } else {
            setTimeout(() => {
              setFlippedIndices([]);
            }, 900);
          }
        }
      };

      return (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-gradient-to-r from-teal-500 to-emerald-600 border-3 border-white px-5 py-3 shadow-md text-white">
            <span className="font-display font-extrabold text-base sm:text-lg">
              {flipPreview
                ? 'Бірдей жұптардың орнын тыныш қарап, есте сақта!'
                : `Жұптарды аш (${matchedPairIds.length} / ${pm.pairs.length})`}
            </span>
            <button
              type="button"
              onClick={() => {
                if (spotLocked) return;
                onTapSound();
                setFlipPreview((v) => !v);
                setFlippedIndices([]);
              }}
              className="pixar-btn-arcade px-4 py-2 rounded-2xl bg-gradient-to-b from-amber-300 to-amber-500 border-2 border-white text-amber-950 font-display font-black text-sm shadow-[0_4px_0_#B45309] cursor-pointer"
            >
              {flipPreview ? 'Карталарды жасыру' : 'Қайта қарау'}
            </button>
          </div>

          <div
            className={`grid gap-4 mx-auto ${
              flipDeck.length <= 4
                ? 'grid-cols-2 max-w-xl'
                : 'grid-cols-2 sm:grid-cols-3 max-w-3xl'
            }`}
          >
            {flipDeck.map((card, idx) => {
              const isMatched = matchedPairIds.includes(card.pairId);
              const isFlipped = flipPreview || isMatched || flippedIndices.includes(idx);

              return (
                <button
                  key={`${card.pairId}-${idx}`}
                  type="button"
                  onClick={() => handleFlipCard(idx)}
                  className={`pixar-card-3d toy-gloss-3d p-5 rounded-[30px] border-4 border-white min-h-[158px] flex flex-col items-center justify-center gap-2 transition-all ${
                    isMatched
                      ? 'bg-gradient-to-b from-emerald-400 to-green-600 ring-4 ring-emerald-200 shadow-[0_8px_0_#15803D] cursor-default'
                      : isFlipped
                      ? 'bg-gradient-to-b from-teal-400 to-cyan-600 ring-2 ring-white shadow-[0_8px_0_#0F766E] cursor-default'
                      : 'bg-gradient-to-b from-teal-600 to-emerald-800 text-white shadow-[0_8px_0_#064E3B] cursor-pointer'
                  }`}
                >
                  <AnswerBurst3D active={spotBurstIdx === idx} />
                  {isFlipped ? (
                    <>
                      <div className="w-20 h-20 rounded-2xl bg-white/95 shadow-inner flex items-center justify-center">
                        <KazakhIllustration
                          name={card.item.icon}
                          color={card.item.color}
                          sizePx={isAge2 ? 68 : 60}
                        />
                      </div>
                      <span
                        className="font-display font-black text-base text-white"
                        style={{ textShadow: '0 1.5px 0 rgba(15,23,42,0.35)' }}
                      >
                        {card.item.label}
                      </span>
                    </>
                  ) : (
                    <HelpCircle className="w-12 h-12 text-amber-200" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    const handlePickRight = (pairId: string) => {
      if (matchedPairIds.includes(pairId) || spotLocked) return;
      onTapSound();
      if (!selectedLeftId) {
        onRetry('Алдымен сол жақтан суретті таңда!');
        return;
      }
      if (selectedLeftId === pairId) {
        const next = [...matchedPairIds, pairId];
        setMatchedPairIds(next);
        setSelectedLeftId(null);
        setChoiceBurstId(pairId);
        if (next.length >= pm.pairs.length) {
          setSpotLocked(true);
          setTimeout(() => onSuccess(activity.successFeedback), 420);
        } else {
          setTimeout(() => setChoiceBurstId(null), 650);
        }
      } else {
        setSelectedLeftId(null);
        onRetry(activity.retryFeedback);
      }
    };

    return (
      <div className="space-y-5">
        <div className="text-center rounded-3xl bg-gradient-to-r from-teal-500 to-emerald-600 border-3 border-white px-5 py-3 font-display font-extrabold text-white text-base sm:text-lg shadow-md">
          Сол жақтағы суретті таңдап, оң жақтан дәл сондай жұбын бас ({matchedPairIds.length}/
          {pm.pairs.length})
        </div>

        <div className="grid grid-cols-2 gap-5 sm:gap-6 max-w-3xl mx-auto">
          <div className="space-y-3">
            {pm.pairs.map((p, idx) => {
              const isMatched = matchedPairIds.includes(p.id);
              const isSelected = selectedLeftId === p.id;
              return (
                <button
                  key={`L-${p.id}`}
                  type="button"
                  disabled={isMatched}
                  onClick={() => {
                    onTapSound();
                    setSelectedLeftId(isSelected ? null : p.id);
                  }}
                  className={`w-full pixar-card-3d toy-gloss-3d p-4 rounded-3xl border-4 border-white flex items-center justify-center gap-3 min-h-[108px] transition-all cursor-pointer ${
                    isMatched
                      ? 'bg-gradient-to-b from-emerald-400 to-green-600 opacity-90 cursor-default shadow-[0_6px_0_#15803D]'
                      : isSelected
                      ? 'bg-gradient-to-b from-amber-300 to-orange-500 ring-4 ring-amber-200 shadow-[0_7px_0_#B45309] -translate-y-1'
                      : `bg-gradient-to-br ${TILE_GRADIENTS[idx % TILE_GRADIENTS.length]}`
                  }`}
                >
                  <div className="w-16 h-16 rounded-2xl bg-white/95 shadow-inner flex items-center justify-center shrink-0">
                    <KazakhIllustration
                      name={p.item.icon}
                      color={p.item.color}
                      sizePx={isAge2 ? 58 : 52}
                    />
                  </div>
                  <span
                    className="font-display font-black text-base sm:text-lg text-white"
                    style={{ textShadow: '0 1.5px 0 rgba(15,23,42,0.35)' }}
                  >
                    {p.item.label}
                  </span>
                  {isMatched && <Check className="w-6 h-6 text-white shrink-0" />}
                </button>
              );
            })}
          </div>

          <div className="space-y-3">
            {rightOrder.map((p, idx) => {
              const isMatched = matchedPairIds.includes(p.id);
              return (
                <button
                  key={`R-${p.id}`}
                  type="button"
                  disabled={isMatched}
                  onClick={() => handlePickRight(p.id)}
                  className={`w-full pixar-card-3d toy-gloss-3d p-4 rounded-3xl border-4 border-white flex items-center justify-center gap-3 min-h-[108px] transition-all cursor-pointer ${
                    isMatched
                      ? 'bg-gradient-to-b from-emerald-400 to-green-600 opacity-90 cursor-default shadow-[0_6px_0_#15803D]'
                      : selectedLeftId
                      ? 'bg-gradient-to-b from-teal-400 to-cyan-600 ring-2 ring-amber-200 shadow-[0_7px_0_#0F766E]'
                      : `bg-gradient-to-br ${TILE_GRADIENTS[(idx + 2) % TILE_GRADIENTS.length]}`
                  }`}
                >
                  <AnswerBurst3D active={choiceBurstId === p.id} />
                  <div className="w-16 h-16 rounded-2xl bg-white/95 shadow-inner flex items-center justify-center shrink-0">
                    <KazakhIllustration
                      name={p.item.icon}
                      color={p.item.color}
                      sizePx={isAge2 ? 58 : 52}
                    />
                  </div>
                  <span
                    className="font-display font-black text-base sm:text-lg text-white"
                    style={{ textShadow: '0 1.5px 0 rgba(15,23,42,0.35)' }}
                  >
                    {p.item.label}
                  </span>
                  {isMatched && <Check className="w-6 h-6 text-white shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // 3. PATH-FOLLOW ENGINE (Көбелекке жол көрсет — Calm 3D Sensory Meadow)
  if (activity.engine === 'path-follow' && activity.pathFollow) {
    const pf = activity.pathFollow;
    const currentPos =
      goalReached
        ? { x: 86, y: 50 }
        : pathStepIdx >= 0 && pf.steps[pathStepIdx]
        ? { x: pf.steps[pathStepIdx].x, y: pf.steps[pathStepIdx].y }
        : { x: 12, y: 50 };

    const handleStepTap = (idx: number) => {
      if (goalReached) return;
      onTapSound();
      if (idx === pathStepIdx + 1) {
        setPathStepIdx(idx);
        setSpotBurstIdx(idx);
        if (idx === pf.steps.length - 1) {
          setTimeout(() => {
            setGoalReached(true);
            onSuccess(activity.successFeedback);
          }, 550);
        } else {
          setTimeout(() => setSpotBurstIdx(null), 650);
        }
      } else if (idx > pathStepIdx + 1) {
        onRetry('Ретімен келесі тасты басайық!');
      }
    };

    return (
      <div className="space-y-4">
        <div className="text-center rounded-3xl bg-gradient-to-r from-teal-500 to-emerald-600 border-3 border-white px-5 py-3 font-display font-extrabold text-white text-base sm:text-lg shadow-md">
          {isInclusive
            ? 'Асықпай ретімен келесі жарқыраған қадамды бас — көбелек гүлге жетеді!'
            : 'Көбелекті ретімен гүлге дейін жеткіз!'}
        </div>

        <div className="glass-stage-3d relative w-full h-76 sm:h-88 rounded-[30px] bg-gradient-to-b from-sky-300 via-teal-200 to-emerald-300 border-4 border-white ring-2 ring-teal-400 overflow-hidden">
          <div className="absolute bottom-0 inset-x-0 h-16 bg-gradient-to-b from-emerald-500 to-teal-700 border-t-2 border-teal-200 pointer-events-none" />
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none"
          >
            <polyline
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="3.2"
              strokeDasharray="3 3"
              points={`12,50 ${pf.steps.map((s) => `${s.x},${s.y}`).join(' ')} 86,50`}
            />
          </svg>

          {pf.steps.map((st, idx) => {
            const isDone = idx <= pathStepIdx || goalReached;
            const isNext = !goalReached && idx === pathStepIdx + 1;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => handleStepTap(idx)}
                style={{ left: `${st.x}%`, top: `${st.y}%` }}
                className={`toy-gloss-3d absolute -translate-x-1/2 -translate-y-1/2 w-20 h-20 sm:w-24 sm:h-24 rounded-full border-4 border-white flex flex-col items-center justify-center transition-all cursor-pointer ${
                  isDone
                    ? 'bg-gradient-to-b from-emerald-400 to-green-600 scale-95 shadow-md text-white'
                    : isNext
                    ? 'bg-gradient-to-b from-amber-300 to-orange-500 ring-8 ring-amber-200/80 scale-110 shadow-xl text-amber-950'
                    : 'bg-gradient-to-b from-teal-400 to-cyan-600 opacity-90 shadow text-white'
                }`}
              >
                <AnswerBurst3D active={spotBurstIdx === idx} />
                <span className="text-xs font-display font-black">{idx + 1}</span>
                <KazakhIllustration name={st.icon} color={st.color} sizePx={42} />
              </button>
            );
          })}

          <div
            style={{ left: '86%', top: '50%' }}
            className={`toy-gloss-3d absolute -translate-x-1/2 -translate-y-1/2 p-3 rounded-full border-4 border-white transition-all ${
              goalReached
                ? 'bg-gradient-to-b from-amber-300 to-orange-400 scale-110 shadow-xl'
                : 'bg-white/95 shadow-lg'
            }`}
          >
            <KazakhIllustration
              name={pf.goal.icon}
              color={pf.goal.color}
              sizePx={isAge2 ? 74 : 66}
            />
          </div>

          <div
            style={{ left: `${currentPos.x}%`, top: `${currentPos.y}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none transition-all duration-700 ease-out z-20 drop-shadow-lg"
          >
            <KazakhIllustration
              name={pf.follower.icon}
              color={pf.follower.color}
              sizePx={isAge2 ? 80 : 70}
            />
          </div>
        </div>
      </div>
    );
  }

  return null;
};
