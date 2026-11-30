import React, { useEffect, useRef, useState } from 'react';
import { LabRiddleStage } from '../../types';
import { audioManager } from '../../utils/audioManager';
import { KazakhIllustration } from '../icons/KazakhIllustration';
import { AnswerBurst3D } from './AnswerBurst3D';
import { CheckCircle2, Sparkles, Star, Volume2 } from 'lucide-react';

interface MysteryLabEngineProps {
  activityId: string;
  stages: LabRiddleStage[];
  calmMode: boolean;
  onSuccess: (msg: string) => void;
  onRetry: (msg: string) => void;
  onTapSound: () => void;
  successMessage: string;
  retryMessage: string;
}

const LAB_TOY_CARD_GRADIENTS = [
  'from-amber-400 via-orange-500 to-rose-500 shadow-[0_10px_0_#B45309,0_18px_28px_rgba(120,53,15,0.3)]',
  'from-sky-400 via-cyan-500 to-blue-600 shadow-[0_10px_0_#0369A1,0_18px_28px_rgba(8,47,73,0.3)]',
  'from-emerald-400 via-teal-500 to-cyan-600 shadow-[0_10px_0_#0F766E,0_18px_28px_rgba(17,94,89,0.3)]',
];

export const MysteryLabEngine: React.FC<MysteryLabEngineProps> = ({
  activityId,
  stages,
  calmMode,
  onSuccess,
  onRetry,
  onTapSound,
  successMessage,
  retryMessage,
}) => {
  const [stageIdx, setStageIdx] = useState(0);
  const [correctOptId, setCorrectOptId] = useState<string | null>(null);
  const [gentleWrongId, setGentleWrongId] = useState<string | null>(null);
  const [stageTransitioning, setStageTransitioning] = useState(false);

  const mountedRef = useRef(true);
  const flowSeqRef = useRef(0);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      flowSeqRef.current += 1;
    };
  }, []);

  useEffect(() => {
    flowSeqRef.current += 1;
    setStageIdx(0);
    setCorrectOptId(null);
    setGentleWrongId(null);
    setStageTransitioning(false);
  }, [activityId]);

  useEffect(() => {
    const mySeq = ++flowSeqRef.current;
    let timerId: number | null = null;

    const runQuestionAudio = async () => {
      if (stageIdx === 0) {
        await new Promise((r) => window.setTimeout(r, 120));
        if (!mountedRef.current || flowSeqRef.current !== mySeq) return;
        await audioManager.waitUntilVoiceIdle(16000);
      }
      if (!mountedRef.current || flowSeqRef.current !== mySeq) return;
      timerId = window.setTimeout(() => {
        if (!mountedRef.current || flowSeqRef.current !== mySeq) return;
        void audioManager.playInstruction(`${activityId}_q${stageIdx + 1}`);
      }, stageIdx === 0 ? 450 : 420);
    };

    void runQuestionAudio();

    return () => {
      flowSeqRef.current += 1;
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, [activityId, stageIdx]);

  const currentStage = stages[stageIdx];
  if (!currentStage) return null;

  const handleListenQuestion = () => {
    flowSeqRef.current += 1;
    void audioManager.playInstruction(`${activityId}_q${stageIdx + 1}`);
  };

  const handleSelectOption = (optId: string, isCorrect: boolean, label: string) => {
    if (stageTransitioning) return;

    if (isCorrect) {
      const mySeq = ++flowSeqRef.current;
      setStageTransitioning(true);
      setGentleWrongId(null);
      setCorrectOptId(optId);
      audioManager.playObjectSound('labSparkle', calmMode);

      const isLast = stageIdx >= stages.length - 1;
      if (isLast) {
        window.setTimeout(() => {
          if (!mountedRef.current || flowSeqRef.current !== mySeq) return;
          onSuccess(successMessage);
        }, 460);
      } else {
        void (async () => {
          const res = await audioManager.playGameCue(activityId, 'correct');
          if (!mountedRef.current || flowSeqRef.current !== mySeq) return;
          if (res.hasRealAudio) {
            await audioManager.waitUntilVoiceIdle(8000);
            if (!mountedRef.current || flowSeqRef.current !== mySeq) return;
            await new Promise((r) => window.setTimeout(r, 220));
          } else {
            await new Promise((r) => window.setTimeout(r, 900));
          }
          if (!mountedRef.current || flowSeqRef.current !== mySeq) return;

          setCorrectOptId(null);
          setStageTransitioning(false);
          setStageIdx((prev) => prev + 1);
        })();
      }
    } else {
      flowSeqRef.current += 1;
      void onTapSound;
      void label;
      void retryMessage;
      setGentleWrongId(optId);
      onRetry('Ойланып көр.');
      setTimeout(() => {
        setGentleWrongId((prev) => (prev === optId ? null : prev));
      }, 650);
    }
  };

  return (
    <div className="space-y-6">
      {/* 5-Stage Star Progress Bar */}
      <div className="flex flex-wrap items-center justify-center gap-3 rounded-3xl bg-gradient-to-r from-amber-400 via-orange-400 to-sky-500 border-3 border-white px-5 py-3 shadow-[0_6px_0_rgba(180,83,9,0.45)] max-w-xl mx-auto">
        <div className="flex items-center gap-2">
          {stages.map((st, idx) => {
            const done = idx < stageIdx || (idx === stageIdx && correctOptId !== null);
            const active = idx === stageIdx && correctOptId === null;
            return (
              <div
                key={st.id}
                className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full border-3 border-white flex items-center justify-center transition-all duration-300 ${
                  done
                    ? 'bg-gradient-to-b from-yellow-300 to-amber-500 scale-105 shadow-md'
                    : active
                    ? 'bg-white text-amber-900 scale-110 ring-3 ring-yellow-300 shadow-lg'
                    : 'bg-black/20 text-white/80'
                }`}
              >
                {done ? (
                  <Star className="w-5 h-5 fill-amber-950 text-amber-950" />
                ) : (
                  <span className="font-display font-black text-base tabular-nums">
                    {idx + 1}
                  </span>
                )}
              </div>
            );
          })}
        </div>
        <span className="font-display font-black text-base sm:text-lg text-white tabular-nums ml-1 drop-shadow-sm">
          {stageIdx + 1} / {stages.length}
        </span>
      </div>

      {/* Crisp Riddle Question Banner + Large Touch Audio Trigger */}
      <div className="rounded-[30px] bg-gradient-to-r from-sky-600 via-cyan-600 to-indigo-600 border-4 border-white px-5 py-4 sm:px-7 sm:py-5 shadow-[0_8px_0_#0369A1,0_16px_28px_rgba(8,47,73,0.3)] flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 text-center sm:text-left">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-b from-yellow-300 to-amber-500 border-2 border-white flex items-center justify-center text-amber-950 shrink-0 shadow-md">
            <Sparkles className="w-6 h-6" />
          </div>
          <h3
            className="font-display font-black text-xl sm:text-2xl md:text-[26px] text-white leading-snug"
            style={{ textShadow: '0 2px 0 rgba(15,23,42,0.35)' }}
          >
            {currentStage.question}
          </h3>
        </div>

        <button
          type="button"
          onClick={handleListenQuestion}
          className="pixar-btn-arcade px-5 py-3.5 rounded-2xl bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 border-3 border-white text-amber-950 font-display font-black text-base shadow-[0_5px_0_#B45309] flex items-center gap-2 shrink-0 cursor-pointer"
        >
          <Volume2 className="w-5 h-5" />
          Сұрақты тыңдау
        </button>
      </div>

      {/* Gentle Correct Stage Affirmation Banner */}
      {correctOptId && (
        <div className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-green-600 border-3 border-white px-5 py-2.5 text-white font-display font-black text-lg shadow-lg max-w-md mx-auto">
          <CheckCircle2 className="w-6 h-6 shrink-0" />
          <span>Дұрыс таптың! Жарайсың!</span>
        </div>
      )}

      {/* 3 Big Glossy 3D Pixar Lab Tool Cards (LED Touch Screen Ready) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 max-w-4xl mx-auto">
        {currentStage.options.map((opt, idx) => {
          const isCorrectPicked = correctOptId === opt.id;
          const isGentleWrong = gentleWrongId === opt.id;
          const cardGrad = LAB_TOY_CARD_GRADIENTS[idx % LAB_TOY_CARD_GRADIENTS.length];

          return (
            <button
              key={opt.id}
              type="button"
              disabled={stageTransitioning}
              onClick={() => handleSelectOption(opt.id, opt.isCorrect, opt.label)}
              className={`pixar-card-3d toy-gloss-3d p-6 rounded-[34px] border-4 border-white flex flex-col items-center justify-center gap-4 min-h-[250px] sm:min-h-[270px] transition-all cursor-pointer ${
                isCorrectPicked
                  ? 'bg-gradient-to-b from-emerald-400 to-green-600 ring-4 ring-yellow-300 shadow-[0_10px_0_#15803D,0_20px_32px_rgba(20,83,45,0.38)] scale-[1.04]'
                  : isGentleWrong
                  ? 'bg-gradient-to-br from-amber-300 via-amber-400 to-orange-500 ring-4 ring-white/80 shadow-[0_8px_0_#B45309] scale-[0.97]'
                  : `bg-gradient-to-br ${cardGrad} ring-3 ring-white/50 hover:ring-yellow-300`
              }`}
            >
              <AnswerBurst3D active={isCorrectPicked} />

              <div className="animate-gentle-float w-32 h-32 sm:w-36 sm:h-36 rounded-[28px] bg-white/95 border-3 border-white shadow-inner flex items-center justify-center">
                <KazakhIllustration name={opt.icon} color={opt.color} sizePx={110} />
              </div>

              <span
                className="font-display font-black text-xl sm:text-2xl text-white text-center"
                style={{ textShadow: '0 2px 0 rgba(15,23,42,0.35)' }}
              >
                {opt.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
