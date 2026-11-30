import React, { useEffect, useRef, useState } from 'react';
import { ScienceExperimentConfig } from '../../types';
import { audioManager } from '../../utils/audioManager';
import { KazakhIllustration } from '../icons/KazakhIllustration';
import { AnswerBurst3D } from './AnswerBurst3D';
import { ArrowRight, Beaker, CheckCircle2, Play, Sparkles } from 'lucide-react';

interface ScienceLabEngineProps {
  activityId?: string;
  config: ScienceExperimentConfig;
  isAge2: boolean;
  isLabWorld?: boolean;
  onSuccess: (msg: string) => void;
  onRetry: (msg: string) => void;
  onTapSound: () => void;
}

export const ScienceLabEngine: React.FC<ScienceLabEngineProps> = ({
  activityId,
  config,
  isAge2,
  isLabWorld = false,
  onSuccess,
  onRetry,
  onTapSound,
}) => {
  const [step, setStep] = useState<'predict' | 'experiment' | 'result'>('predict');
  const [selectedPrediction, setSelectedPrediction] = useState<string | null>(null);
  const [experimentRunning, setExperimentRunning] = useState(false);
  const [burstOptionId, setBurstOptionId] = useState<string | null>(null);
  const [stageBurst, setStageBurst] = useState(false);

  const mountedRef = useRef(true);
  const seqRef = useRef(0);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      seqRef.current += 1;
    };
  }, []);

  const handleSelectPrediction = (optId: string, isCorrect: boolean) => {
    if (selectedPrediction !== null || step !== 'predict') return;
    setSelectedPrediction(optId);
    if (isCorrect) {
      if (isLabWorld) {
        audioManager.playObjectSound('labSparkle', false);
      } else {
        onTapSound();
      }
      setBurstOptionId(optId);
      setTimeout(() => {
        if (!mountedRef.current) return;
        setBurstOptionId(null);
        setStep('experiment');
      }, 480);
    } else {
      if (!isLabWorld) onTapSound();
      onRetry(isLabWorld ? 'Ойланып көр.' : 'Тағы бір ойланып көр, балақай! Асықпа, сенің қолыңнан келеді!');
      if (isLabWorld) {
        setTimeout(() => {
          if (!mountedRef.current) return;
          setSelectedPrediction((prev) => (prev === optId ? null : prev));
        }, 700);
      } else {
        setTimeout(() => {
          if (!mountedRef.current) return;
          setBurstOptionId(null);
          setStep('experiment');
        }, 420);
      }
    }
  };

  const handleRunExperiment = () => {
    if (experimentRunning) return;
    const mySeq = ++seqRef.current;
    if (
      config.experimentType === 'float-sink' ||
      config.experimentType === 'ice-melt' ||
      config.experimentType === 'plant-grow'
    ) {
      audioManager.playObjectSound('water');
    } else if (config.experimentType === 'wind-move') {
      audioManager.playObjectSound('wind');
    } else {
      audioManager.playObjectSound('bell');
    }
    setExperimentRunning(true);
    setTimeout(() => {
      if (!mountedRef.current || seqRef.current !== mySeq) return;
      setStageBurst(true);
    }, 950);
    setTimeout(() => {
      if (!mountedRef.current || seqRef.current !== mySeq) return;
      setExperimentRunning(false);
      setStep('result');
      if (isLabWorld && activityId) {
        audioManager.playObjectSound('labSparkle', false);
        window.setTimeout(() => {
          if (!mountedRef.current || seqRef.current !== mySeq) return;
          onSuccess(config.resultText);
        }, 450);
      } else {
        onSuccess(config.resultText);
      }
    }, 1350);
  };

  const renderSimulationStage = () => {
    const active = experimentRunning || step === 'result';
    switch (config.experimentType) {
      case 'float-sink': {
        const isSink = config.testObject.id === 'rock';
        return (
          <div className="glass-stage-3d relative w-full h-64 rounded-[30px] bg-gradient-to-b from-sky-200 via-sky-100 to-cyan-100 border-4 border-white ring-3 ring-cyan-400/75 overflow-hidden flex items-center justify-center">
            {/* 3D Glass Beaker Reflection & Graduated Marks */}
            <div className="absolute top-3 left-4 bottom-3 w-4 rounded-full bg-white/50 pointer-events-none" />
            <div className="absolute right-4 top-10 bottom-10 flex flex-col justify-between pointer-events-none opacity-65">
              {['500ml', '350ml', '200ml', '50ml'].map((ml) => (
                <div key={ml} className="flex items-center gap-1.5">
                  <span className="w-4 h-0.5 bg-sky-700" />
                  <span className="text-[10px] font-mono-tabular font-bold text-sky-900">{ml}</span>
                </div>
              ))}
            </div>

            {/* Layered 3D Water Tank */}
            <div className="absolute bottom-0 inset-x-0 h-36 bg-gradient-to-b from-cyan-400/80 via-sky-500/85 to-blue-700/95 border-t-4 border-cyan-100 transition-all duration-700">
              <div className="absolute top-0 inset-x-0 h-3 bg-white/40" />
              {/* Rising water bubbles */}
              <span className="animate-bubble-slow absolute left-[22%] bottom-4 w-3.5 h-3.5 rounded-full bg-white/65" />
              <span className="animate-bubble-slow absolute left-[34%] bottom-10 w-4 h-4 rounded-full bg-white/55" />
              <span className="animate-bubble-slow absolute right-[26%] bottom-6 w-3.5 h-3.5 rounded-full bg-white/60" />
              <span className="animate-bubble-slow absolute right-[18%] bottom-16 w-2.5 h-2.5 rounded-full bg-white/70" />
            </div>

            {/* Test Object Dropping */}
            <div
              className="relative z-10 transition-all duration-1000 ease-out drop-shadow-[0_10px_14px_rgba(12,74,110,0.4)]"
              style={{
                transform: !active
                  ? 'translateY(-72px)'
                  : isSink
                  ? 'translateY(58px)'
                  : 'translateY(2px)',
              }}
            >
              <KazakhIllustration name={config.testObject.icon} color={config.testObject.color} sizePx={92} />
            </div>
          </div>
        );
      }
      case 'ice-melt':
        return (
          <div className="glass-stage-3d relative w-full h-64 rounded-[30px] bg-gradient-to-b from-amber-100 via-sky-100 to-cyan-100 border-4 border-white ring-3 ring-amber-300/80 overflow-hidden flex items-center justify-around px-6">
            {/* Warm Golden Sunbeam Cone */}
            {active && (
              <div className="absolute inset-0 bg-gradient-to-r from-amber-300/35 via-yellow-200/20 to-transparent pointer-events-none" />
            )}
            <div className={`relative z-10 transition-all duration-700 ${active ? 'scale-125 drop-shadow-[0_0_28px_rgba(251,191,36,0.95)]' : 'scale-100 opacity-90'}`}>
              <KazakhIllustration name="sun" color="#FDD835" sizePx={96} />
            </div>
            <div className="relative z-10 flex flex-col items-center bg-white/85 px-6 py-4 rounded-3xl border-3 border-cyan-200 shadow-lg">
              <div className={`transition-all duration-1000 ${active ? 'scale-50 opacity-25' : 'scale-100 opacity-100'}`}>
                <KazakhIllustration name="ice" color="#38BDF8" sizePx={88} />
              </div>
              <div className={`transition-all duration-1000 -mt-5 ${active ? 'scale-115 opacity-100' : 'scale-50 opacity-0'}`}>
                <KazakhIllustration name="water" color="#0EA5E9" sizePx={78} />
              </div>
            </div>
          </div>
        );
      case 'magnet':
        return (
          <div className="glass-stage-3d relative w-full h-64 rounded-[30px] bg-gradient-to-b from-slate-800 via-slate-900 to-indigo-950 border-4 border-white ring-3 ring-cyan-400/80 overflow-hidden flex items-center justify-between px-8 sm:px-14">
            <div className="absolute bottom-0 inset-x-0 h-14 bg-gradient-to-b from-slate-700 to-slate-800 border-t-2 border-cyan-400/50" />
            <div className="relative z-10 flex flex-col items-center">
              <div className="toy-gloss-3d w-24 h-24 rounded-3xl bg-gradient-to-b from-red-500 to-red-700 border-3 border-white text-white font-display font-black text-2xl flex items-center justify-center shadow-[0_8px_0_#7F1D1D]">
                N · S
              </div>
              <span className="mt-2 text-sm font-extrabold text-cyan-200">Магнит</span>
            </div>

            {/* Magnetic Force Wave Arcs */}
            {active && (
              <div className="flex items-center gap-2 text-cyan-300 opacity-90">
                <span className="w-3 h-10 rounded-full border-l-4 border-cyan-300" />
                <span className="w-3 h-14 rounded-full border-l-4 border-cyan-400" />
                <span className="w-3 h-16 rounded-full border-l-4 border-sky-300" />
              </div>
            )}

            <div
              className="relative z-10 transition-all duration-700 ease-out drop-shadow-[0_10px_14px_rgba(0,0,0,0.45)]"
              style={{
                transform: active ? 'translateX(-105px) scale(1.1)' : 'translateX(0px)',
              }}
            >
              <KazakhIllustration name={config.testObject.icon} color={config.testObject.color} sizePx={88} />
            </div>
          </div>
        );
      case 'color-mix':
        return (
          <div className="glass-stage-3d relative w-full h-64 rounded-[30px] bg-gradient-to-b from-amber-100 via-orange-50 to-rose-100 border-4 border-white ring-3 ring-amber-300/80 overflow-hidden flex items-center justify-center gap-6 px-6">
            <div className="absolute bottom-0 inset-x-0 h-12 bg-gradient-to-b from-amber-300 to-amber-500 border-t-2 border-amber-200" />
            <div className={`relative z-10 transition-transform duration-700 ${active ? 'translate-x-8 rotate-12 opacity-60' : ''}`}>
              <KazakhIllustration name="flask" color="#E53935" sizePx={80} />
            </div>
            <div className="relative z-10 transition-all duration-700 drop-shadow-lg">
              <KazakhIllustration
                name="flask"
                color={active ? '#FB8C00' : '#CBD5E1'}
                sizePx={active ? 112 : 90}
              />
            </div>
            <div className={`relative z-10 transition-transform duration-700 ${active ? '-translate-x-8 -rotate-12 opacity-60' : ''}`}>
              <KazakhIllustration name="flask" color="#FDD835" sizePx={80} />
            </div>
          </div>
        );
      case 'shadow-light':
        return (
          <div className="glass-stage-3d relative w-full h-64 rounded-[30px] bg-gradient-to-b from-slate-900 to-indigo-950 border-4 border-white ring-3 ring-amber-400/80 overflow-hidden flex items-center justify-between px-8">
            <div className="flex items-center gap-3">
              <KazakhIllustration name="bulb" color={active ? '#FDD835' : '#64748B'} sizePx={82} />
              {active && (
                <div className="w-32 h-28 bg-gradient-to-r from-yellow-300/45 via-amber-200/20 to-transparent rounded-r-full" />
              )}
            </div>
            <div className="relative flex items-center">
              {active && (
                <div className="absolute -right-8 top-2 opacity-75 scale-125">
                  <KazakhIllustration name="shadow" color="#020617" sizePx={96} />
                </div>
              )}
              <div className="relative z-10">
                <KazakhIllustration name={config.testObject.icon} color={config.testObject.color} sizePx={86} />
              </div>
            </div>
          </div>
        );
      case 'plant-grow':
        return (
          <div className="glass-stage-3d relative w-full h-64 rounded-[30px] bg-gradient-to-b from-sky-200 via-emerald-100 to-green-200 border-4 border-white ring-3 ring-emerald-300/80 overflow-hidden flex items-end justify-center pb-8 gap-8">
            <div className="absolute bottom-0 inset-x-0 h-12 bg-gradient-to-b from-emerald-500 to-green-700 border-t-4 border-emerald-300" />
            <div className={`relative z-10 transition-all duration-700 ${active ? '-translate-y-4 opacity-100' : 'opacity-70'}`}>
              <KazakhIllustration name="water" color="#0EA5E9" sizePx={62} />
            </div>
            <div className={`relative z-10 transition-all duration-1000 ${active ? 'scale-125' : 'scale-95'}`}>
              <KazakhIllustration
                name={active ? 'flower' : 'sprout'}
                color={active ? '#E53935' : '#43A047'}
                sizePx={104}
              />
            </div>
            <div className={`relative z-10 transition-all duration-700 ${active ? '-translate-y-4 opacity-100' : 'opacity-70'}`}>
              <KazakhIllustration name="sun" color="#FDD835" sizePx={70} />
            </div>
          </div>
        );
      case 'wind-move':
        return (
          <div className="glass-stage-3d relative w-full h-64 rounded-[30px] bg-gradient-to-r from-sky-200 via-cyan-100 to-teal-100 border-4 border-white ring-3 ring-cyan-300/80 overflow-hidden flex items-center justify-between px-10">
            <div className={active ? 'scale-110 transition-transform' : ''}>
              <KazakhIllustration name="wind" color="#0284C7" sizePx={90} />
            </div>
            <div
              className={`transition-all duration-1000 ${active ? 'translate-x-8 rotate-[360deg]' : 'translate-x-0'}`}
            >
              <KazakhIllustration name={config.testObject.icon} color={config.testObject.color} sizePx={98} />
            </div>
          </div>
        );
      default:
        return (
          <div className="glass-stage-3d relative w-full h-64 rounded-[30px] bg-gradient-to-b from-sky-100 to-teal-200 border-4 border-white ring-3 ring-teal-300/80 overflow-hidden flex items-center justify-center gap-8">
            <div className={`transition-all duration-700 ${active ? 'scale-110' : ''}`}>
              <KazakhIllustration name={config.testObject.icon} color={config.testObject.color} sizePx={96} />
            </div>
            {active && (
              <div className="transition-all duration-700 scale-110">
                <KazakhIllustration name="water" color="#0EA5E9" sizePx={76} />
              </div>
            )}
          </div>
        );
    }
  };

  return (
    <div className="space-y-5">
      {/* Visual 3-Step Journey Tracker */}
      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-xs sm:text-sm font-display font-black">
        <span
          className={`px-4 py-1.5 rounded-full border-2 shadow-sm ${
            step === 'predict'
              ? 'bg-gradient-to-b from-sky-400 to-sky-600 text-white border-white shadow-[0_3px_0_#0369A1]'
              : 'bg-emerald-100 text-emerald-800 border-emerald-400'
          }`}
        >
          1. Болжам
        </span>
        <ArrowRight className="w-4 h-4 text-slate-500" />
        <span
          className={`px-4 py-1.5 rounded-full border-2 shadow-sm ${
            step === 'experiment'
              ? 'bg-gradient-to-b from-sky-400 to-sky-600 text-white border-white shadow-[0_3px_0_#0369A1]'
              : step === 'result'
              ? 'bg-emerald-100 text-emerald-800 border-emerald-400'
              : 'bg-slate-100 text-slate-500 border-slate-300'
          }`}
        >
          2. Тәжірибе
        </span>
        <ArrowRight className="w-4 h-4 text-slate-500" />
        <span
          className={`px-4 py-1.5 rounded-full border-2 shadow-sm ${
            step === 'result'
              ? 'bg-gradient-to-b from-emerald-400 to-emerald-600 text-white border-white shadow-[0_3px_0_#15803D]'
              : 'bg-slate-100 text-slate-500 border-slate-300'
          }`}
        >
          3. Нәтиже
        </span>
      </div>

      {/* Step 1: Question Banner with Visual Object */}
      <div
        className={`rounded-3xl px-5 py-3.5 flex items-center gap-3 shadow-sm ${
          isLabWorld
            ? 'bg-gradient-to-r from-sky-100 via-cyan-50 to-indigo-100 border-3 border-white ring-2 ring-cyan-300'
            : 'bg-gradient-to-r from-sky-50 to-cyan-50 border-3 border-cyan-300'
        }`}
      >
        <div className="w-11 h-11 rounded-2xl bg-gradient-to-b from-cyan-400 to-sky-600 border-2 border-white flex items-center justify-center text-white shadow-md shrink-0">
          <Beaker className="w-6 h-6" />
        </div>
        <p className="font-display font-extrabold text-lg sm:text-xl text-sky-950 flex-1">
          {config.question}
        </p>
        <div className="shrink-0 bg-white rounded-2xl p-2 border-2 border-cyan-200 shadow-sm">
          <KazakhIllustration name={config.testObject.icon} color={config.testObject.color} sizePx={42} />
        </div>
      </div>

      {/* Interactive 3D Virtual Lab Stage */}
      <div className="relative">
        {renderSimulationStage()}
        <AnswerBurst3D active={stageBurst} />
      </div>

      {/* Step 2: Prediction Phase */}
      {step === 'predict' && (
        <div className="space-y-3">
          <p className="font-display font-extrabold text-lg text-sky-950 text-center">
            {config.predictPrompt}
          </p>
          <div
            className={`grid gap-4 ${
              config.predictionOptions.length === 2 || isAge2
                ? 'grid-cols-1 sm:grid-cols-2'
                : 'grid-cols-1 sm:grid-cols-3'
            }`}
          >
            {config.predictionOptions.slice(0, isAge2 ? 2 : 3).map((opt, idx) => {
              const cardGrads = [
                'from-amber-400 via-orange-500 to-rose-500 shadow-[0_9px_0_#B45309,0_16px_26px_rgba(120,53,15,0.28)]',
                'from-sky-400 via-cyan-500 to-blue-600 shadow-[0_9px_0_#0369A1,0_16px_26px_rgba(8,47,73,0.28)]',
                'from-emerald-400 via-teal-500 to-cyan-600 shadow-[0_9px_0_#0F766E,0_16px_26px_rgba(17,94,89,0.28)]',
              ];
              return (
                <button
                  key={opt.id}
                  onClick={() => handleSelectPrediction(opt.id, opt.isCorrect)}
                  className={`pixar-card-3d toy-gloss-3d p-5 rounded-[30px] border-4 border-white flex flex-col items-center gap-3 text-center transition-all cursor-pointer ${
                    selectedPrediction === opt.id
                      ? opt.isCorrect
                        ? 'bg-gradient-to-b from-emerald-400 to-green-600 ring-4 ring-emerald-200 shadow-[0_9px_0_#15803D]'
                        : 'bg-gradient-to-b from-sky-500 to-indigo-600 ring-4 ring-amber-300 shadow-[0_9px_0_#1D4ED8]'
                      : `bg-gradient-to-br ${cardGrads[idx % cardGrads.length]} ring-3 ring-white/50 hover:ring-amber-300`
                  }`}
                >
                  <AnswerBurst3D active={burstOptionId === opt.id} />
                  <div className="animate-gentle-float w-24 h-24 rounded-full bg-white/95 border-3 border-cyan-100 shadow-inner flex items-center justify-center">
                    <KazakhIllustration name={opt.icon} color={opt.color} sizePx={isAge2 ? 78 : 68} />
                  </div>
                  <span
                    className="font-display font-black text-base sm:text-lg text-white"
                    style={{ textShadow: '0 2px 0 rgba(15,23,42,0.35)' }}
                  >
                    {opt.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Step 3: Interactive Experiment Trigger */}
      {step === 'experiment' && (
        <div className="flex flex-col items-center gap-3 py-2">
          <p className="font-display font-extrabold text-lg text-sky-950">
            Тәжірибе жасап, тексерейік!
          </p>
          <button
            onClick={handleRunExperiment}
            disabled={experimentRunning}
            className="pixar-btn-arcade px-8 py-4 rounded-3xl bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 border-3 border-white text-amber-950 font-display font-black text-xl shadow-[0_7px_0_#B45309,0_14px_24px_rgba(120,53,15,0.28)] ring-4 ring-amber-200/80 flex items-center gap-3 cursor-pointer disabled:opacity-70"
          >
            <Play className="w-6 h-6 fill-current" />
            {experimentRunning ? 'Тәжірибе жүріп жатыр...' : config.experimentActionLabel}
          </button>
        </div>
      )}

      {/* Step 4 & 5: Result + Child-Friendly Kazakh Explanation */}
      {step === 'result' && (
        <div className="rounded-3xl bg-emerald-50 border-3 border-emerald-400 p-5 space-y-2 shadow-sm">
          <div className="flex items-center gap-2 text-emerald-900 font-display font-black text-xl">
            <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
            <span>{config.resultText}</span>
          </div>
          <div className="flex items-start gap-2 text-slate-700 text-base sm:text-lg font-bold pl-1">
            <Sparkles className="w-5 h-5 text-amber-500 shrink-0 mt-1" />
            <p>{config.explanation}</p>
          </div>
        </div>
      )}
    </div>
  );
};
