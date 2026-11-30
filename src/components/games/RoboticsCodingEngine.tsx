import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CodingGridConfig } from '../../types';
import { audioManager } from '../../utils/audioManager';
import { KazakhIllustration } from '../icons/KazakhIllustration';
import { AnswerBurst3D } from './AnswerBurst3D';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  Delete,
  Lightbulb,
  Play,
  RotateCcw,
  X,
} from 'lucide-react';

type Direction = 'up' | 'down' | 'left' | 'right';

interface RoboticsCodingEngineProps {
  config: CodingGridConfig;
  isAge2: boolean;
  calmMode?: boolean;
  onSuccess: (msg: string) => void;
  onRetry: (msg: string, opts?: { skipAudio?: boolean }) => void;
  onTapSound: () => void;
  successMessage: string;
  retryMessage: string;
}

const DIR_LABELS: Record<Direction, string> = {
  up: 'Жоғары',
  down: 'Төмен',
  left: 'Солға',
  right: 'Оңға',
};

const DIR_STYLES: Record<Direction, string> = {
  up: 'from-sky-400 to-blue-600 shadow-[0_5px_0_#1D4ED8]',
  down: 'from-indigo-500 to-violet-700 shadow-[0_5px_0_#4C1D95]',
  left: 'from-cyan-400 to-teal-600 shadow-[0_5px_0_#0F766E]',
  right: 'from-blue-500 to-indigo-700 shadow-[0_5px_0_#1E3A8A]',
};

const DIR_ROTATION: Record<Direction, string> = {
  right: 'rotate-0',
  down: 'rotate-6',
  left: '-scale-x-100',
  up: '-rotate-6',
};

function moveCoord(pos: { x: number; y: number }, dir: Direction): { x: number; y: number } {
  if (dir === 'up') return { x: pos.x, y: pos.y - 1 };
  if (dir === 'down') return { x: pos.x, y: pos.y + 1 };
  if (dir === 'left') return { x: pos.x - 1, y: pos.y };
  return { x: pos.x + 1, y: pos.y };
}

function findShortestPath(config: CodingGridConfig): { x: number; y: number; dir: Direction }[] {
  const queue: { x: number; y: number; path: { x: number; y: number; dir: Direction }[] }[] = [
    { x: config.start.x, y: config.start.y, path: [] },
  ];
  const visited = new Set<string>([`${config.start.x},${config.start.y}`]);
  const obstacleSet = new Set(config.obstacles.map((o) => `${o.x},${o.y}`));
  const dirs: Direction[] = ['right', 'down', 'left', 'up'];

  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (cur.x === config.goal.x && cur.y === config.goal.y) {
      return cur.path;
    }
    for (const dir of dirs) {
      const next = moveCoord(cur, dir);
      const key = `${next.x},${next.y}`;
      if (
        next.x < 0 ||
        next.y < 0 ||
        next.x >= config.gridSize ||
        next.y >= config.gridSize ||
        obstacleSet.has(key) ||
        visited.has(key)
      ) {
        continue;
      }
      visited.add(key);
      queue.push({
        x: next.x,
        y: next.y,
        path: [...cur.path, { x: next.x, y: next.y, dir }],
      });
    }
  }
  return [];
}

export const RoboticsCodingEngine: React.FC<RoboticsCodingEngineProps> = ({
  config,
  isAge2,
  calmMode = false,
  onSuccess,
  onRetry,
  onTapSound,
  successMessage,
  retryMessage,
}) => {
  const [commands, setCommands] = useState<Direction[]>([]);
  const [robotPos, setRobotPos] = useState(config.start);
  const [robotFacing, setRobotFacing] = useState<Direction>('right');
  const [running, setRunning] = useState(false);
  const [activeStepIdx, setActiveStepIdx] = useState<number | null>(null);
  const [blockedCell, setBlockedCell] = useState<{ x: number; y: number } | null>(null);
  const [goalBurst, setGoalBurst] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const timerRef = useRef<number | null>(null);
  const pathReadyChimedRef = useRef(false);

  const optimalPath = useMemo(() => findShortestPath(config), [config]);

  const clearRunTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    clearRunTimer();
    setCommands([]);
    setRobotPos(config.start);
    setRobotFacing('right');
    setRunning(false);
    setActiveStepIdx(null);
    setBlockedCell(null);
    setGoalBurst(false);
    setShowHint(false);
    pathReadyChimedRef.current = false;
    return clearRunTimer;
  }, [config, clearRunTimer]);

  const preview = useMemo(() => {
    const steps: { x: number; y: number; stepNum: number; dir: Direction }[] = [];
    let cur = { ...config.start };
    let blockedIndex: number | null = null;
    let blockedCoord: { x: number; y: number } | null = null;
    let reachesGoal = false;

    for (let i = 0; i < commands.length; i++) {
      const dir = commands[i];
      const next = moveCoord(cur, dir);
      const outOfBounds =
        next.x < 0 || next.y < 0 || next.x >= config.gridSize || next.y >= config.gridSize;
      const hitObstacle = config.obstacles.some((o) => o.x === next.x && o.y === next.y);

      if (outOfBounds || hitObstacle) {
        blockedIndex = i;
        if (!outOfBounds) {
          blockedCoord = next;
        }
        break;
      }

      cur = next;
      steps.push({ x: cur.x, y: cur.y, stepNum: i + 1, dir });
      if (cur.x === config.goal.x && cur.y === config.goal.y) {
        reachesGoal = true;
        break;
      }
    }

    return { steps, blockedIndex, blockedCoord, reachesGoal };
  }, [commands, config]);

  // Play a pleasant subtle "path ready" chime the moment commands reach the target
  useEffect(() => {
    if (preview.reachesGoal && !running && !goalBurst) {
      if (!pathReadyChimedRef.current) {
        pathReadyChimedRef.current = true;
        audioManager.playRobotPathReady(calmMode);
      }
    } else {
      pathReadyChimedRef.current = false;
    }
  }, [preview.reachesGoal, running, goalBurst, calmMode]);

  const addCommand = useCallback(
    (dir: Direction) => {
      if (running || goalBurst || commands.length >= config.maxSteps) return;
      setBlockedCell(null);
      audioManager.playRobotDirectionTone(dir, calmMode);
      setCommands((prev) => [...prev, dir]);
    },
    [running, goalBurst, commands.length, config.maxSteps, calmMode]
  );

  const removeLastCommand = useCallback(() => {
    if (running || goalBurst || commands.length === 0) return;
    setBlockedCell(null);
    audioManager.playRobotDirectionTone('undo', calmMode);
    setCommands((prev) => prev.slice(0, -1));
  }, [running, goalBurst, commands.length, calmMode]);

  const removeCommandAt = (index: number) => {
    if (running || goalBurst) return;
    setBlockedCell(null);
    audioManager.playRobotDirectionTone('undo', calmMode);
    setCommands((prev) => prev.filter((_, idx) => idx !== index));
  };

  const resetRun = useCallback(() => {
    clearRunTimer();
    audioManager.playRobotDirectionTone('reset', calmMode);
    setCommands([]);
    setRobotPos(config.start);
    setRobotFacing('right');
    setRunning(false);
    setActiveStepIdx(null);
    setBlockedCell(null);
    setGoalBurst(false);
  }, [clearRunTimer, config.start, calmMode]);

  const runProgram = useCallback(() => {
    if (running || goalBurst || commands.length === 0) return;
    clearRunTimer();
    audioManager.playObjectSound('robotStart', calmMode);
    setRunning(true);
    setBlockedCell(null);
    setActiveStepIdx(null);

    let current = { ...config.start };
    setRobotPos(current);
    setRobotFacing(commands[0] ?? 'right');

    let stepIdx = 0;
    timerRef.current = window.setInterval(() => {
      if (stepIdx >= commands.length) {
        clearRunTimer();
        setRunning(false);
        setActiveStepIdx(null);
        if (current.x === config.goal.x && current.y === config.goal.y) {
          audioManager.playObjectSound('robotGoal', calmMode);
          setGoalBurst(true);
          window.setTimeout(() => onSuccess(successMessage), 460);
        } else {
          setShowHint(true);
          setRobotPos(config.start);
          setRobotFacing('right');
          onRetry(retryMessage);
        }
        return;
      }

      const dir = commands[stepIdx];
      setActiveStepIdx(stepIdx);
      setRobotFacing(dir);

      const next = moveCoord(current, dir);
      const outOfBounds =
        next.x < 0 || next.y < 0 || next.x >= config.gridSize || next.y >= config.gridSize;
      const hitObstacle = config.obstacles.some((o) => o.x === next.x && o.y === next.y);

      if (outOfBounds || hitObstacle) {
        clearRunTimer();
        setRunning(false);
        setActiveStepIdx(null);
        if (!outOfBounds) {
          setBlockedCell(next);
        }
        setShowHint(true);
        audioManager.playObjectSound('robotBlocked', calmMode);
        void audioManager.playInstruction('robotics_coding_obstacle');
        onRetry('Ой, жолда кедергі бар! Бос торкөзге қарай басқа бағыт таңда.', {
          skipAudio: true,
        });
        window.setTimeout(() => {
          setRobotPos(config.start);
          setRobotFacing('right');
        }, 700);
        return;
      }

      current = next;
      setRobotPos(current);
      audioManager.playRobotStep(stepIdx + 1, calmMode);
      stepIdx += 1;

      if (current.x === config.goal.x && current.y === config.goal.y) {
        clearRunTimer();
        setRunning(false);
        setActiveStepIdx(null);
        audioManager.playObjectSound('robotGoal', calmMode);
        setGoalBurst(true);
        window.setTimeout(() => onSuccess(successMessage), 480);
      }
    }, 460);
  }, [
    running,
    goalBurst,
    commands,
    clearRunTimer,
    config,
    calmMode,
    onSuccess,
    successMessage,
    onRetry,
    retryMessage,
  ]);

  // Desktop keyboard convenience
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (isAge2) {
        if (e.key === 'ArrowRight' || e.key === ' ') {
          e.preventDefault();
          addCommand('right');
        }
      } else {
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          addCommand('up');
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          addCommand('down');
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          addCommand('left');
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          addCommand('right');
        }
      }
      if (e.key === 'Backspace') {
        e.preventDefault();
        removeLastCommand();
      } else if (e.key === 'Enter' && commands.length > 0) {
        e.preventDefault();
        runProgram();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isAge2, addCommand, removeLastCommand, runProgram, commands.length]);

  const renderDirIcon = (dir: Direction, cls = 'w-6 h-6') => {
    if (dir === 'up') return <ArrowUp className={cls} strokeWidth={3} />;
    if (dir === 'down') return <ArrowDown className={cls} strokeWidth={3} />;
    if (dir === 'left') return <ArrowLeft className={cls} strokeWidth={3} />;
    return <ArrowRight className={cls} strokeWidth={3} />;
  };

  const targetStepCount = Math.max(optimalPath.length || 2, commands.length);
  const slotCount = Math.min(config.maxSteps, Math.max(targetStepCount, isAge2 ? 2 : 4));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-6 items-start">
      {/* Left: Crisp, Readable Robot Grid Board */}
      <div className="bg-slate-900 rounded-[28px] p-4 sm:p-5 border-2 border-slate-700 shadow-lg space-y-4">
        {/* Clean Unboxed Board HUD */}
        <div className="flex items-center justify-between gap-3 px-1 text-sm font-display font-bold text-slate-200">
          <div className="flex items-center gap-2">
            <KazakhIllustration
              name={config.goalItem.icon}
              color={config.goalItem.color}
              sizePx={26}
            />
            <span>Мақсат: {config.goalItem.label}</span>
          </div>
          <div className="flex items-center gap-2 tabular-nums">
            {preview.reachesGoal ? (
              <span className="text-emerald-300 flex items-center gap-1">
                <Check className="w-4 h-4" strokeWidth={3} />
                Жол дайын
              </span>
            ) : (
              <span className="text-sky-200">
                Қадам: {commands.length} / {optimalPath.length || config.maxSteps}
              </span>
            )}
          </div>
        </div>

        {/* Grid Matrix */}
        <div
          className="mx-auto grid gap-2.5 sm:gap-3"
          style={{
            gridTemplateColumns: `repeat(${config.gridSize}, minmax(0, 1fr))`,
            maxWidth: config.gridSize === 3 ? '360px' : '420px',
          }}
        >
          {Array.from({ length: config.gridSize * config.gridSize }).map((_, idx) => {
            const x = idx % config.gridSize;
            const y = Math.floor(idx / config.gridSize);
            const isStart = config.start.x === x && config.start.y === y;
            const isRobot = robotPos.x === x && robotPos.y === y;
            const isGoal = config.goal.x === x && config.goal.y === y;
            const isObstacle = config.obstacles.some((o) => o.x === x && o.y === y);
            const isBlockedHit = blockedCell?.x === x && blockedCell?.y === y;
            const previewStep = !running
              ? preview.steps.find((s) => s.x === x && s.y === y)
              : undefined;
            const hintStep =
              showHint && !previewStep && !isGoal && !isStart
                ? optimalPath.find((h) => h.x === x && h.y === y)
                : undefined;

            return (
              <div
                key={`${x}-${y}`}
                className={`relative aspect-square rounded-2xl border-2 flex items-center justify-center transition-transform duration-200 ${
                  isBlockedHit
                    ? 'bg-red-950/80 border-red-400 ring-2 ring-red-400 scale-95'
                    : isGoal
                    ? preview.reachesGoal || goalBurst
                      ? 'bg-emerald-500/35 border-emerald-300 ring-2 ring-emerald-300/75'
                      : 'bg-emerald-500/20 border-emerald-400'
                    : isObstacle
                    ? 'bg-slate-800 border-amber-500/45'
                    : previewStep
                    ? 'bg-sky-500/25 border-sky-300'
                    : hintStep
                    ? 'bg-slate-800/95 border-cyan-400/70 border-dashed'
                    : isStart
                    ? 'bg-indigo-950/90 border-indigo-400/70'
                    : 'bg-slate-800/85 border-slate-700'
                }`}
              >
                {isGoal && <AnswerBurst3D active={goalBurst} />}

                {/* Subtle start pad indicator when robot moved away */}
                {isStart && !isRobot && (
                  <span className="text-[11px] font-display font-bold text-indigo-300 uppercase tracking-wide">
                    Бастау
                  </span>
                )}

                {isRobot ? (
                  <div
                    className={`relative flex items-center justify-center transition-transform duration-200 drop-shadow-[0_6px_10px_rgba(20,184,166,0.55)] ${
                      running ? 'scale-110' : 'scale-105'
                    } ${DIR_ROTATION[robotFacing]}`}
                  >
                    <KazakhIllustration name="robotMini" color="#14B8A6" sizePx={56} />
                  </div>
                ) : isGoal ? (
                  <div className="relative flex items-center justify-center">
                    <KazakhIllustration
                      name={config.goalItem.icon}
                      color={config.goalItem.color}
                      sizePx={50}
                    />
                    {previewStep && (
                      <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow">
                        <Check className="w-3.5 h-3.5" strokeWidth={3.5} />
                      </span>
                    )}
                  </div>
                ) : isObstacle ? (
                  <div className="relative flex flex-col items-center justify-center">
                    <KazakhIllustration name="rock" color="#94A3B8" sizePx={44} />
                    {isBlockedHit && (
                      <span className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-red-500 text-white flex items-center justify-center shadow">
                        <X className="w-4 h-4" strokeWidth={3} />
                      </span>
                    )}
                  </div>
                ) : previewStep ? (
                  <div className="flex flex-col items-center justify-center gap-0.5 text-sky-100">
                    {renderDirIcon(previewStep.dir, 'w-6 h-6 text-cyan-300')}
                    <span className="text-[11px] font-display font-black text-white tabular-nums">
                      {previewStep.stepNum}
                    </span>
                  </div>
                ) : hintStep ? (
                  <div className="flex items-center justify-center opacity-75">
                    {renderDirIcon(hintStep.dir, 'w-5 h-5 text-cyan-300')}
                  </div>
                ) : (
                  <span className="w-2 h-2 rounded-full bg-slate-600/70" aria-hidden="true" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Right: Visual Step Plan + Spatial D-Pad + Clear Actions */}
      <div className="space-y-4">
        {/* Step Slots Panel */}
        <div className="rounded-3xl bg-white/95 border-2 border-blue-200 p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between text-xs sm:text-sm font-display font-extrabold text-slate-700">
            <span>Жол жоспары</span>
            <span className="text-slate-500 tabular-nums">
              {commands.length} / {config.maxSteps} қадам
            </span>
          </div>

          <div
            className={`grid gap-2 ${
              slotCount <= 2 ? 'grid-cols-2' : slotCount === 6 ? 'grid-cols-3' : 'grid-cols-4'
            }`}
          >
            {Array.from({ length: slotCount }).map((_, i) => {
              const cmd = commands[i];
              const isBlocked = preview.blockedIndex === i;
              const isExecuting = running && activeStepIdx === i;

              if (!cmd) {
                return (
                  <div
                    key={i}
                    className="h-14 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 flex items-center justify-center text-sm font-display font-bold text-slate-400 tabular-nums"
                  >
                    {i + 1}
                  </div>
                );
              }

              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => removeCommandAt(i)}
                  disabled={running || goalBurst}
                  title="Осы қадамды өшіру"
                  className={`relative h-14 rounded-2xl border-2 flex flex-col items-center justify-center transition-transform cursor-pointer disabled:cursor-default ${
                    isExecuting
                      ? 'bg-emerald-500 border-emerald-700 text-white scale-105 shadow-md'
                      : isBlocked
                      ? 'bg-red-500 border-red-700 text-white ring-2 ring-red-200'
                      : 'bg-gradient-to-b from-amber-300 to-orange-400 border-amber-600/40 text-amber-950 hover:scale-[1.03]'
                  }`}
                >
                  {renderDirIcon(cmd, 'w-5 h-5')}
                  <span className="text-[10px] font-display font-black leading-none mt-0.5 tabular-nums">
                    {i + 1}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Spatial Direction Pad */}
        <div className="rounded-3xl bg-white/95 border-2 border-blue-200 p-4 shadow-sm space-y-4">
          {isAge2 ? (
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => addCommand('right')}
                disabled={running || goalBurst || commands.length >= config.maxSteps}
                className={`pixar-btn-arcade w-full min-h-[64px] px-6 py-3.5 rounded-2xl bg-gradient-to-b ${DIR_STYLES.right} border-3 border-white text-white font-display font-black text-lg flex items-center justify-center gap-3 cursor-pointer disabled:opacity-50`}
              >
                <ArrowRight className="w-7 h-7" strokeWidth={3} />
                <span>Алға (1 қадам)</span>
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {/* Up */}
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => addCommand('up')}
                  disabled={running || goalBurst || commands.length >= config.maxSteps}
                  aria-label={DIR_LABELS.up}
                  className={`pixar-btn-arcade min-w-[112px] min-h-[54px] px-4 py-2.5 rounded-2xl bg-gradient-to-b ${DIR_STYLES.up} border-3 border-white text-white font-display font-black text-sm flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50`}
                >
                  <ArrowUp className="w-6 h-6" strokeWidth={3} />
                  <span>{DIR_LABELS.up}</span>
                </button>
              </div>

              {/* Left · Down · Right */}
              <div className="grid grid-cols-3 gap-2">
                {(['left', 'down', 'right'] as Direction[]).map((dir) => (
                  <button
                    key={dir}
                    type="button"
                    onClick={() => addCommand(dir)}
                    disabled={running || goalBurst || commands.length >= config.maxSteps}
                    aria-label={DIR_LABELS[dir]}
                    className={`pixar-btn-arcade min-h-[54px] px-2 py-2.5 rounded-2xl bg-gradient-to-b ${DIR_STYLES[dir]} border-3 border-white text-white font-display font-black text-xs sm:text-sm flex flex-col items-center justify-center gap-0.5 cursor-pointer disabled:opacity-50`}
                  >
                    {renderDirIcon(dir, 'w-6 h-6')}
                    <span className="whitespace-nowrap">{DIR_LABELS[dir]}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Primary Play + Helper Row */}
          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={runProgram}
              disabled={running || goalBurst || commands.length === 0}
              className={`pixar-btn-arcade w-full min-h-[56px] px-6 py-3.5 rounded-2xl bg-gradient-to-b from-emerald-400 to-green-600 border-3 border-white text-white font-display font-black text-lg shadow-[0_6px_0_#15803D] flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50 whitespace-nowrap transition-transform ${
                preview.reachesGoal && !running
                  ? 'ring-4 ring-emerald-300 scale-[1.02]'
                  : ''
              }`}
            >
              <Play className="w-6 h-6 fill-current shrink-0" />
              <span>Іске қосу</span>
            </button>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  onTapSound();
                  setShowHint((v) => !v);
                }}
                disabled={running || goalBurst}
                className={`min-h-[44px] px-3.5 py-2.5 rounded-xl border-2 text-xs sm:text-sm font-display font-bold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                  showHint
                    ? 'bg-cyan-100 border-cyan-400 text-cyan-950'
                    : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Lightbulb className="w-4 h-4 shrink-0" />
                <span>Көмек</span>
              </button>

              <div className="flex items-center gap-2">
                {commands.length > 0 && (
                  <button
                    type="button"
                    onClick={removeLastCommand}
                    disabled={running || goalBurst}
                    className="min-h-[44px] px-3.5 py-2.5 rounded-xl bg-amber-100 hover:bg-amber-200 border-2 border-amber-300 text-amber-950 font-display font-bold text-xs sm:text-sm flex items-center gap-1 cursor-pointer disabled:opacity-50 whitespace-nowrap"
                  >
                    <Delete className="w-4 h-4 shrink-0" />
                    <span>Артқа</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={resetRun}
                  disabled={running || goalBurst}
                  className="min-h-[44px] px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 border-2 border-slate-300 text-slate-800 font-display font-bold text-xs sm:text-sm flex items-center gap-1 cursor-pointer disabled:opacity-50 whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4 shrink-0" />
                  <span>Тазалау</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
