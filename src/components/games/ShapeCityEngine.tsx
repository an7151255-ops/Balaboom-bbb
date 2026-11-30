import React, { useEffect, useId, useRef, useState } from 'react';
import { AgeGroup } from '../../types';
import { AnswerBurst3D } from './AnswerBurst3D';
import { Check, Hand, Shapes, Sparkles } from 'lucide-react';

interface ShapeCityEngineProps {
  activityId: string;
  ageGroup: AgeGroup;
  calmMode?: boolean;
  onSuccess: (msg: string) => void;
  onRetry: (msg: string) => void;
  onTapSound: () => void;
  successMessage: string;
}

type ShapeKind = 'circle' | 'square' | 'triangle' | 'rectangle' | 'diamond';
type PhotoKey = 'clock' | 'roof' | 'cube' | 'bus';
type CityPieceId = 'wall' | 'roof' | 'door' | 'window' | 'sun';

interface ShapeMeta {
  kind: ShapeKind;
  label: string;
  color: string;
  tileBg: string;
}

const SHAPE_META: Record<ShapeKind, ShapeMeta> = {
  circle: {
    kind: 'circle',
    label: 'Дөңгелек',
    color: '#F59E0B',
    tileBg: 'from-amber-400 via-orange-500 to-amber-600 shadow-[0_7px_0_#B45309]',
  },
  square: {
    kind: 'square',
    label: 'Шаршы',
    color: '#3B82F6',
    tileBg: 'from-sky-400 via-blue-500 to-indigo-600 shadow-[0_7px_0_#1D4ED8]',
  },
  triangle: {
    kind: 'triangle',
    label: 'Үшбұрыш',
    color: '#EF4444',
    tileBg: 'from-rose-400 via-red-500 to-rose-600 shadow-[0_7px_0_#9F1239]',
  },
  rectangle: {
    kind: 'rectangle',
    label: 'Тіктөртбұрыш',
    color: '#10B981',
    tileBg: 'from-emerald-400 via-green-500 to-teal-600 shadow-[0_7px_0_#15803D]',
  },
  diamond: {
    kind: 'diamond',
    label: 'Ромб',
    color: '#A855F7',
    tileBg: 'from-violet-400 via-purple-500 to-fuchsia-600 shadow-[0_7px_0_#6B21A8]',
  },
};

const PHOTO_ASSETS: Record<
  PhotoKey,
  {
    src: string;
    title: string;
    shape: ShapeKind;
    alt: string;
    fallbackBg: string;
  }
> = {
  clock: {
    src: '/src/assets/images/shape_clock_round_1795697355151.jpg',
    title: 'Қала сағаты',
    shape: 'circle',
    alt: 'Қызыл және алтын түсті дөңгелек қала сағаты',
    fallbackBg: 'from-sky-100 to-rose-100',
  },
  roof: {
    src: '/src/assets/images/shape_roof_triangle_1795697355846.jpg',
    title: 'Ағаш шатыр',
    shape: 'triangle',
    alt: 'Үшбұрыш пішінді қызыл ағаш шатыр',
    fallbackBg: 'from-sky-100 to-amber-100',
  },
  cube: {
    src: '/src/assets/images/shape_cube_square_1795697355828.jpg',
    title: 'Текше терезе',
    shape: 'square',
    alt: 'Көк түсті шаршы ағаш текше терезе',
    fallbackBg: 'from-sky-100 to-blue-100',
  },
  bus: {
    src: '/src/assets/images/shape_bus_rect_1795697358136.jpg',
    title: 'Сары автобус',
    shape: 'rectangle',
    alt: 'Сары түсті тіктөртбұрыш пішінді мектеп автобусы',
    fallbackBg: 'from-sky-100 to-yellow-100',
  },
};

const CITY_BACKDROP_SRC = '/src/assets/images/shape_city_meadow_1795697354963.jpg';

interface CitySlotDef {
  id: CityPieceId;
  shape: ShapeKind;
  title: string;
  hintText: string;
  requires: CityPieceId[];
  earlyHint: string;
  burstPos: { x: number; y: number };
}

const ALL_CITY_SLOTS: Record<CityPieceId, CitySlotDef> = {
  wall: {
    id: 'wall',
    shape: 'square',
    title: 'Шаршы қабырға',
    hintText: 'Үйдің қабырғасын қой',
    requires: [],
    earlyHint: '',
    burstPos: { x: 50, y: 69 },
  },
  roof: {
    id: 'roof',
    shape: 'triangle',
    title: 'Үшбұрыш шатыр',
    hintText: 'Шатырды қабырғаның үстіне қой',
    requires: ['wall'],
    earlyHint: 'Шатыр ауада тұра алмайды! Алдымен шаршы қабырғаны орнат!',
    burstPos: { x: 50, y: 37 },
  },
  door: {
    id: 'door',
    shape: 'rectangle',
    title: 'Тіктөртбұрыш есік',
    hintText: 'Қабырғаға есік орнат',
    requires: ['wall'],
    earlyHint: 'Алдымен үйдің шаршы қабырғасын тұрғызып алайық!',
    burstPos: { x: 50, y: 78 },
  },
  window: {
    id: 'window',
    shape: 'diamond',
    title: 'Ромб терезе',
    hintText: 'Шатырға ромб терезе қой',
    requires: ['roof'],
    earlyHint: 'Алдымен үшбұрыш шатырды орнат, содан соң шатыр терезесін қоямыз!',
    burstPos: { x: 50, y: 39 },
  },
  sun: {
    id: 'sun',
    shape: 'circle',
    title: 'Дөңгелек күн',
    hintText: 'Аспанға күн орнат',
    requires: [],
    earlyHint: '',
    burstPos: { x: 18, y: 21 },
  },
};

type ShapeCityRound =
  | {
      id: string;
      mode: 'photo-to-shape';
      prompt: string;
      photo: PhotoKey;
      choices: ShapeKind[];
      correctShape: ShapeKind;
      successBanner: string;
      retryHint: string;
    }
  | {
      id: string;
      mode: 'shape-to-photo';
      prompt: string;
      targetShape: ShapeKind;
      photos: PhotoKey[];
      correctPhoto: PhotoKey;
      successBanner: string;
      retryHint: string;
    }
  | {
      id: string;
      mode: 'city-builder';
      prompt: string;
      pieceOrder: CityPieceId[];
      trayOrder: CityPieceId[];
      successBanner: string;
    };

const ROUNDS_BY_AGE: Record<AgeGroup, ShapeCityRound[]> = {
  '2': [
    {
      id: 'sc2_1',
      mode: 'photo-to-shape',
      prompt: '1-айналым: Қала сағаты қандай пішінге ұқсайды?',
      photo: 'clock',
      choices: ['circle', 'square'],
      correctShape: 'circle',
      successBanner: 'Дұрыс! Қала сағаты дөп-дөңгелек!',
      retryHint: 'Сағаттың шетіне қарашы — бұрышы жоқ, домалақ!',
    },
    {
      id: 'sc2_2',
      mode: 'city-builder',
      prompt: '2-айналым: Пішіндер қаласында кішкентай үй салайық!',
      pieceOrder: ['wall', 'roof'],
      trayOrder: ['roof', 'wall'],
      successBanner: 'Алақай! Шаршы қабырға мен үшбұрыш шатырдан үй салынды!',
    },
  ],
  '3': [
    {
      id: 'sc3_1',
      mode: 'photo-to-shape',
      prompt: '1-айналым: 3D суреттегі ағаш шатыр қай пішінге ұқсайды?',
      photo: 'roof',
      choices: ['circle', 'triangle', 'square'],
      correctShape: 'triangle',
      successBanner: 'Дәл таптың! Шатырдың 3 бұрышы бар — ол үшбұрыш!',
      retryHint: 'Шатырдың үшкір төбесі мен 3 бұрышын санап көрші!',
    },
    {
      id: 'sc3_2',
      mode: 'photo-to-shape',
      prompt: '2-айналым: Мына 3D суреттегі көк текшенің пішіні қандай?',
      photo: 'cube',
      choices: ['square', 'triangle', 'circle'],
      correctShape: 'square',
      successBanner: 'Керемет! Текшенің 4 тең қабырғасы бар — ол шаршы!',
      retryHint: 'Текшенің 4 тең бұрышы мен 4 қабырғасына қара!',
    },
    {
      id: 'sc3_3',
      mode: 'city-builder',
      prompt: '3-айналым: Пішіндер қаласындағы үй мен күнді орналастыр!',
      pieceOrder: ['wall', 'roof', 'sun'],
      trayOrder: ['sun', 'roof', 'wall'],
      successBanner: 'Тамаша сәулетші! Үй де, жарқыраған күн де дайын!',
    },
  ],
  '4': [
    {
      id: 'sc4_1',
      mode: 'photo-to-shape',
      prompt: '1-айналым: Қаладағы сары автобустың пішіні қайсы?',
      photo: 'bus',
      choices: ['rectangle', 'square', 'triangle', 'circle'],
      correctShape: 'rectangle',
      successBanner: 'Жарайсың! Автобус ұзынша келген — тіктөртбұрыш пішінді!',
      retryHint: 'Автобус шаршыдан ұзынырақ, 4 бұрышы бар пішін!',
    },
    {
      id: 'sc4_2',
      mode: 'shape-to-photo',
      prompt: '2-айналым: Мына пішінге сәйкес келетін 3D суретті тап!',
      targetShape: 'square',
      photos: ['clock', 'cube', 'bus'],
      correctPhoto: 'cube',
      successBanner: 'Дұрыс! Көк текше терезенің төрт жағы да тең — ол шаршы!',
      retryHint: 'Қай 3D заттың барлық 4 қабырғасы бірдей тең?',
    },
    {
      id: 'sc4_3',
      mode: 'city-builder',
      prompt: '3-айналым: Пішіндер қаласындағы әдемі үйді логикалық ретпен сал!',
      pieceOrder: ['wall', 'roof', 'door', 'window', 'sun'],
      trayOrder: ['roof', 'sun', 'wall', 'window', 'door'],
      successBanner: 'Ғажап қала! Барлық 5 пішін өз орнын тауып, үй жайнады!',
    },
  ],
};

const Shape3DBlock: React.FC<{ kind: ShapeKind; size?: number }> = ({ kind, size = 68 }) => {
  const uid = useId().replace(/:/g, '');

  if (kind === 'circle') {
    return (
      <svg width={size} height={size} viewBox="0 0 80 80" fill="none">
        <defs>
          <radialGradient id={`c3d-${uid}`} cx="34%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#FEF9C3" />
            <stop offset="48%" stopColor="#FACC15" />
            <stop offset="100%" stopColor="#EA580C" />
          </radialGradient>
        </defs>
        <circle cx="40" cy="40" r="30" fill={`url(#c3d-${uid})`} stroke="#FFFFFF" strokeWidth="3.5" />
        <ellipse cx="29" cy="26" rx="8" ry="4.5" transform="rotate(-28 29 26)" fill="#FFFFFF" opacity="0.65" />
      </svg>
    );
  }

  if (kind === 'square') {
    return (
      <svg width={size} height={size} viewBox="0 0 80 80" fill="none">
        <defs>
          <linearGradient id={`s3d-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#93C5FD" />
            <stop offset="50%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
        </defs>
        <rect x="13" y="13" width="54" height="54" rx="10" fill={`url(#s3d-${uid})`} stroke="#FFFFFF" strokeWidth="3.5" />
        <rect x="19" y="19" width="42" height="10" rx="5" fill="#FFFFFF" opacity="0.35" />
      </svg>
    );
  }

  if (kind === 'triangle') {
    return (
      <svg width={size} height={size} viewBox="0 0 80 80" fill="none">
        <defs>
          <linearGradient id={`t3d-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FDA4AF" />
            <stop offset="50%" stopColor="#EF4444" />
            <stop offset="100%" stopColor="#B91C1C" />
          </linearGradient>
        </defs>
        <path
          d="M40 11 L70 65 C71 67, 69 69, 67 69 H13 C11 69, 9 67, 10 65 Z"
          fill={`url(#t3d-${uid})`}
          stroke="#FFFFFF"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path d="M38 20 L22 54" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.45" />
      </svg>
    );
  }

  if (kind === 'rectangle') {
    return (
      <svg width={size} height={size} viewBox="0 0 80 80" fill="none">
        <defs>
          <linearGradient id={`r3d-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6EE7B7" />
            <stop offset="50%" stopColor="#10B981" />
            <stop offset="100%" stopColor="#047857" />
          </linearGradient>
        </defs>
        <rect x="8" y="21" width="64" height="38" rx="9" fill={`url(#r3d-${uid})`} stroke="#FFFFFF" strokeWidth="3.5" />
        <rect x="14" y="26" width="52" height="8" rx="4" fill="#FFFFFF" opacity="0.38" />
      </svg>
    );
  }

  // diamond
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none">
      <defs>
        <linearGradient id={`d3d-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E9D5FF" />
          <stop offset="50%" stopColor="#A855F7" />
          <stop offset="100%" stopColor="#6B21A8" />
        </linearGradient>
      </defs>
      <path
        d="M40 9 L69 40 L40 71 L11 40 Z"
        fill={`url(#d3d-${uid})`}
        stroke="#FFFFFF"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path d="M39 18 L24 38" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.48" />
    </svg>
  );
};

const CityPhoto3D: React.FC<{
  photoKey: PhotoKey;
  highlightOverlay?: ShapeKind | null;
  className?: string;
}> = ({ photoKey, highlightOverlay, className = '' }) => {
  const asset = PHOTO_ASSETS[photoKey];
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div
      className={`relative overflow-hidden rounded-[26px] border-4 border-white bg-gradient-to-br ${asset.fallbackBg} shadow-inner ${className}`}
    >
      {!imgFailed ? (
        <img
          src={asset.src}
          alt={asset.alt}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover select-none"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center p-4">
          <Shape3DBlock kind={asset.shape} size={112} />
        </div>
      )}

      {/* Glowing Geometric Proof Overlay when child solves the photo match! */}
      {highlightOverlay && (
        <svg
          viewBox="0 0 200 200"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          {highlightOverlay === 'circle' && (
            <circle
              cx="100"
              cy="100"
              r="78"
              fill="none"
              stroke="#10B981"
              strokeWidth="8"
              strokeDasharray="14 8"
            />
          )}
          {highlightOverlay === 'square' && (
            <rect
              x="44"
              y="44"
              width="112"
              height="112"
              rx="10"
              fill="none"
              stroke="#10B981"
              strokeWidth="8"
              strokeDasharray="14 8"
            />
          )}
          {highlightOverlay === 'triangle' && (
            <polygon
              points="100,26 174,162 26,162"
              fill="none"
              stroke="#10B981"
              strokeWidth="8"
              strokeLinejoin="round"
              strokeDasharray="14 8"
            />
          )}
          {highlightOverlay === 'rectangle' && (
            <rect
              x="22"
              y="62"
              width="156"
              height="90"
              rx="12"
              fill="none"
              stroke="#10B981"
              strokeWidth="8"
              strokeDasharray="14 8"
            />
          )}
        </svg>
      )}
    </div>
  );
};

export const ShapeCityEngine: React.FC<ShapeCityEngineProps> = ({
  activityId,
  ageGroup,
  calmMode = false,
  onSuccess,
  onRetry,
  onTapSound,
  successMessage,
}) => {
  const uid = useId().replace(/:/g, '');
  const rounds = ROUNDS_BY_AGE[ageGroup] || ROUNDS_BY_AGE['3'];

  const [roundIdx, setRoundIdx] = useState(0);
  const [roundSolved, setRoundSolved] = useState(false);
  const [wrongId, setWrongId] = useState<string | null>(null);

  // City builder state
  const [placedPieces, setPlacedPieces] = useState<CityPieceId[]>([]);
  const [selectedPieceId, setSelectedPieceId] = useState<CityPieceId | null>(null);
  const [burstPos, setBurstPos] = useState<{ x: number; y: number } | null>(null);
  const [draggingId, setDraggingId] = useState<CityPieceId | null>(null);
  const [dragPos, setDragPos] = useState({ x: 0, y: 0 });
  const [hoverSlotId, setHoverSlotId] = useState<CityPieceId | null>(null);
  const [backdropFailed, setBackdropFailed] = useState(false);

  const timerRef = useRef<number | null>(null);
  const slotRefs = useRef<Partial<Record<CityPieceId, SVGGElement | null>>>({});
  const dragStartRef = useRef<{
    x: number;
    y: number;
    id: CityPieceId;
    moved: boolean;
  } | null>(null);

  const currentRound = rounds[Math.min(roundIdx, rounds.length - 1)];

  useEffect(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setRoundIdx(0);
    setRoundSolved(false);
    setWrongId(null);
    setPlacedPieces([]);
    setSelectedPieceId(null);
    setBurstPos(null);
    setDraggingId(null);
    setHoverSlotId(null);
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [activityId, ageGroup]);

  const advanceOrWin = () => {
    setRoundSolved(true);
    const isLast = roundIdx >= rounds.length - 1;
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      if (isLast) {
        onSuccess(successMessage);
      } else {
        setRoundSolved(false);
        setWrongId(null);
        setPlacedPieces([]);
        setSelectedPieceId(null);
        setBurstPos(null);
        setRoundIdx((r) => r + 1);
      }
    }, 1350);
  };

  // Handler for Round 1/2 photo-to-shape & shape-to-photo
  const handlePickChoice = (id: string, isCorrect: boolean, retryMsg: string) => {
    if (roundSolved) return;
    onTapSound();
    if (isCorrect) {
      setWrongId(null);
      advanceOrWin();
    } else {
      setWrongId(id);
      onRetry(retryMsg);
      window.setTimeout(() => setWrongId(null), 600);
    }
  };

  // Attempt placing a piece into a target city slot
  const tryPlaceCityPiece = (pieceId: CityPieceId, targetSlotId: CityPieceId) => {
    if (roundSolved || currentRound.mode !== 'city-builder') return;
    if (placedPieces.includes(targetSlotId) || placedPieces.includes(pieceId)) return;

    onTapSound();

    if (pieceId !== targetSlotId) {
      const targetDef = ALL_CITY_SLOTS[targetSlotId];
      const chosenMeta = SHAPE_META[ALL_CITY_SLOTS[pieceId].shape];
      const targetMeta = SHAPE_META[targetDef.shape];
      setWrongId(pieceId);
      onRetry(
        `Бұл ${chosenMeta.label}, ал мұнда ${targetMeta.label.toLowerCase()} пішінді «${targetDef.title.toLowerCase()}» керек!`
      );
      setSelectedPieceId(null);
      window.setTimeout(() => setWrongId(null), 650);
      return;
    }

    const slotDef = ALL_CITY_SLOTS[targetSlotId];
    const missingReq = slotDef.requires.find((req) => !placedPieces.includes(req));
    if (missingReq) {
      setWrongId(pieceId);
      onRetry(slotDef.earlyHint);
      setSelectedPieceId(null);
      window.setTimeout(() => setWrongId(null), 650);
      return;
    }

    const nextPlaced = [...placedPieces, pieceId];
    setPlacedPieces(nextPlaced);
    setSelectedPieceId(null);
    setWrongId(null);
    setBurstPos(slotDef.burstPos);

    if (nextPlaced.length >= currentRound.pieceOrder.length) {
      advanceOrWin();
    } else {
      window.setTimeout(() => setBurstPos(null), 700);
    }
  };

  // Detect which empty blueprint slot contains pointer coordinates (x, y)
  const findHitSlot = (clientX: number, clientY: number): CityPieceId | null => {
    if (currentRound.mode !== 'city-builder') return null;
    // Check smaller inner slots before outer wall so door/window win over wall hitboxes!
    const checkOrder: CityPieceId[] = ['door', 'window', 'sun', 'roof', 'wall'];
    for (const id of checkOrder) {
      if (!currentRound.pieceOrder.includes(id) || placedPieces.includes(id)) continue;
      const el = slotRefs.current[id];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      // Slight generous touch padding (+10px)
      if (
        clientX >= r.left - 10 &&
        clientX <= r.right + 10 &&
        clientY >= r.top - 10 &&
        clientY <= r.bottom + 10
      ) {
        return id;
      }
    }
    return null;
  };

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (!dragStartRef.current) return;
      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;
      if (!dragStartRef.current.moved && Math.hypot(dx, dy) > 8) {
        dragStartRef.current.moved = true;
        setDraggingId(dragStartRef.current.id);
        setSelectedPieceId(dragStartRef.current.id);
      }
      if (dragStartRef.current.moved) {
        setDragPos({ x: e.clientX, y: e.clientY });
        setHoverSlotId(findHitSlot(e.clientX, e.clientY));
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!dragStartRef.current) return;
      const info = dragStartRef.current;
      dragStartRef.current = null;

      if (!info.moved) {
        // Tap behavior: toggle selection in tray
        onTapSound();
        setSelectedPieceId((prev) => (prev === info.id ? null : info.id));
      } else {
        const hitSlot = findHitSlot(e.clientX, e.clientY);
        if (hitSlot) {
          tryPlaceCityPiece(info.id, hitSlot);
        }
      }
      setDraggingId(null);
      setHoverSlotId(null);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  });

  const renderCityBuilder = (round: Extract<ShapeCityRound, { mode: 'city-builder' }>) => {
    const hasWall = placedPieces.includes('wall');
    const hasRoof = placedPieces.includes('roof');
    const hasDoor = placedPieces.includes('door');
    const hasWindow = placedPieces.includes('window');
    const hasSun = placedPieces.includes('sun');

    const wallReady = true;
    const roofReady = hasWall;
    const doorReady = hasWall;
    const windowReady = hasRoof;

    const nextPendingId = round.pieceOrder.find((id) => !placedPieces.includes(id));
    const nextHint = nextPendingId ? ALL_CITY_SLOTS[nextPendingId].hintText : '';

    return (
      <div className="space-y-4">
        {/* Interactive 3D City Panorama + Blueprint House Stage */}
        <div
          className={`relative mx-auto w-full max-w-[680px] aspect-[16/9] rounded-[30px] border-4 overflow-hidden transition-all shadow-[0_12px_0_#5B21B6,0_22px_36px_rgba(76,29,149,0.34)] ${
            roundSolved
              ? 'border-white ring-4 ring-emerald-300'
              : 'border-white ring-3 ring-violet-300'
          }`}
        >
          {/* 3D Generated City Meadow Backdrop */}
          {!backdropFailed ? (
            <img
              src={CITY_BACKDROP_SRC}
              alt="Пішіндер қаласының 3D көрінісі"
              referrerPolicy="no-referrer"
              onError={() => setBackdropFailed(true)}
              className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-b from-sky-300 via-sky-100 to-emerald-400" />
          )}

          {/* Soft vignette so center blueprint reads crystal-clear */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/20 via-transparent to-sky-900/10 pointer-events-none" />

          {burstPos && (
            <div
              className="absolute pointer-events-none z-20"
              style={{
                left: `${burstPos.x}%`,
                top: `${burstPos.y}%`,
                transform: 'translate(-50%, -50%)',
              }}
            >
              <AnswerBurst3D active />
            </div>
          )}

          {/* Interactive SVG House & Sky Blueprint */}
          <svg
            viewBox="0 0 640 360"
            className="relative z-10 w-full h-full select-none block"
          >
            <defs>
              <linearGradient id={`wall3d-${uid}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#93C5FD" />
                <stop offset="55%" stopColor="#3B82F6" />
                <stop offset="100%" stopColor="#1D4ED8" />
              </linearGradient>
              <linearGradient id={`roof3d-${uid}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FDA4AF" />
                <stop offset="50%" stopColor="#EF4444" />
                <stop offset="100%" stopColor="#B91C1C" />
              </linearGradient>
              <linearGradient id={`door3d-${uid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FDBA74" />
                <stop offset="50%" stopColor="#F97316" />
                <stop offset="100%" stopColor="#C2410C" />
              </linearGradient>
              <radialGradient id={`sun3d-${uid}`} cx="36%" cy="32%" r="70%">
                <stop offset="0%" stopColor="#FEF9C3" />
                <stop offset="50%" stopColor="#FACC15" />
                <stop offset="100%" stopColor="#EA580C" />
              </radialGradient>
            </defs>

            {/* Cobblestone House Foundation Pad */}
            <ellipse cx="320" cy="324" rx="135" ry="15" fill="#0F172A" opacity="0.28" />
            <rect
              x="212"
              y="314"
              width="216"
              height="14"
              rx="7"
              fill="#CBD5E1"
              stroke="#FFFFFF"
              strokeWidth="2.5"
            />

            {/* 1. SUN SLOT (Top-Left Sky) */}
            {round.pieceOrder.includes('sun') && (
              <g
                ref={(el) => {
                  slotRefs.current.sun = el;
                }}
                onClick={() => {
                  if (selectedPieceId) tryPlaceCityPiece(selectedPieceId, 'sun');
                }}
                className={!hasSun ? 'cursor-pointer' : ''}
              >
                {hasSun ? (
                  <g transform="translate(115, 76)">
                    <circle cx="0" cy="0" r="56" fill="#FEF08A" opacity="0.32" />
                    {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a) => (
                      <line
                        key={a}
                        x1="0"
                        y1="-40"
                        x2="0"
                        y2="-49"
                        stroke="#FDE047"
                        strokeWidth="5"
                        strokeLinecap="round"
                        transform={`rotate(${a})`}
                      />
                    ))}
                    <circle cx="0" cy="0" r="34" fill={`url(#sun3d-${uid})`} stroke="#FFFFFF" strokeWidth="4" />
                    <circle cx="-10" cy="-4" r="3.5" fill="#7C2D12" />
                    <circle cx="10" cy="-4" r="3.5" fill="#7C2D12" />
                    <path d="M-9 7 Q0 14 9 7" stroke="#7C2D12" strokeWidth="3.2" strokeLinecap="round" fill="none" />
                    <ellipse cx="-11" cy="-15" rx="8" ry="4.5" transform="rotate(-28 -11 -15)" fill="#FFFFFF" opacity="0.65" />
                  </g>
                ) : (
                  <g transform="translate(115, 76)">
                    <circle
                      cx="0"
                      cy="0"
                      r="36"
                      fill={hoverSlotId === 'sun' ? '#FDE047' : '#FFFFFF'}
                      fillOpacity={hoverSlotId === 'sun' ? 0.55 : 0.35}
                      stroke={hoverSlotId === 'sun' ? '#F59E0B' : '#FFFFFF'}
                      strokeWidth="4"
                      strokeDasharray="8 6"
                    />
                  </g>
                )}
              </g>
            )}

            {/* 2. WALL SLOT (Square House Body) */}
            {round.pieceOrder.includes('wall') && (
              <g
                ref={(el) => {
                  slotRefs.current.wall = el;
                }}
                onClick={() => {
                  if (!hasWall && selectedPieceId) tryPlaceCityPiece(selectedPieceId, 'wall');
                }}
                className={!hasWall ? 'cursor-pointer' : ''}
              >
                {hasWall ? (
                  <g>
                    <rect
                      x="230"
                      y="178"
                      width="180"
                      height="138"
                      rx="10"
                      fill={`url(#wall3d-${uid})`}
                      stroke="#FFFFFF"
                      strokeWidth="4"
                    />
                    {/* Subtle wood plank lines for 3D toy house texture */}
                    <line x1="236" y1="210" x2="404" y2="210" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="2" />
                    <line x1="236" y1="244" x2="404" y2="244" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="2" />
                    <line x1="236" y1="278" x2="404" y2="278" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="2" />
                    {/* Decorative side shutters for age 2/3 simple houses so house looks warm */}
                    {round.pieceOrder.length <= 3 && (
                      <>
                        <rect x="255" y="218" width="40" height="40" rx="8" fill="#FEF08A" stroke="#FFFFFF" strokeWidth="3" />
                        <rect x="345" y="218" width="40" height="40" rx="8" fill="#FEF08A" stroke="#FFFFFF" strokeWidth="3" />
                        <rect x="303" y="254" width="34" height="62" rx="6" fill="#F97316" stroke="#FFFFFF" strokeWidth="3" />
                      </>
                    )}
                    {/* Side cozy windows on age 4 house */}
                    {round.pieceOrder.length > 3 && (
                      <>
                        <rect
                          x="246"
                          y="206"
                          width="36"
                          height="36"
                          rx="7"
                          fill={roundSolved ? '#FEF08A' : '#E0F2FE'}
                          stroke="#FFFFFF"
                          strokeWidth="3"
                        />
                        <rect
                          x="358"
                          y="206"
                          width="36"
                          height="36"
                          rx="7"
                          fill={roundSolved ? '#FEF08A' : '#E0F2FE'}
                          stroke="#FFFFFF"
                          strokeWidth="3"
                        />
                      </>
                    )}
                  </g>
                ) : (
                  <rect
                    x="230"
                    y="178"
                    width="180"
                    height="138"
                    rx="10"
                    fill={hoverSlotId === 'wall' ? '#93C5FD' : '#FFFFFF'}
                    fillOpacity={hoverSlotId === 'wall' ? 0.58 : wallReady ? 0.36 : 0.18}
                    stroke={hoverSlotId === 'wall' ? '#2563EB' : '#FFFFFF'}
                    strokeWidth="4"
                    strokeDasharray="10 7"
                  />
                )}
              </g>
            )}

            {/* 3. DOOR SLOT (Rectangle inside Wall — Age 4) */}
            {round.pieceOrder.includes('door') && (
              <g
                ref={(el) => {
                  slotRefs.current.door = el;
                }}
                onClick={() => {
                  if (!hasDoor && selectedPieceId) tryPlaceCityPiece(selectedPieceId, 'door');
                }}
                className={!hasDoor ? 'cursor-pointer' : ''}
              >
                {hasDoor ? (
                  <g>
                    <rect
                      x="293"
                      y="234"
                      width="54"
                      height="82"
                      rx="8"
                      fill={`url(#door3d-${uid})`}
                      stroke="#FFFFFF"
                      strokeWidth="3.5"
                    />
                    <rect x="301" y="244" width="38" height="24" rx="4" fill="#FEF3C7" stroke="#9A3412" strokeWidth="2" />
                    <circle cx="337" cy="279" r="4.5" fill="#FACC15" stroke="#78350F" strokeWidth="1.5" />
                  </g>
                ) : (
                  <rect
                    x="293"
                    y="234"
                    width="54"
                    height="82"
                    rx="8"
                    fill={hoverSlotId === 'door' ? '#FDBA74' : '#FFFFFF'}
                    fillOpacity={hoverSlotId === 'door' ? 0.65 : doorReady ? 0.42 : 0.16}
                    stroke={hoverSlotId === 'door' ? '#EA580C' : doorReady ? '#FDE047' : '#CBD5E1'}
                    strokeWidth="3.5"
                    strokeDasharray="8 6"
                  />
                )}
              </g>
            )}

            {/* 4. ROOF SLOT (Triangle flush on top of Wall!) */}
            {round.pieceOrder.includes('roof') && (
              <g
                ref={(el) => {
                  slotRefs.current.roof = el;
                }}
                onClick={() => {
                  if (!hasRoof && selectedPieceId) tryPlaceCityPiece(selectedPieceId, 'roof');
                }}
                className={!hasRoof ? 'cursor-pointer' : ''}
              >
                {hasRoof ? (
                  <g>
                    {/* Cute 3D Chimney on right roof slope */}
                    <rect x="366" y="102" width="24" height="44" rx="5" fill="#B45309" stroke="#FFFFFF" strokeWidth="3" />
                    {roundSolved && !calmMode && (
                      <g opacity="0.85">
                        <circle cx="378" cy="86" r="8" fill="#FFFFFF" />
                        <circle cx="386" cy="70" r="11" fill="#FFFFFF" opacity="0.75" />
                      </g>
                    )}
                    <path
                      d="M320 84 L434 180 C436 182, 434 185, 431 185 H209 C206 185, 204 182, 206 180 Z"
                      fill={`url(#roof3d-${uid})`}
                      stroke="#FFFFFF"
                      strokeWidth="4"
                      strokeLinejoin="round"
                    />
                    <path d="M316 98 L234 168" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity="0.35" />
                  </g>
                ) : (
                  <path
                    d="M320 84 L434 180 C436 182, 434 185, 431 185 H209 C206 185, 204 182, 206 180 Z"
                    fill={hoverSlotId === 'roof' ? '#FDA4AF' : '#FFFFFF'}
                    fillOpacity={hoverSlotId === 'roof' ? 0.62 : roofReady ? 0.4 : 0.16}
                    stroke={hoverSlotId === 'roof' ? '#DC2626' : roofReady ? '#FFFFFF' : '#CBD5E1'}
                    strokeWidth="4"
                    strokeDasharray="10 7"
                    strokeLinejoin="round"
                  />
                )}
              </g>
            )}

            {/* 5. ATTIC WINDOW SLOT (Diamond inside Roof Gable — Age 4) */}
            {round.pieceOrder.includes('window') && (
              <g
                ref={(el) => {
                  slotRefs.current.window = el;
                }}
                onClick={() => {
                  if (!hasWindow && selectedPieceId) tryPlaceCityPiece(selectedPieceId, 'window');
                }}
                className={!hasWindow ? 'cursor-pointer' : ''}
              >
                {hasWindow ? (
                  <g>
                    <polygon
                      points="320,116 346,142 320,168 294,142"
                      fill={roundSolved ? '#FEF08A' : '#C084FC'}
                      stroke="#FFFFFF"
                      strokeWidth="3.5"
                      strokeLinejoin="round"
                    />
                    <line x1="320" y1="119" x2="320" y2="165" stroke="#FFFFFF" strokeWidth="2.5" />
                    <line x1="297" y1="142" x2="343" y2="142" stroke="#FFFFFF" strokeWidth="2.5" />
                  </g>
                ) : (
                  <polygon
                    points="320,116 346,142 320,168 294,142"
                    fill={hoverSlotId === 'window' ? '#E9D5FF' : '#FFFFFF'}
                    fillOpacity={hoverSlotId === 'window' ? 0.68 : windowReady ? 0.45 : 0.16}
                    stroke={hoverSlotId === 'window' ? '#9333EA' : windowReady ? '#FDE047' : '#CBD5E1'}
                    strokeWidth="3.5"
                    strokeDasharray="7 5"
                    strokeLinejoin="round"
                  />
                )}
              </g>
            )}
          </svg>
        </div>

        {/* Helpful Visual Next Step Banner */}
        <div className="rounded-2xl bg-white/95 border-3 border-violet-200 px-5 py-3 text-center shadow-sm max-w-2xl mx-auto">
          {roundSolved ? (
            <p className="font-display font-black text-base sm:text-lg text-emerald-700 flex items-center justify-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-500 shrink-0" />
              <span>{round.successBanner}</span>
            </p>
          ) : (
            <p className="font-display font-black text-base sm:text-lg text-violet-950 flex items-center justify-center gap-2">
              <Hand className="w-5 h-5 text-orange-500 shrink-0" />
              <span>
                {selectedPieceId
                  ? `Енді суреттегі сәйкес пішін орнын бас!`
                  : `Келесі қадам: ${nextHint} (сүйре немесе таңда)`}
              </span>
            </p>
          )}
        </div>

        {/* 3D Shape Pieces Tray */}
        <div
          className={`grid gap-3 mx-auto ${
            round.trayOrder.length === 2
              ? 'grid-cols-2 max-w-md'
              : round.trayOrder.length === 3
              ? 'grid-cols-3 max-w-xl'
              : 'grid-cols-2 sm:grid-cols-5 max-w-4xl'
          }`}
        >
          {round.trayOrder.map((pieceId) => {
            const slotDef = ALL_CITY_SLOTS[pieceId];
            const shapeMeta = SHAPE_META[slotDef.shape];
            const isPlaced = placedPieces.includes(pieceId);
            const isSelected = selectedPieceId === pieceId;
            const isWrong = wrongId === pieceId;
            const isDragged = draggingId === pieceId;

            return (
              <button
                key={pieceId}
                type="button"
                disabled={isPlaced || roundSolved}
                onPointerDown={(e) => {
                  if (isPlaced || roundSolved) return;
                  e.preventDefault();
                  dragStartRef.current = { x: e.clientX, y: e.clientY, id: pieceId, moved: false };
                  setDragPos({ x: e.clientX, y: e.clientY });
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (!isPlaced && !roundSolved) {
                      onTapSound();
                      setSelectedPieceId((prev) => (prev === pieceId ? null : pieceId));
                    }
                  }
                }}
                style={{ touchAction: 'none' }}
                className={`pixar-card-3d toy-gloss-3d p-3 rounded-[26px] border-4 border-white flex flex-col items-center justify-center gap-2 min-h-[132px] select-none transition-all ${
                  isPlaced
                    ? 'bg-gradient-to-b from-emerald-400 to-green-600 opacity-65 shadow-[0_5px_0_#15803D] cursor-default'
                    : isWrong
                    ? 'bg-gradient-to-b from-rose-400 to-red-600 ring-4 ring-rose-200 shadow-[0_7px_0_#9F1239] translate-x-1 cursor-pointer'
                    : isSelected
                    ? 'bg-gradient-to-b from-amber-300 to-orange-500 ring-4 ring-amber-200 shadow-[0_8px_0_#B45309] -translate-y-1.5 cursor-grab'
                    : `bg-gradient-to-br ${shapeMeta.tileBg} hover:-translate-y-1 cursor-grab active:cursor-grabbing`
                } ${isDragged ? 'opacity-35 scale-95' : ''}`}
              >
                <div className="relative w-16 h-16 rounded-2xl bg-white/95 shadow-inner flex items-center justify-center pointer-events-none">
                  <Shape3DBlock kind={slotDef.shape} size={54} />
                  {isPlaced && (
                    <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-emerald-500 border-2 border-white text-white flex items-center justify-center shadow">
                      <Check className="w-4 h-4 stroke-[3]" />
                    </span>
                  )}
                </div>
                <span
                  className="font-display font-black text-xs sm:text-sm text-white text-center leading-tight pointer-events-none"
                  style={{ textShadow: '0 1.5px 0 rgba(15,23,42,0.4)' }}
                >
                  {slotDef.title}
                </span>
              </button>
            );
          })}
        </div>

        {/* Floating Drag Ghost */}
        {draggingId && (
          <div
            className="fixed z-50 pointer-events-none -translate-x-1/2 -translate-y-1/2 rounded-3xl bg-white/95 border-4 border-amber-400 p-3 shadow-2xl scale-110"
            style={{ left: dragPos.x, top: dragPos.y }}
          >
            <Shape3DBlock kind={ALL_CITY_SLOTS[draggingId].shape} size={68} />
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* Round Progress Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 max-w-2xl mx-auto">
        <span className="font-display font-black text-base sm:text-lg text-violet-950 flex items-center gap-2 tabular-nums">
          <Shapes className="w-5 h-5 text-violet-600" />
          <span>
            {roundIdx + 1}-айналым / {rounds.length}
          </span>
        </span>
        <div className="flex items-center gap-2">
          {rounds.map((r, idx) => {
            const done = idx < roundIdx || (idx === roundIdx && roundSolved);
            const active = idx === roundIdx && !roundSolved;
            return (
              <div
                key={r.id}
                className={`w-10 h-10 rounded-2xl border-2 font-display font-black text-base flex items-center justify-center transition-all ${
                  done
                    ? 'bg-emerald-500 border-white text-white shadow-[0_3px_0_#15803D]'
                    : active
                    ? 'bg-amber-400 border-white text-amber-950 scale-110 shadow-[0_3px_0_#B45309]'
                    : 'bg-white/85 border-violet-200 text-slate-500'
                }`}
              >
                {done ? <Check className="w-5 h-5 stroke-[3]" /> : idx + 1}
              </div>
            );
          })}
        </div>
      </div>

      {/* Round Prompt Box */}
      <div className="rounded-2xl bg-white/95 border-3 border-violet-200 px-5 py-3.5 text-center shadow-sm max-w-2xl mx-auto">
        <p className="font-display font-black text-lg sm:text-xl text-violet-950">
          {currentRound.prompt}
        </p>
      </div>

      {/* Round Stage Content */}
      {currentRound.mode === 'photo-to-shape' && (
        <div className="space-y-5 max-w-3xl mx-auto">
          <div className="flex flex-col items-center gap-3">
            <div className="relative w-56 h-56 sm:w-64 sm:h-64">
              <AnswerBurst3D active={roundSolved} />
              <CityPhoto3D
                photoKey={currentRound.photo}
                highlightOverlay={roundSolved ? currentRound.correctShape : null}
                className="w-full h-full shadow-[0_10px_28px_rgba(76,29,149,0.28)]"
              />
            </div>
            <span className="font-display font-black text-xl text-violet-950">
              {PHOTO_ASSETS[currentRound.photo].title}
            </span>
          </div>

          <div
            className={`grid gap-4 mx-auto ${
              currentRound.choices.length === 2
                ? 'grid-cols-2 max-w-md'
                : currentRound.choices.length === 4
                ? 'grid-cols-2 sm:grid-cols-4 max-w-3xl'
                : 'grid-cols-1 sm:grid-cols-3 max-w-2xl'
            }`}
          >
            {currentRound.choices.map((shapeKind) => {
              const meta = SHAPE_META[shapeKind];
              const isCorrect = roundSolved && shapeKind === currentRound.correctShape;
              const isWrong = wrongId === shapeKind;
              return (
                <button
                  key={shapeKind}
                  type="button"
                  disabled={roundSolved}
                  onClick={() =>
                    handlePickChoice(
                      shapeKind,
                      shapeKind === currentRound.correctShape,
                      currentRound.retryHint
                    )
                  }
                  className={`pixar-card-3d toy-gloss-3d p-4 rounded-[28px] border-4 border-white flex flex-col items-center justify-center gap-2.5 min-h-[155px] transition-all cursor-pointer ${
                    isCorrect
                      ? 'bg-gradient-to-b from-emerald-400 to-green-600 ring-4 ring-emerald-200 scale-105 shadow-[0_9px_0_#15803D]'
                      : isWrong
                      ? 'bg-gradient-to-b from-rose-400 to-red-600 ring-4 ring-rose-200 translate-x-1 shadow-[0_8px_0_#9F1239]'
                      : `bg-gradient-to-br ${meta.tileBg} hover:-translate-y-1`
                  }`}
                >
                  <div className="w-20 h-20 rounded-2xl bg-white/95 shadow-inner flex items-center justify-center">
                    <Shape3DBlock kind={shapeKind} size={66} />
                  </div>
                  <span
                    className="font-display font-black text-base sm:text-lg text-white"
                    style={{ textShadow: '0 1.5px 0 rgba(15,23,42,0.4)' }}
                  >
                    {meta.label}
                  </span>
                </button>
              );
            })}
          </div>

          {roundSolved && (
            <div className="max-w-xl mx-auto rounded-2xl bg-emerald-500 border-3 border-white px-5 py-3 text-center font-display font-black text-white text-base sm:text-lg shadow-lg flex items-center justify-center gap-2">
              <Sparkles className="w-5 h-5 text-yellow-200 shrink-0" />
              <span>{currentRound.successBanner}</span>
            </div>
          )}
        </div>
      )}

      {currentRound.mode === 'shape-to-photo' && (
        <div className="space-y-5 max-w-3xl mx-auto">
          <div className="flex items-center justify-center gap-4 rounded-[28px] bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 border-4 border-white px-6 py-4 shadow-lg max-w-md mx-auto text-white">
            <div className="w-20 h-20 rounded-2xl bg-white/95 shadow-inner flex items-center justify-center">
              <Shape3DBlock kind={currentRound.targetShape} size={64} />
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-extrabold text-amber-200">Мақсатты пішін</span>
              <span className="font-display font-black text-2xl sm:text-3xl">
                {SHAPE_META[currentRound.targetShape].label}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
            {currentRound.photos.map((photoKey) => {
              const asset = PHOTO_ASSETS[photoKey];
              const isCorrect = roundSolved && photoKey === currentRound.correctPhoto;
              const isWrong = wrongId === photoKey;
              return (
                <button
                  key={photoKey}
                  type="button"
                  disabled={roundSolved}
                  onClick={() =>
                    handlePickChoice(
                      photoKey,
                      photoKey === currentRound.correctPhoto,
                      currentRound.retryHint
                    )
                  }
                  className={`pixar-card-3d toy-gloss-3d relative p-3.5 rounded-[30px] border-4 border-white flex flex-col items-center gap-3 transition-all cursor-pointer ${
                    isCorrect
                      ? 'bg-gradient-to-b from-emerald-400 to-green-600 ring-4 ring-emerald-200 scale-105 shadow-[0_9px_0_#15803D]'
                      : isWrong
                      ? 'bg-gradient-to-b from-rose-400 to-red-600 ring-4 ring-rose-200 translate-x-1 shadow-[0_8px_0_#9F1239]'
                      : 'bg-gradient-to-b from-violet-500 to-indigo-700 hover:-translate-y-1 shadow-[0_9px_0_#4C1D95]'
                  }`}
                >
                  <AnswerBurst3D active={isCorrect} />
                  <CityPhoto3D
                    photoKey={photoKey}
                    highlightOverlay={isCorrect ? currentRound.targetShape : null}
                    className="w-full aspect-square"
                  />
                  <span
                    className="font-display font-black text-base sm:text-lg text-white"
                    style={{ textShadow: '0 1.5px 0 rgba(15,23,42,0.4)' }}
                  >
                    {asset.title}
                  </span>
                </button>
              );
            })}
          </div>

          {roundSolved && (
            <div className="max-w-xl mx-auto rounded-2xl bg-emerald-500 border-3 border-white px-5 py-3 text-center font-display font-black text-white text-base sm:text-lg shadow-lg flex items-center justify-center gap-2">
              <Sparkles className="w-5 h-5 text-yellow-200 shrink-0" />
              <span>{currentRound.successBanner}</span>
            </div>
          )}
        </div>
      )}

      {currentRound.mode === 'city-builder' && renderCityBuilder(currentRound)}
    </div>
  );
};
