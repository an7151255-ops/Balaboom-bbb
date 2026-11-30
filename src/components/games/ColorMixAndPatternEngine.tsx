import React, { useState } from 'react';
import { PatternConfig } from '../../types';
import { audioManager } from '../../utils/audioManager';
import { KazakhIllustration } from '../icons/KazakhIllustration';
import { AnswerBurst3D } from './AnswerBurst3D';
import { ArrowRight, HelpCircle, Sparkles } from 'lucide-react';

interface ColorMixAndPatternEngineProps {
  mode: 'color-mix' | 'pattern-complete';
  mixColors?: {
    colorA: { name: string; hex: string };
    colorB: { name: string; hex: string };
    result: { name: string; hex: string };
    choices: { id: string; name: string; hex: string }[];
    selectTwo?: {
      requiredIds: string[];
      choices: { id: string; name: string; hex: string }[];
    };
  };
  pattern?: PatternConfig;
  isAge2: boolean;
  onSuccess: (msg: string) => void;
  onRetry: (msg: string) => void;
  onTapSound: () => void;
  successMessage: string;
  retryMessage: string;
}

const CHOICE_GRADIENTS = [
  'from-sky-500 to-blue-600 shadow-[0_8px_0_#1D4ED8]',
  'from-orange-500 to-rose-500 shadow-[0_8px_0_#C2410C]',
  'from-violet-500 to-purple-700 shadow-[0_8px_0_#5B21B6]',
  'from-emerald-500 to-teal-600 shadow-[0_8px_0_#0F766E]',
];

export const ColorMixAndPatternEngine: React.FC<ColorMixAndPatternEngineProps> = ({
  mode,
  mixColors,
  pattern,
  isAge2,
  onSuccess,
  onRetry,
  onTapSound,
  successMessage,
  retryMessage,
}) => {
  const [mixed, setMixed] = useState(false);
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [chosenPatternId, setChosenPatternId] = useState<string | null>(null);
  const [burstChoiceId, setBurstChoiceId] = useState<string | null>(null);
  const [winPending, setWinPending] = useState(false);

  if (mode === 'color-mix' && mixColors) {
    if (mixColors.selectTwo) {
      const { requiredIds, choices } = mixColors.selectTwo;
      const pickedA = choices.find((c) => c.id === selectedIngredients[0]);
      const pickedB = choices.find((c) => c.id === selectedIngredients[1]);

      const handlePickIngredient = (id: string, hex: string) => {
        if (winPending) return;
        audioManager.playColorNote(hex);
        if (selectedIngredients.includes(id)) {
          setSelectedIngredients((prev) => prev.filter((x) => x !== id));
          return;
        }
        if (selectedIngredients.length >= 2) return;
        const next = [...selectedIngredients, id];
        setSelectedIngredients(next);
        if (next.length === 2) {
          const allCorrect =
            requiredIds.every((req) => next.includes(req)) && next.length === requiredIds.length;
          if (allCorrect) {
            setMixed(true);
            setWinPending(true);
            setBurstChoiceId('result-flask');
            setTimeout(() => onSuccess(successMessage), 580);
          } else {
            setTimeout(() => {
              setSelectedIngredients([]);
              onRetry(retryMessage);
            }, 620);
          }
        }
      };

      return (
        <div className="space-y-6">
          {/* Magical 3D Color Mixing Studio Bench */}
          <div className="glass-stage-3d relative rounded-[30px] bg-gradient-to-b from-amber-200 via-orange-100 to-rose-200 border-4 border-white ring-2 ring-amber-400 p-6 flex flex-col items-center gap-5 overflow-hidden">
            <div className="absolute bottom-0 inset-x-0 h-8 bg-gradient-to-b from-amber-400 to-orange-600 border-t-2 border-amber-200 pointer-events-none" />
            <p className="relative z-10 font-display font-black text-lg sm:text-xl text-amber-950 text-center">
              «{mixColors.result.name}» түсін алу үшін ҚАЙ ЕКІ бояуды араластыру керек?
            </p>
            <div className="relative z-10 flex flex-wrap items-center justify-center gap-4 sm:gap-7">
              <div className="flex flex-col items-center gap-1.5">
                <div className="toy-gloss-3d p-3.5 rounded-3xl border-4 border-white shadow-lg bg-white">
                  <KazakhIllustration
                    name="flask"
                    color={pickedA ? pickedA.hex : '#CBD5E1'}
                    sizePx={74}
                  />
                </div>
                <span className="font-display font-extrabold text-sm text-slate-900 bg-white px-3 py-0.5 rounded-full border-2 border-amber-300 shadow-sm">
                  {pickedA ? pickedA.name : '1-бояу'}
                </span>
              </div>

              <span className="font-display font-black text-3xl text-orange-600">+</span>

              <div className="flex flex-col items-center gap-1.5">
                <div className="toy-gloss-3d p-3.5 rounded-3xl border-4 border-white shadow-lg bg-white">
                  <KazakhIllustration
                    name="flask"
                    color={pickedB ? pickedB.hex : '#CBD5E1'}
                    sizePx={74}
                  />
                </div>
                <span className="font-display font-extrabold text-sm text-slate-900 bg-white px-3 py-0.5 rounded-full border-2 border-amber-300 shadow-sm">
                  {pickedB ? pickedB.name : '2-бояу'}
                </span>
              </div>

              <span className="font-display font-black text-3xl text-orange-600">=</span>

              <div className="relative flex flex-col items-center gap-1.5">
                <AnswerBurst3D active={burstChoiceId === 'result-flask'} />
                <div
                  className={`toy-gloss-3d p-4 rounded-full border-4 border-white shadow-xl transition-all ${
                    mixed ? 'scale-110 ring-4 ring-emerald-400' : 'ring-4 ring-amber-300'
                  }`}
                  style={{ backgroundColor: `${mixColors.result.hex}35` }}
                >
                  <KazakhIllustration name="flask" color={mixColors.result.hex} sizePx={90} />
                </div>
                <span className="font-display font-black text-base text-slate-900 bg-white px-3 py-0.5 rounded-full border-2 border-amber-300 shadow-sm">
                  {mixColors.result.name}
                </span>
              </div>
            </div>
          </div>

          <div
            className={`grid gap-4 mx-auto ${
              choices.length <= 4
                ? 'grid-cols-2 sm:grid-cols-4 max-w-3xl'
                : 'grid-cols-2 sm:grid-cols-3 max-w-3xl'
            }`}
          >
            {choices.map((ch, idx) => {
              const isPicked = selectedIngredients.includes(ch.id);
              return (
                <button
                  key={ch.id}
                  type="button"
                  disabled={winPending}
                  onClick={() => handlePickIngredient(ch.id, ch.hex)}
                  className={`pixar-card-3d toy-gloss-3d p-4 rounded-3xl border-4 border-white flex flex-col items-center justify-center gap-2.5 cursor-pointer transition-all ${
                    isPicked
                      ? 'bg-gradient-to-b from-amber-300 to-orange-500 ring-4 ring-amber-200 shadow-[0_8px_0_#B45309] -translate-y-1'
                      : `bg-gradient-to-br ${CHOICE_GRADIENTS[idx % CHOICE_GRADIENTS.length]} ring-2 ring-white/50 hover:ring-amber-300`
                  }`}
                >
                  <span
                    className="paint-orb-3d w-18 h-18 rounded-full border-4 border-white shrink-0"
                    style={{ backgroundColor: ch.hex }}
                  />
                  <span
                    className="font-display font-black text-base sm:text-lg text-white"
                    style={{ textShadow: '0 1.5px 0 rgba(15,23,42,0.35)' }}
                  >
                    {ch.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <div className="glass-stage-3d relative rounded-[30px] bg-gradient-to-b from-amber-200 via-orange-100 to-rose-200 border-4 border-white ring-2 ring-amber-400 p-6 flex flex-col items-center gap-5 overflow-hidden">
          <div className="absolute bottom-0 inset-x-0 h-8 bg-gradient-to-b from-amber-400 to-orange-600 border-t-2 border-amber-200 pointer-events-none" />
          <div className="relative z-10 flex flex-wrap items-center justify-center gap-4 sm:gap-8">
            <div className="flex flex-col items-center gap-1.5">
              <div className="toy-gloss-3d p-3.5 rounded-3xl border-4 border-white shadow-lg bg-white">
                <KazakhIllustration name="flask" color={mixColors.colorA.hex} sizePx={78} />
              </div>
              <span className="font-display font-extrabold text-base text-slate-900 bg-white px-3 py-0.5 rounded-full border-2 border-amber-300 shadow-sm">
                {mixColors.colorA.name}
              </span>
            </div>

            <span className="font-display font-black text-3xl text-orange-600">+</span>

            <div className="flex flex-col items-center gap-1.5">
              <div className="toy-gloss-3d p-3.5 rounded-3xl border-4 border-white shadow-lg bg-white">
                <KazakhIllustration name="flask" color={mixColors.colorB.hex} sizePx={78} />
              </div>
              <span className="font-display font-extrabold text-base text-slate-900 bg-white px-3 py-0.5 rounded-full border-2 border-amber-300 shadow-sm">
                {mixColors.colorB.name}
              </span>
            </div>

            <span className="font-display font-black text-3xl text-orange-600">=</span>

            <div className="flex flex-col items-center gap-1.5">
              <div
                className={`toy-gloss-3d p-4 rounded-full border-4 border-white shadow-xl transition-all duration-500 ${
                  mixed ? 'scale-110 ring-4 ring-amber-400' : ''
                }`}
                style={{
                  backgroundColor: mixed ? `${mixColors.result.hex}35` : '#F1F5F9',
                }}
              >
                <KazakhIllustration
                  name="flask"
                  color={mixed ? mixColors.result.hex : '#CBD5E1'}
                  sizePx={94}
                />
              </div>
              <span className="font-display font-black text-base text-slate-900 bg-white px-3 py-0.5 rounded-full border-2 border-amber-300 shadow-sm">
                {mixed ? mixColors.result.name : '?'}
              </span>
            </div>
          </div>

          {!mixed && (
            <button
              onClick={() => {
                audioManager.playChime('prompt');
                setMixed(true);
              }}
              className="relative z-10 pixar-btn-arcade px-8 py-4 rounded-3xl bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 border-3 border-white text-amber-950 font-display font-black text-xl shadow-[0_7px_0_#B45309] flex items-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-6 h-6" />
              Бояуларды араластыр!
            </button>
          )}
        </div>

        {mixed && (
          <div className="space-y-3">
            <p className="font-display font-black text-lg text-center text-slate-900">
              Қандай түс пайда болды? Дәл сондай түсті таңда!
            </p>
            <div
              className={`grid gap-4 mx-auto ${
                mixColors.choices.length <= 2
                  ? 'grid-cols-1 sm:grid-cols-2 max-w-xl'
                  : 'grid-cols-1 sm:grid-cols-3 max-w-3xl'
              }`}
            >
              {mixColors.choices.map((ch, idx) => (
                <button
                  key={ch.id}
                  disabled={winPending}
                  onClick={() => {
                    if (winPending) return;
                    audioManager.playColorNote(ch.hex);
                    if (ch.hex.toLowerCase() === mixColors.result.hex.toLowerCase()) {
                      setWinPending(true);
                      setBurstChoiceId(ch.id);
                      setTimeout(() => onSuccess(successMessage), 400);
                    } else {
                      onRetry(retryMessage);
                    }
                  }}
                  className={`pixar-card-3d toy-gloss-3d p-5 rounded-3xl border-4 border-white bg-gradient-to-br ${CHOICE_GRADIENTS[idx % CHOICE_GRADIENTS.length]} ring-2 ring-white/50 hover:ring-amber-300 flex flex-col items-center justify-center gap-3 cursor-pointer`}
                >
                  <AnswerBurst3D active={burstChoiceId === ch.id} />
                  <span
                    className="paint-orb-3d w-18 h-18 rounded-full border-4 border-white shrink-0"
                    style={{ backgroundColor: ch.hex }}
                  />
                  <span
                    className="font-display font-black text-lg text-white"
                    style={{ textShadow: '0 1.5px 0 rgba(15,23,42,0.35)' }}
                  >
                    {ch.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (mode === 'pattern-complete' && pattern) {
    const filledChoice = pattern.choices.find((c) => c.id === chosenPatternId);

    return (
      <div className="space-y-6">
        <div className="glass-stage-3d rounded-[30px] bg-gradient-to-b from-indigo-500 via-blue-600 to-violet-700 border-4 border-white ring-2 ring-indigo-300 p-5 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
          {pattern.sequence.map((item, idx) => {
            const isMissing = idx === pattern.missingIndex;
            const display = isMissing && filledChoice ? filledChoice : item;
            const showQuestion = isMissing && !filledChoice;

            return (
              <React.Fragment key={`${item.id}-${idx}`}>
                <div
                  className={`toy-gloss-3d p-3 sm:p-4 rounded-2xl border-3 flex flex-col items-center justify-center gap-1.5 min-w-[96px] min-h-[112px] shadow-md ${
                    isMissing
                      ? filledChoice
                        ? 'bg-gradient-to-b from-emerald-300 to-green-500 border-white'
                        : 'bg-gradient-to-b from-amber-300 to-orange-400 border-white border-dashed ring-4 ring-amber-200/80'
                      : 'bg-white/95 border-white'
                  }`}
                >
                  {showQuestion ? (
                    <div className="w-14 h-14 rounded-2xl bg-white border-2 border-amber-400 flex items-center justify-center shadow-inner">
                      <HelpCircle className="w-9 h-9 text-orange-500" />
                    </div>
                  ) : (
                    <KazakhIllustration
                      name={display.icon}
                      color={display.color}
                      sizePx={isAge2 ? 74 : 62}
                    />
                  )}
                  <span
                    className={`text-xs sm:text-sm font-extrabold text-center ${
                      isMissing ? 'text-white' : 'text-slate-900'
                    }`}
                  >
                    {display.label}
                  </span>
                </div>

                {idx < pattern.sequence.length - 1 && (
                  <ArrowRight className="w-5 h-5 text-amber-300 shrink-0" />
                )}
              </React.Fragment>
            );
          })}
        </div>

        <div
          className={`grid gap-4 mx-auto ${
            pattern.choices.length <= 2
              ? 'grid-cols-1 sm:grid-cols-2 max-w-xl'
              : pattern.choices.length === 4
              ? 'grid-cols-2 sm:grid-cols-4 max-w-3xl'
              : 'grid-cols-1 sm:grid-cols-3 max-w-3xl'
          }`}
        >
          {pattern.choices.map((ch, idx) => (
            <button
              key={ch.id}
              disabled={winPending}
              onClick={() => {
                if (winPending) return;
                onTapSound();
                if (ch.id === pattern.correctChoiceId) {
                  setWinPending(true);
                  setChosenPatternId(ch.id);
                  setBurstChoiceId(ch.id);
                  setTimeout(() => onSuccess(successMessage), 400);
                } else {
                  onRetry(retryMessage);
                }
              }}
              className={`pixar-card-3d toy-gloss-3d p-5 rounded-3xl border-4 border-white bg-gradient-to-br ${CHOICE_GRADIENTS[idx % CHOICE_GRADIENTS.length]} ring-2 ring-white/50 hover:ring-amber-300 flex flex-col items-center gap-2.5 cursor-pointer`}
            >
              <AnswerBurst3D active={burstChoiceId === ch.id} />
              <div className="animate-gentle-float w-22 h-22 rounded-2xl bg-white/95 shadow-inner flex items-center justify-center">
                <KazakhIllustration name={ch.icon} color={ch.color} sizePx={isAge2 ? 74 : 64} />
              </div>
              <span
                className="font-display font-black text-lg text-white"
                style={{ textShadow: '0 1.5px 0 rgba(15,23,42,0.35)' }}
              >
                {ch.label}
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return null;
};
