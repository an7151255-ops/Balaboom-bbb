import React, { useState } from 'react';
import { BuildConstructConfig, DragSortConfig, VisualItem } from '../../types';
import { KazakhIllustration } from '../icons/KazakhIllustration';
import { AnswerBurst3D } from './AnswerBurst3D';
import { ArrowDown, Check, Hand } from 'lucide-react';

interface DragDropSortEngineProps {
  mode: 'drag-sort' | 'shape-fit' | 'build-construct' | 'creative-compose';
  dragSort?: DragSortConfig;
  build?: BuildConstructConfig;
  isAge2: boolean;
  onSuccess: (msg: string) => void;
  onRetry: (msg: string) => void;
  onTapSound: () => void;
  successMessage: string;
  retryMessage: string;
}

const PIECE_TILES = [
  'from-sky-500 to-blue-600 shadow-[0_7px_0_#1D4ED8]',
  'from-orange-500 to-rose-500 shadow-[0_7px_0_#C2410C]',
  'from-emerald-500 to-green-600 shadow-[0_7px_0_#15803D]',
  'from-violet-500 to-purple-700 shadow-[0_7px_0_#5B21B6]',
  'from-cyan-500 to-teal-600 shadow-[0_7px_0_#0F766E]',
  'from-amber-400 to-orange-500 shadow-[0_7px_0_#B45309]',
];

export const DragDropSortEngine: React.FC<DragDropSortEngineProps> = ({
  mode,
  dragSort,
  build,
  isAge2,
  onSuccess,
  onRetry,
  onTapSound,
  successMessage,
  retryMessage,
}) => {
  const [placedMap, setPlacedMap] = useState<Record<string, string[]>>({});
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [slotAssignments, setSlotAssignments] = useState<Record<string, string>>({});
  const [burstTargetId, setBurstTargetId] = useState<string | null>(null);
  const [winPending, setWinPending] = useState(false);

  if ((mode === 'build-construct' || mode === 'creative-compose') && build) {
    const usedPieceIds = new Set(Object.values(slotAssignments));
    const availablePieces = build.pieces.filter((p) => !usedPieceIds.has(p.id));

    const handleAssignSlot = (slotId: string, expectedId: string, pieceId: string) => {
      if (winPending) return;
      onTapSound();
      if (pieceId === expectedId) {
        const next = { ...slotAssignments, [slotId]: pieceId };
        setSlotAssignments(next);
        setSelectedItemId(null);
        setBurstTargetId(slotId);
        if (Object.keys(next).length === build.slots.length) {
          setWinPending(true);
          setTimeout(() => onSuccess(successMessage), 420);
        } else {
          setTimeout(() => setBurstTargetId(null), 650);
        }
      } else {
        onRetry(retryMessage);
        setSelectedItemId(null);
      }
    };

    const canvasBackdrop =
      build.mode === 'robot' || build.mode === 'gears'
        ? 'bg-gradient-to-b from-slate-900 via-blue-950 to-indigo-950 border-cyan-400'
        : build.mode === 'garden'
        ? 'bg-gradient-to-b from-sky-300 via-emerald-200 to-green-300 border-white ring-3 ring-emerald-400'
        : build.mode === 'rainbow'
        ? 'bg-gradient-to-b from-sky-300 via-amber-100 to-rose-200 border-white ring-3 ring-amber-400'
        : 'bg-gradient-to-b from-sky-300 via-cyan-100 to-indigo-200 border-white ring-3 ring-sky-400';

    return (
      <div className="space-y-6">
        <div
          className={`glass-stage-3d relative w-full h-76 sm:h-84 rounded-[30px] border-4 overflow-hidden ${canvasBackdrop}`}
        >
          {build.mode === 'bridge' && (
            <div className="absolute bottom-0 inset-x-0 h-18 bg-gradient-to-b from-cyan-400 to-blue-600 border-t-4 border-cyan-100" />
          )}
          {build.mode === 'garden' && (
            <div className="absolute bottom-0 inset-x-0 h-18 bg-gradient-to-b from-emerald-500 to-green-700 border-t-4 border-emerald-200" />
          )}
          {build.mode === 'rainbow' && (
            <svg
              viewBox="0 0 200 100"
              className="absolute inset-0 w-full h-full opacity-55 pointer-events-none"
              preserveAspectRatio="none"
            >
              <path d="M18 94 A82 76 0 0 1 182 94" fill="none" stroke="#EF4444" strokeWidth="8" />
              <path d="M30 94 A70 65 0 0 1 170 94" fill="none" stroke="#FB8C00" strokeWidth="8" />
              <path d="M42 94 A58 54 0 0 1 158 94" fill="none" stroke="#FACC15" strokeWidth="8" />
              <path d="M54 94 A46 43 0 0 1 146 94" fill="none" stroke="#22C55E" strokeWidth="8" />
              <path d="M66 94 A34 32 0 0 1 134 94" fill="none" stroke="#38BDF8" strokeWidth="8" />
            </svg>
          )}
          {(build.mode === 'gears' || build.mode === 'robot') && (
            <div className="absolute inset-0 flex items-center justify-between px-10 opacity-50 pointer-events-none">
              <div className={Object.keys(slotAssignments).length > 0 ? 'animate-spin' : ''}>
                <KazakhIllustration name="gear" color="#38BDF8" sizePx={92} />
              </div>
              <div className={Object.keys(slotAssignments).length > 0 ? 'animate-spin' : ''}>
                <KazakhIllustration name="gear" color="#FB8C00" sizePx={92} />
              </div>
            </div>
          )}

          {build.slots.map((slot) => {
            const assignedPieceId = slotAssignments[slot.id];
            const piece = build.pieces.find((p) => p.id === assignedPieceId);
            const expectedPiece = build.pieces.find((p) => p.id === slot.expectedId);

            return (
              <div
                key={slot.id}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const pid = e.dataTransfer.getData('text/plain') || selectedItemId;
                  if (pid) handleAssignSlot(slot.id, slot.expectedId, pid);
                }}
                onClick={() => {
                  if (selectedItemId) {
                    handleAssignSlot(slot.id, slot.expectedId, selectedItemId);
                  }
                }}
                style={{ left: `${slot.x}%`, top: `${slot.y}%` }}
                className={`toy-gloss-3d absolute -translate-x-1/2 -translate-y-1/2 min-w-[120px] min-h-[96px] px-3 py-2 rounded-2xl border-3 transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                  piece
                    ? 'bg-gradient-to-b from-emerald-300 to-green-500 border-white shadow-[0_6px_0_#15803D] scale-105'
                    : selectedItemId
                    ? 'bg-gradient-to-b from-amber-100 to-amber-200 border-amber-500 border-dashed ring-4 ring-amber-300/90 scale-105 shadow-lg'
                    : 'bg-white/90 border-sky-400 border-dashed hover:border-amber-400 shadow-md'
                }`}
              >
                <AnswerBurst3D active={burstTargetId === slot.id} />
                {piece ? (
                  <div className="p-1.5 rounded-xl bg-white/90 shadow-inner">
                    <KazakhIllustration name={piece.icon} color={piece.color} sizePx={62} />
                  </div>
                ) : (
                  <>
                    {expectedPiece && (
                      <div className="opacity-35 grayscale pointer-events-none">
                        <KazakhIllustration
                          name={expectedPiece.icon}
                          color={expectedPiece.color}
                          sizePx={50}
                        />
                      </div>
                    )}
                    <span className="text-[11px] sm:text-xs font-extrabold text-slate-800 text-center leading-tight">
                      {slot.label}
                    </span>
                  </>
                )}
              </div>
            );
          })}
        </div>

        <div className="space-y-3">
          <p className="text-sm sm:text-base font-display font-black text-slate-800 flex items-center justify-center gap-2">
            <Hand className="w-5 h-5 text-orange-600" />
            Бөлшекті таңдап (немесе сүйреп), сәйкес көлеңкеге қой:
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            {availablePieces.map((piece, idx) => {
              const isSelected = selectedItemId === piece.id;
              return (
                <button
                  key={piece.id}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/plain', piece.id);
                    setSelectedItemId(piece.id);
                  }}
                  onClick={() => {
                    onTapSound();
                    setSelectedItemId(isSelected ? null : piece.id);
                  }}
                  className={`pixar-card-3d toy-gloss-3d p-4 rounded-3xl border-4 border-white flex flex-col items-center gap-2 min-w-[132px] cursor-grab active:cursor-grabbing ${
                    isSelected
                      ? 'bg-gradient-to-b from-amber-300 to-orange-500 ring-4 ring-amber-200 shadow-[0_7px_0_#B45309] -translate-y-1.5'
                      : `bg-gradient-to-br ${PIECE_TILES[idx % PIECE_TILES.length]} ring-2 ring-white/50 hover:ring-amber-300`
                  }`}
                >
                  <div className="animate-gentle-float w-20 h-20 rounded-2xl bg-white/95 shadow-inner flex items-center justify-center">
                    <KazakhIllustration
                      name={piece.icon}
                      color={piece.color}
                      sizePx={isAge2 ? 68 : 60}
                    />
                  </div>
                  <span
                    className="font-display font-black text-sm sm:text-base text-white"
                    style={{ textShadow: '0 1.5px 0 rgba(15,23,42,0.35)' }}
                  >
                    {piece.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (!dragSort) return null;

  const placedItemIds = new Set(Object.values(placedMap).flat());
  const remainingItems = dragSort.items.filter((it) => !placedItemIds.has(it.id));

  const tryPlaceItem = (bucketId: string, acceptTrait: string, item: VisualItem) => {
    if (winPending) return;
    onTapSound();
    if (item.trait === acceptTrait) {
      const next = {
        ...placedMap,
        [bucketId]: [...(placedMap[bucketId] || []), item.id],
      };
      setPlacedMap(next);
      setSelectedItemId(null);
      setBurstTargetId(bucketId);

      const totalPlaced = Object.values(next).flat().length;
      if (totalPlaced === dragSort.items.length) {
        setWinPending(true);
        setTimeout(() => onSuccess(successMessage), 420);
      } else {
        setTimeout(() => setBurstTargetId(null), 650);
      }
    } else {
      onRetry(retryMessage);
      setSelectedItemId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Tactile 3D Items Tray */}
      <div className="glass-stage-3d min-h-[150px] rounded-[30px] bg-gradient-to-r from-sky-200 via-cyan-100 to-indigo-200 border-4 border-white ring-2 ring-cyan-300 p-4 flex flex-wrap items-center justify-center gap-4">
        {remainingItems.length === 0 ? (
          <div className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-emerald-500 border-2 border-white text-white font-display font-black text-lg shadow-md">
            <Check className="w-6 h-6" />
            Барлығы орналастырылды!
          </div>
        ) : (
          remainingItems.map((item, idx) => {
            const isSelected = selectedItemId === item.id;
            return (
              <button
                key={item.id}
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData('text/plain', item.id);
                  setSelectedItemId(item.id);
                }}
                onClick={() => {
                  onTapSound();
                  if (dragSort.buckets.length === 1) {
                    tryPlaceItem(dragSort.buckets[0].id, dragSort.buckets[0].acceptTrait, item);
                  } else {
                    setSelectedItemId(isSelected ? null : item.id);
                  }
                }}
                className={`pixar-card-3d toy-gloss-3d p-4 rounded-3xl border-4 border-white flex flex-col items-center gap-2 min-w-[132px] cursor-grab active:cursor-grabbing ${
                  isSelected
                    ? 'bg-gradient-to-b from-amber-300 to-orange-500 ring-4 ring-amber-200 shadow-[0_7px_0_#B45309] -translate-y-1.5'
                    : `bg-gradient-to-br ${PIECE_TILES[idx % PIECE_TILES.length]} ring-2 ring-white/50 hover:ring-amber-300`
                }`}
              >
                <div className="animate-gentle-float w-20 h-20 rounded-2xl bg-white/95 shadow-inner flex items-center justify-center">
                  <KazakhIllustration
                    name={item.icon}
                    color={item.color}
                    count={item.count}
                    sizePx={isAge2 ? 72 : 62}
                  />
                </div>
                <span
                  className="font-display font-black text-base text-white"
                  style={{ textShadow: '0 1.5px 0 rgba(15,23,42,0.35)' }}
                >
                  {item.label}
                </span>
              </button>
            );
          })
        )}
      </div>

      {remainingItems.length > 0 && (
        <div className="flex items-center justify-center gap-2 text-sm sm:text-base font-display font-black text-slate-800">
          <ArrowDown className={`w-5 h-5 ${selectedItemId ? 'text-orange-500 animate-bounce' : 'text-sky-600'}`} />
          <span>
            {dragSort.buckets.length === 1
              ? 'Затты басып, ішіне сал!'
              : selectedItemId
              ? 'Енді сәйкес жәшікті (себетті) бас!'
              : 'Затты сүйреп немесе түртіп, сәйкес орнына қой'}
          </span>
        </div>
      )}

      {/* Target 3D Sorting Stations */}
      <div
        className={`grid gap-4 ${
          dragSort.buckets.length === 1
            ? 'grid-cols-1 max-w-md mx-auto'
            : dragSort.buckets.length === 2
            ? 'grid-cols-1 sm:grid-cols-2'
            : 'grid-cols-1 sm:grid-cols-3'
        }`}
      >
        {dragSort.buckets.map((bucket, idx) => {
          const itemsInBucket = (placedMap[bucket.id] || [])
            .map((id) => dragSort.items.find((i) => i.id === id))
            .filter(Boolean) as VisualItem[];

          const isShapeFit = mode === 'shape-fit';
          const bucketGrads = [
            'from-emerald-400 via-green-500 to-teal-600 shadow-[0_9px_0_#15803D]',
            'from-sky-400 via-blue-500 to-indigo-600 shadow-[0_9px_0_#1D4ED8]',
            'from-amber-400 via-orange-500 to-rose-500 shadow-[0_9px_0_#C2410C]',
          ];

          return (
            <div
              key={bucket.id}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const itemId = e.dataTransfer.getData('text/plain') || selectedItemId;
                const found = dragSort.items.find((i) => i.id === itemId);
                if (found) tryPlaceItem(bucket.id, bucket.acceptTrait, found);
              }}
              onClick={() => {
                if (selectedItemId) {
                  const found = dragSort.items.find((i) => i.id === selectedItemId);
                  if (found) tryPlaceItem(bucket.id, bucket.acceptTrait, found);
                }
              }}
              className={`pixar-card-3d toy-gloss-3d p-5 rounded-[30px] border-4 border-white transition-all flex flex-col items-center justify-center gap-2.5 min-h-[180px] cursor-pointer ${
                selectedItemId
                  ? 'bg-gradient-to-b from-amber-300 to-orange-500 ring-4 ring-amber-200 scale-[1.02] shadow-[0_9px_0_#B45309]'
                  : `bg-gradient-to-br ${bucketGrads[idx % bucketGrads.length]} ring-2 ring-white/60 hover:ring-amber-300`
              }`}
            >
              <AnswerBurst3D active={burstTargetId === bucket.id} />
              <div
                className={`p-3 rounded-2xl bg-white/95 shadow-inner ${
                  isShapeFit ? 'border-3 border-dashed border-sky-400' : 'border-2 border-white'
                }`}
              >
                <KazakhIllustration name={bucket.icon} color={bucket.color} sizePx={70} />
              </div>
              <span
                className="font-display font-black text-xl text-white"
                style={{ textShadow: '0 2px 0 rgba(15,23,42,0.35)' }}
              >
                {bucket.label}
              </span>

              {itemsInBucket.length > 0 && (
                <div className="flex flex-wrap justify-center gap-1.5 mt-1">
                  {itemsInBucket.map((placed) => (
                    <div
                      key={placed.id}
                      className="p-1.5 rounded-xl bg-white border-2 border-emerald-300 shadow-sm"
                    >
                      <KazakhIllustration name={placed.icon} color={placed.color} sizePx={34} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
