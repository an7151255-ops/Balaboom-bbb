import React, { useEffect, useId, useRef, useState } from 'react';
import { AgeGroup } from '../../types';
import { AnswerBurst3D } from './AnswerBurst3D';
import { Check, Hand, Lightbulb, Sparkles } from 'lucide-react';

interface RobotMissionEngineProps {
  activityId: string;
  ageGroup: AgeGroup;
  calmMode?: boolean;
  onSuccess: (msg: string) => void;
  onRetry: (msg: string) => void;
  onTapSound: () => void;
  successMessage: string;
}

type MissionIconId =
  | 'battery'
  | 'apple'
  | 'ball'
  | 'bulb'
  | 'rock'
  | 'water'
  | 'gear'
  | 'cube'
  | 'leaf'
  | 'car'
  | 'flower'
  | 'bat1'
  | 'bat2'
  | 'bat3'
  | 'magnet'
  | 'book'
  | 'wateringCan';

interface MissionChoice {
  id: MissionIconId;
  label: string;
  isCorrect: boolean;
  wrongReason: string;
}

interface MissionStep {
  id: string;
  scene:
    | 'wake-battery'
    | 'light-room'
    | 'gear-bridge'
    | 'power-wire'
    | 'dual-battery'
    | 'fan-chain'
    | 'magnet-rescue';
  badge: string;
  prompt: string;
  burstPos: { x: number; y: number };
  solvedBanner: string;
  choices: MissionChoice[];
}

const MISSIONS_BY_AGE: Record<AgeGroup, MissionStep[]> = {
  '2': [
    {
      id: 'm2_1',
      scene: 'wake-battery',
      badge: '1-тапсырма',
      prompt: 'Робот ұйқысынан оянуы үшін оған не береміз?',
      burstPos: { x: 50, y: 60 },
      solvedBanner: 'Тамаша! Батарея роботқа қуат берді!',
      choices: [
        {
          id: 'battery',
          label: 'Жасыл батарея',
          isCorrect: true,
          wrongReason: '',
        },
        {
          id: 'apple',
          label: 'Қызыл алма',
          isCorrect: false,
          wrongReason: 'Алманы балалар жейді, ал роботқа жасыл батарея керек!',
        },
        {
          id: 'ball',
          label: 'Ойыншық доп',
          isCorrect: false,
          wrongReason: 'Доппен ойнаймыз, бірақ ол қуат бермейді! Батареяны таңда!',
        },
      ],
    },
    {
      id: 'm2_2',
      scene: 'light-room',
      badge: '2-тапсырма',
      prompt: 'Бөлме қараңғы! Жарық жағу үшін не керек?',
      burstPos: { x: 68, y: 34 },
      solvedBanner: 'Алақай! Шам жанып, бөлме жарқырады!',
      choices: [
        {
          id: 'rock',
          label: 'Сұр тас',
          isCorrect: false,
          wrongReason: 'Тас жарық бермейді! Жанып тұратын сары шамды таңда!',
        },
        {
          id: 'bulb',
          label: 'Сары шам',
          isCorrect: true,
          wrongReason: '',
        },
        {
          id: 'water',
          label: 'Су тамшысы',
          isCorrect: false,
          wrongReason: 'Су бөлмені жарық қылмайды! Сары шамды басып көр!',
        },
      ],
    },
  ],
  '3': [
    {
      id: 'm3_1',
      scene: 'gear-bridge',
      badge: '1-тапсырма',
      prompt: 'Дөңғалақтар бірге айналуы үшін ортасына не қоямыз?',
      burstPos: { x: 50, y: 52 },
      solvedBanner: 'Дәл таптың! Барлық тісті дөңғалақ бірге айналды!',
      choices: [
        {
          id: 'cube',
          label: 'Шаршы текше',
          isCorrect: false,
          wrongReason: 'Төртбұрыштың бұрыштары тіреліп, айналмайды! Дөңгелек тісті доңғалақты таңда!',
        },
        {
          id: 'gear',
          label: 'Тісті доңғалақ',
          isCorrect: true,
          wrongReason: '',
        },
        {
          id: 'leaf',
          label: 'Жасыл жапырақ',
          isCorrect: false,
          wrongReason: 'Жұмсақ жапырақ темір механизмді айналдыра алмайды!',
        },
      ],
    },
    {
      id: 'm3_2',
      scene: 'power-wire',
      badge: '2-тапсырма',
      prompt: 'Механизм мен жұлдызды іске қосу үшін қуат ұясына не саламыз?',
      burstPos: { x: 24, y: 56 },
      solvedBanner: 'Керемет! Ток сыммен өтіп, жұлдыз жарқырады!',
      choices: [
        {
          id: 'car',
          label: 'Ойыншық көлік',
          isCorrect: false,
          wrongReason: 'Көлік жолмен жүреді, ал сым арқылы қуат беретін — батарея!',
        },
        {
          id: 'flower',
          label: 'Әдемі гүл',
          isCorrect: false,
          wrongReason: 'Гүл бақшада өседі, механизмге жасыл батарея керек!',
        },
        {
          id: 'battery',
          label: 'Жасыл батарея',
          isCorrect: true,
          wrongReason: '',
        },
      ],
    },
  ],
  '4': [
    {
      id: 'm4_1',
      scene: 'dual-battery',
      badge: '1-тапсырма · Қуат теңгерімі',
      prompt: 'Роботтың кеудесіндегі екі бос ұяны дәл толтыратын батареяны тап!',
      burstPos: { x: 50, y: 58 },
      solvedBanner: 'Дәл сәйкестік! Қос бөлікті батарея ұяға мінсіз сыйды!',
      choices: [
        {
          id: 'bat1',
          label: 'Кішкентай батарея',
          isCorrect: false,
          wrongReason: 'Бұл тым кішкентай! Бір ұя бос қалып қояды.',
        },
        {
          id: 'bat2',
          label: 'Орташа қос батарея',
          isCorrect: true,
          wrongReason: '',
        },
        {
          id: 'bat3',
          label: 'Үлкен батарея',
          isCorrect: false,
          wrongReason: 'Бұл тым үлкен! Үш бөлік екі ұяға сыймайды.',
        },
      ],
    },
    {
      id: 'm4_2',
      scene: 'fan-chain',
      badge: '2-тапсырма · Механика',
      prompt: 'Айналысты желдеткішке жеткізу үшін бос орынға қай бөлшек келеді?',
      burstPos: { x: 50, y: 54 },
      solvedBanner: 'Ғажап! Желдеткіш айналып, шам жарқырады!',
      choices: [
        {
          id: 'cube',
          label: 'Шаршы тас',
          isCorrect: false,
          wrongReason: 'Шаршы тас айналмайды, тістерді тоқтатып тастайды!',
        },
        {
          id: 'gear',
          label: 'Тісті доңғалақ',
          isCorrect: true,
          wrongReason: '',
        },
        {
          id: 'ball',
          label: 'Тегіс доп',
          isCorrect: false,
          wrongReason: 'Доптың тістері жоқ, ол доңғалақты ілестіре алмайды!',
        },
        {
          id: 'leaf',
          label: 'Жұмсақ жапырақ',
          isCorrect: false,
          wrongReason: 'Жұмсақ жапырақ қатты дөңғалақты айналдыра алмайды!',
        },
      ],
    },
    {
      id: 'm4_3',
      scene: 'magnet-rescue',
      badge: '3-тапсырма · Ақылды шешім',
      prompt: 'Темір кілт тар құбырға түсіп кетті! Робот оны немен алады?',
      burstPos: { x: 69, y: 40 },
      solvedBanner: 'Зерек инженер! Магнит темір кілтті өзіне тартып алды!',
      choices: [
        {
          id: 'ball',
          label: 'Доп',
          isCorrect: false,
          wrongReason: 'Доп тар құбырға сыймайды және кілтті көтере алмайды!',
        },
        {
          id: 'wateringCan',
          label: 'Су сепкіш',
          isCorrect: false,
          wrongReason: 'Су құйсақ та темір кілт су бетіне қалқып шықпайды! Темірді не тартады?',
        },
        {
          id: 'magnet',
          label: 'Қуатты магнит',
          isCorrect: true,
          wrongReason: '',
        },
        {
          id: 'book',
          label: 'Кітап',
          isCorrect: false,
          wrongReason: 'Кітап оқуға арналған, темір кілтті тартып шығара алмайды!',
        },
      ],
    },
  ],
};

const CARD_PALETTES = [
  'from-sky-400 via-blue-500 to-indigo-600 shadow-[0_7px_0_#1E3A8A]',
  'from-emerald-400 via-teal-500 to-green-600 shadow-[0_7px_0_#15803D]',
  'from-amber-400 via-orange-500 to-rose-500 shadow-[0_7px_0_#C2410C]',
  'from-violet-400 via-purple-500 to-fuchsia-600 shadow-[0_7px_0_#6B21A8]',
];

const MissionItemSvg: React.FC<{ icon: MissionIconId; size?: number }> = ({
  icon,
  size = 64,
}) => {
  const uid = useId().replace(/:/g, '');

  switch (icon) {
    case 'battery':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" fill="none">
          <defs>
            <linearGradient id={`bat-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#86EFAC" />
              <stop offset="50%" stopColor="#22C55E" />
              <stop offset="100%" stopColor="#15803D" />
            </linearGradient>
          </defs>
          <rect x="30" y="6" width="20" height="8" rx="3" fill="#E2E8F0" stroke="#0F172A" strokeWidth="2.5" />
          <rect x="20" y="13" width="40" height="58" rx="12" fill={`url(#bat-${uid})`} stroke="#FFFFFF" strokeWidth="3.5" />
          <rect x="27" y="21" width="9" height="40" rx="4" fill="#FFFFFF" opacity="0.35" />
          <polygon points="43,24 31,43 40,43 37,59 50,39 41,39" fill="#FEF08A" stroke="#14532D" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      );

    case 'bat1':
      return (
        <svg width={size} height={size} viewBox="0 0 96 64" fill="none">
          <rect x="26" y="14" width="40" height="36" rx="10" fill="#22C55E" stroke="#FFFFFF" strokeWidth="3.5" />
          <rect x="66" y="24" width="7" height="16" rx="3" fill="#E2E8F0" stroke="#1E293B" strokeWidth="2" />
          <rect x="33" y="21" width="24" height="22" rx="5" fill="#BEF264" stroke="#15803D" strokeWidth="2" />
        </svg>
      );

    case 'bat2':
      return (
        <svg width={size} height={size} viewBox="0 0 96 64" fill="none">
          <rect x="13" y="14" width="66" height="36" rx="10" fill="#16A34A" stroke="#FFFFFF" strokeWidth="3.5" />
          <rect x="79" y="24" width="7" height="16" rx="3" fill="#E2E8F0" stroke="#1E293B" strokeWidth="2" />
          <rect x="19" y="21" width="24" height="22" rx="5" fill="#BEF264" stroke="#14532D" strokeWidth="2" />
          <rect x="48" y="21" width="24" height="22" rx="5" fill="#BEF264" stroke="#14532D" strokeWidth="2" />
        </svg>
      );

    case 'bat3':
      return (
        <svg width={size} height={size} viewBox="0 0 112 64" fill="none">
          <rect x="6" y="14" width="93" height="36" rx="10" fill="#15803D" stroke="#FFFFFF" strokeWidth="3.5" />
          <rect x="99" y="24" width="7" height="16" rx="3" fill="#E2E8F0" stroke="#1E293B" strokeWidth="2" />
          <rect x="12" y="21" width="24" height="22" rx="5" fill="#BEF264" stroke="#14532D" strokeWidth="2" />
          <rect x="40" y="21" width="24" height="22" rx="5" fill="#BEF264" stroke="#14532D" strokeWidth="2" />
          <rect x="68" y="21" width="24" height="22" rx="5" fill="#BEF264" stroke="#14532D" strokeWidth="2" />
        </svg>
      );

    case 'apple':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" fill="none">
          <path d="M40 20C40 12 45 8 51 7" stroke="#78350F" strokeWidth="5" strokeLinecap="round" />
          <path d="M41 18C51 10 63 13 60 22C52 25 44 22 41 18Z" fill="#22C55E" stroke="#15803D" strokeWidth="2" />
          <path d="M40 25C28 19 13 29 15 47C17 65 29 73 40 70C51 73 63 65 65 47C67 29 52 19 40 25Z" fill="#EF4444" stroke="#FFFFFF" strokeWidth="3" />
          <ellipse cx="27" cy="36" rx="5" ry="10" transform="rotate(15 27 36)" fill="#FFFFFF" opacity="0.65" />
        </svg>
      );

    case 'ball':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" fill="none">
          <circle cx="40" cy="40" r="30" fill="#F97316" stroke="#FFFFFF" strokeWidth="3.5" />
          <path d="M16 24C28 38 52 38 64 24" stroke="#FEF08A" strokeWidth="5" strokeLinecap="round" />
          <path d="M14 48C28 40 52 40 66 48" stroke="#9A3412" strokeWidth="3" opacity="0.45" />
          <ellipse cx="28" cy="24" rx="9" ry="5" transform="rotate(-25 28 24)" fill="#FFFFFF" opacity="0.7" />
        </svg>
      );

    case 'bulb':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" fill="none">
          <circle cx="40" cy="32" r="24" fill="#FDE047" opacity="0.28" />
          <path d="M40 10C26 10 18 20 18 32C18 41 24 47 28 53H52C56 47 62 41 62 32C62 20 54 10 40 10Z" fill="#FACC15" stroke="#FFFFFF" strokeWidth="3.5" />
          <rect x="29" y="53" width="22" height="12" rx="4" fill="#94A3B8" stroke="#FFFFFF" strokeWidth="2.5" />
          <path d="M33 65H47L45 71H35L33 65Z" fill="#475569" />
          <path d="M33 34C36 28 44 28 47 34" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="29" cy="23" rx="5" ry="9" transform="rotate(24 29 23)" fill="#FFFFFF" opacity="0.75" />
        </svg>
      );

    case 'rock':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" fill="none">
          <path d="M14 54L22 28L42 18L62 30L68 54L52 65H24L14 54Z" fill="#64748B" stroke="#FFFFFF" strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M25 32L41 24L52 33" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" opacity="0.75" />
        </svg>
      );

    case 'water':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" fill="none">
          <path d="M40 11C40 11 63 36 63 50C63 63 52.5 72 40 72C27.5 72 17 63 17 50C17 36 40 11 40 11Z" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="3.5" />
          <ellipse cx="30" cy="48" rx="5.5" ry="11" transform="rotate(-14 30 48)" fill="#FFFFFF" opacity="0.75" />
        </svg>
      );

    case 'gear':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" fill="none">
          <g transform="translate(40 40)">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
              <rect key={a} x="-6" y="-33" width="12" height="12" rx="3.5" fill="#FACC15" stroke="#FFFFFF" strokeWidth="2.5" transform={`rotate(${a})`} />
            ))}
            <circle cx="0" cy="0" r="24" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="3.5" />
            <circle cx="0" cy="0" r="10" fill="#1E293B" stroke="#FEF08A" strokeWidth="2.5" />
            <path d="M-14 -10 A16 16 0 0 1 10 -14" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" opacity="0.7" />
          </g>
        </svg>
      );

    case 'cube':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" fill="none">
          <rect x="16" y="16" width="48" height="48" rx="8" fill="#EF4444" stroke="#FFFFFF" strokeWidth="3.5" />
          <rect x="23" y="23" width="34" height="14" rx="4" fill="#FFFFFF" opacity="0.35" />
          <rect x="27" y="34" width="26" height="20" rx="4" fill="#991B1B" opacity="0.28" />
        </svg>
      );

    case 'leaf':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" fill="none">
          <path d="M16 62C16 32 36 16 66 14C64 44 46 64 16 62Z" fill="#22C55E" stroke="#FFFFFF" strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M12 66L54 24" stroke="#DCFCE7" strokeWidth="4" strokeLinecap="round" />
          <path d="M30 48L29 33M43 35L42 24M33 45L49 46" stroke="#DCFCE7" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'car':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" fill="none">
          <path d="M18 38L27 22H53L62 38H18Z" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="3" strokeLinejoin="round" />
          <rect x="10" y="37" width="60" height="20" rx="8" fill="#EF4444" stroke="#FFFFFF" strokeWidth="3.5" />
          <circle cx="24" cy="59" r="9" fill="#0F172A" stroke="#FFFFFF" strokeWidth="3" />
          <circle cx="56" cy="59" r="9" fill="#0F172A" stroke="#FFFFFF" strokeWidth="3" />
          <circle cx="24" cy="59" r="3" fill="#CBD5E1" />
          <circle cx="56" cy="59" r="3" fill="#CBD5E1" />
        </svg>
      );

    case 'flower':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" fill="none">
          <path d="M40 42V72" stroke="#16A34A" strokeWidth="5" strokeLinecap="round" />
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <ellipse
              key={a}
              cx="40"
              cy="20"
              rx="10"
              ry="13"
              fill="#F472B6"
              stroke="#FFFFFF"
              strokeWidth="2.5"
              transform={`rotate(${a} 40 34)`}
            />
          ))}
          <circle cx="40" cy="34" r="10" fill="#FACC15" stroke="#FFFFFF" strokeWidth="3" />
        </svg>
      );

    case 'magnet':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" fill="none">
          <path
            d="M20 20V44C20 55.5 29 65 40 65C51 65 60 55.5 60 44V20"
            stroke="#EF4444"
            strokeWidth="15"
            strokeLinecap="round"
          />
          <path
            d="M20 20V44C20 55.5 29 65 40 65C51 65 60 55.5 60 44V20"
            stroke="#FFFFFF"
            strokeOpacity="0.28"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <rect x="12" y="12" width="16" height="14" rx="4" fill="#E2E8F0" stroke="#0F172A" strokeWidth="2.5" />
          <rect x="52" y="12" width="16" height="14" rx="4" fill="#E2E8F0" stroke="#0F172A" strokeWidth="2.5" />
        </svg>
      );

    case 'book':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" fill="none">
          <rect x="16" y="14" width="48" height="54" rx="8" fill="#3B82F6" stroke="#FFFFFF" strokeWidth="3.5" />
          <rect x="16" y="14" width="12" height="54" rx="4" fill="#1D4ED8" />
          <rect x="33" y="24" width="24" height="14" rx="4" fill="#FEF08A" />
          <line x1="34" y1="47" x2="56" y2="47" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="34" y1="55" x2="50" y2="55" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'wateringCan':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" fill="none">
          <path d="M46 28L66 18L70 25L50 38" fill="#0EA5E9" stroke="#FFFFFF" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M22 34C12 34 12 52 22 52" stroke="#0284C7" strokeWidth="5" strokeLinecap="round" />
          <rect x="22" y="30" width="32" height="34" rx="9" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="3.5" />
          <circle cx="69" cy="21" r="5" fill="#BAE6FD" stroke="#FFFFFF" strokeWidth="2" />
        </svg>
      );
  }
};

export const RobotMissionEngine: React.FC<RobotMissionEngineProps> = ({
  activityId,
  ageGroup,
  calmMode = false,
  onSuccess,
  onRetry,
  onTapSound,
  successMessage,
}) => {
  const uid = useId().replace(/:/g, '');
  const steps = MISSIONS_BY_AGE[ageGroup] || MISSIONS_BY_AGE['3'];

  const [stepIdx, setStepIdx] = useState(0);
  const [stepSolved, setStepSolved] = useState(false);
  const [wrongId, setWrongId] = useState<string | null>(null);
  const [draggingChoice, setDraggingChoice] = useState<MissionChoice | null>(null);
  const [dragPos, setDragPos] = useState({ x: 0, y: 0 });
  const [overStage, setOverStage] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; choice: MissionChoice; moved: boolean } | null>(null);

  useEffect(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setStepIdx(0);
    setStepSolved(false);
    setWrongId(null);
    setDraggingChoice(null);
    setOverStage(false);
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [activityId, ageGroup]);

  const currentStep = steps[Math.min(stepIdx, steps.length - 1)];

  const evaluateChoice = (choice: MissionChoice) => {
    if (stepSolved) return;
    onTapSound();
    if (choice.isCorrect) {
      setWrongId(null);
      setStepSolved(true);
      const isLast = stepIdx >= steps.length - 1;
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        if (isLast) {
          onSuccess(successMessage);
        } else {
          setStepIdx((prev) => prev + 1);
          setStepSolved(false);
          setWrongId(null);
        }
      }, 1250);
    } else {
      setWrongId(choice.id);
      onRetry(choice.wrongReason);
      window.setTimeout(() => setWrongId(null), 650);
    }
  };

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (!dragStartRef.current) return;
      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;
      if (!dragStartRef.current.moved && Math.hypot(dx, dy) > 10) {
        dragStartRef.current.moved = true;
        setDraggingChoice(dragStartRef.current.choice);
      }
      if (dragStartRef.current.moved) {
        setDragPos({ x: e.clientX, y: e.clientY });
        if (stageRef.current) {
          const rect = stageRef.current.getBoundingClientRect();
          const inside =
            e.clientX >= rect.left &&
            e.clientX <= rect.right &&
            e.clientY >= rect.top &&
            e.clientY <= rect.bottom;
          setOverStage(inside);
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!dragStartRef.current) return;
      const info = dragStartRef.current;
      dragStartRef.current = null;

      if (!info.moved) {
        evaluateChoice(info.choice);
      } else if (stageRef.current) {
        const rect = stageRef.current.getBoundingClientRect();
        const inside =
          e.clientX >= rect.left &&
          e.clientX <= rect.right &&
          e.clientY >= rect.top &&
          e.clientY <= rect.bottom;
        if (inside) {
          evaluateChoice(info.choice);
        }
      }
      setDraggingChoice(null);
      setOverStage(false);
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

  const handleCardPointerDown = (e: React.PointerEvent, choice: MissionChoice) => {
    if (stepSolved) return;
    e.preventDefault();
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      choice,
      moved: false,
    };
    setDragPos({ x: e.clientX, y: e.clientY });
  };

  // Shared Pixar 3D Robot Helper Character inside SVG scenes
  const renderWorkshopRobot = (
    cx: number,
    cy: number,
    mode: 'sleepy' | 'awake' | 'happy' | 'curious',
    options?: { dualChestSlots?: boolean; chestFilled?: boolean; singleBatteryFilled?: boolean }
  ) => {
    const isHappy = mode === 'happy';
    const isSleepy = mode === 'sleepy';
    return (
      <g transform={`translate(${cx}, ${cy})`}>
        {/* Shadow */}
        <ellipse cx="0" cy="86" rx="46" ry="9" fill="#020617" opacity="0.35" />
        {/* Wheels */}
        <rect x="-34" y="64" width="22" height="18" rx="7" fill="#334155" stroke="#94A3B8" strokeWidth="2.5" />
        <rect x="12" y="64" width="22" height="18" rx="7" fill="#334155" stroke="#94A3B8" strokeWidth="2.5" />
        {/* Arms */}
        <path
          d={isHappy ? 'M-42 18 L-68 -6' : 'M-42 18 L-60 40'}
          stroke="#CBD5E1"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <circle cx={isHappy ? -70 : -62} cy={isHappy ? -8 : 42} r="9" fill="#14B8A6" stroke="#FFFFFF" strokeWidth="2.5" />
        <path
          d={isHappy ? 'M42 18 L68 -6' : 'M42 18 L60 40'}
          stroke="#CBD5E1"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <circle cx={isHappy ? 70 : 62} cy={isHappy ? -8 : 42} r="9" fill="#14B8A6" stroke="#FFFFFF" strokeWidth="2.5" />

        {/* Body */}
        <rect x="-46" y="4" width="92" height="62" rx="20" fill={`url(#rb-body-${uid})`} stroke="#FFFFFF" strokeWidth="3.5" />
        {/* Chest Display */}
        {options?.dualChestSlots ? (
          <g>
            <rect x="-35" y="16" width="70" height="36" rx="10" fill="#0F172A" stroke="#38BDF8" strokeWidth="2.5" />
            {options.chestFilled ? (
              <>
                <rect x="-29" y="22" width="26" height="24" rx="5" fill="#22C55E" stroke="#FEF08A" strokeWidth="2" />
                <rect x="3" y="22" width="26" height="24" rx="5" fill="#22C55E" stroke="#FEF08A" strokeWidth="2" />
              </>
            ) : (
              <>
                <rect x="-29" y="22" width="26" height="24" rx="5" fill="#1E293B" stroke="#38BDF8" strokeDasharray="4 3" strokeWidth="2" />
                <rect x="3" y="22" width="26" height="24" rx="5" fill="#1E293B" stroke="#38BDF8" strokeDasharray="4 3" strokeWidth="2" />
              </>
            )}
          </g>
        ) : options?.singleBatteryFilled !== undefined ? (
          <g>
            <rect x="-26" y="16" width="52" height="36" rx="10" fill="#0F172A" stroke={options.singleBatteryFilled ? '#22C55E' : '#FACC15'} strokeWidth="2.5" />
            {options.singleBatteryFilled ? (
              <g>
                <rect x="-14" y="22" width="28" height="24" rx="5" fill="#22C55E" stroke="#FFFFFF" strokeWidth="2" />
                <polygon points="2,24 -5,34 0,34 -2,43 6,32 1,32" fill="#FEF08A" />
              </g>
            ) : (
              <g>
                <rect x="-12" y="23" width="24" height="22" rx="4" fill="none" stroke="#FACC15" strokeWidth="2.5" strokeDasharray="4 3" />
                <line x1="-5" y1="34" x2="5" y2="34" stroke="#F87171" strokeWidth="3" strokeLinecap="round" />
              </g>
            )}
          </g>
        ) : (
          <g>
            <rect x="-26" y="18" width="52" height="32" rx="10" fill="#0F172A" stroke="#38BDF8" strokeWidth="2" />
            <polygon
              points="0,23 3,30 11,31 5,36 7,44 0,39 -7,44 -5,36 -11,31 -3,30"
              fill={isHappy ? '#22C55E' : '#38BDF8'}
            />
          </g>
        )}

        {/* Antenna */}
        <line x1="0" y1="-64" x2="0" y2="-78" stroke="#67E8F9" strokeWidth="5" strokeLinecap="round" />
        <circle cx="0" cy="-82" r="8" fill={isHappy ? '#FDE047' : isSleepy ? '#64748B' : '#38BDF8'} stroke="#FFFFFF" strokeWidth="2.5" />

        {/* Head */}
        <rect x="-52" y="-64" width="104" height="64" rx="26" fill={`url(#rb-body-${uid})`} stroke="#FFFFFF" strokeWidth="3.5" />
        {/* Side Ears */}
        <rect x="-62" y="-44" width="12" height="24" rx="6" fill="#14B8A6" stroke="#FFFFFF" strokeWidth="2.5" />
        <rect x="50" y="-44" width="12" height="24" rx="6" fill="#14B8A6" stroke="#FFFFFF" strokeWidth="2.5" />
        {/* Visor */}
        <rect x="-39" y="-51" width="78" height="39" rx="15" fill="#0F172A" />

        {/* Eyes + Smile */}
        {isSleepy ? (
          <>
            <path d="M-26 -33 Q-18 -27 -10 -33" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" fill="none" />
            <path d="M10 -33 Q18 -27 26 -33" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" fill="none" />
            <text x="36" y="-66" fill="#BAE6FD" fontSize="14" fontWeight="900">Zzz</text>
          </>
        ) : (
          <>
            <circle cx="-18" cy="-35" r="8" fill={isHappy ? '#4ADE80' : '#38BDF8'} />
            <circle cx="18" cy="-35" r="8" fill={isHappy ? '#4ADE80' : '#38BDF8'} />
            <circle cx="-15" cy="-38" r="2.8" fill="#FFFFFF" />
            <circle cx="21" cy="-38" r="2.8" fill="#FFFFFF" />
            {isHappy ? (
              <path d="M-12 -21 Q0 -13 12 -21" stroke="#4ADE80" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            ) : (
              <path d="M-9 -21 Q0 -16 9 -21" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" fill="none" />
            )}
          </>
        )}
      </g>
    );
  };

  const renderGearSvg = (cx: number, cy: number, r: number, fill: string, spinning: boolean, reverse = false) => (
    <g transform={`translate(${cx}, ${cy})`}>
      <g
        style={
          spinning && !calmMode
            ? {
                animation: `spin ${reverse ? '3.4s' : '3.4s'} linear infinite ${reverse ? 'reverse' : 'normal'}`,
                transformOrigin: '0px 0px',
              }
            : undefined
        }
      >
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <rect
            key={a}
            x={-r * 0.22}
            y={-r * 1.24}
            width={r * 0.44}
            height={r * 0.44}
            rx={r * 0.12}
            fill={fill}
            stroke="#FFFFFF"
            strokeWidth="2.5"
            transform={`rotate(${a})`}
          />
        ))}
        <circle cx="0" cy="0" r={r} fill={fill} stroke="#FFFFFF" strokeWidth="3.5" />
        <circle cx="0" cy="0" r={r * 0.38} fill="#0F172A" stroke="#E2E8F0" strokeWidth="2.5" />
      </g>
    </g>
  );

  const renderScene = () => {
    const scene = currentStep.scene;

    return (
      <svg viewBox="0 0 560 270" className="w-full h-auto select-none block">
        <defs>
          <linearGradient id={`rb-bg-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={scene === 'light-room' && !stepSolved ? '#0F172A' : '#1E293B'} />
            <stop offset="100%" stopColor={scene === 'light-room' && stepSolved ? '#78350F' : '#0F172A'} />
          </linearGradient>
          <linearGradient id={`rb-body-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="55%" stopColor="#E0F2FE" />
            <stop offset="100%" stopColor="#BAE6FD" />
          </linearGradient>
          <radialGradient id={`light-cone-${uid}`} cx="50%" cy="20%" r="75%">
            <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#FACC15" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Workshop Backdrop */}
        <rect x="0" y="0" width="560" height="270" rx="24" fill={`url(#rb-bg-${uid})`} />
        {/* Workbench Floor */}
        <rect x="0" y="218" width="560" height="52" fill="#1E3A8A" opacity="0.55" />
        <line x1="0" y1="218" x2="560" y2="218" stroke="#38BDF8" strokeWidth="3" opacity="0.5" />

        {/* SCENE 1 (Age 2): Wake Robot with Battery */}
        {scene === 'wake-battery' && (
          <>
            {renderWorkshopRobot(280, 146, stepSolved ? 'happy' : 'sleepy', {
              singleBatteryFilled: stepSolved,
            })}
            {!stepSolved && (
              <g transform="translate(415, 135)">
                <rect x="-36" y="-42" width="72" height="84" rx="18" fill="#0F172A" fillOpacity="0.55" stroke="#4ADE80" strokeWidth="3.5" strokeDasharray="8 6" />
                <text x="0" y="8" textAnchor="middle" fill="#4ADE80" fontSize="34" fontWeight="900">?</text>
                <path d="M-42 0 L-75 10" stroke="#4ADE80" strokeWidth="4" strokeDasharray="6 5" strokeLinecap="round" />
              </g>
            )}
          </>
        )}

        {/* SCENE 2 (Age 2): Light Up Dark Room */}
        {scene === 'light-room' && (
          <>
            {stepSolved && (
              <polygon points="380,95 220,270 540,270" fill={`url(#light-cone-${uid})`} />
            )}
            {/* Ceiling cord & socket */}
            <line x1="380" y1="0" x2="380" y2="54" stroke="#94A3B8" strokeWidth="6" />
            <rect x="364" y="48" width="32" height="16" rx="5" fill="#64748B" stroke="#FFFFFF" strokeWidth="2.5" />
            {stepSolved ? (
              <g transform="translate(340, 56)">
                <circle cx="40" cy="36" r="38" fill="#FEF08A" opacity="0.4" />
                <circle cx="40" cy="34" r="24" fill="#FDE047" stroke="#FFFFFF" strokeWidth="3.5" />
                <path d="M32 34C36 27 44 27 48 34" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
              </g>
            ) : (
              <g transform="translate(380, 92)">
                <circle cx="0" cy="0" r="28" fill="#1E293B" fillOpacity="0.7" stroke="#FDE047" strokeWidth="3.5" strokeDasharray="8 6" />
                <text x="0" y="10" textAnchor="middle" fill="#FDE047" fontSize="30" fontWeight="900">?</text>
              </g>
            )}
            {renderWorkshopRobot(185, 146, stepSolved ? 'happy' : 'curious')}
          </>
        )}

        {/* SCENE 3 (Age 3): Gear Bridge */}
        {scene === 'gear-bridge' && (
          <>
            <rect x="70" y="54" width="420" height="150" rx="28" fill="#0F172A" fillOpacity="0.6" stroke="#38BDF8" strokeWidth="3" />
            {renderGearSvg(160, 130, 38, '#F97316', stepSolved)}
            {stepSolved ? (
              renderGearSvg(280, 130, 38, '#FACC15', true, true)
            ) : (
              <g transform="translate(280, 130)">
                <circle cx="0" cy="0" r="42" fill="#1E293B" stroke="#FDE047" strokeWidth="3.5" strokeDasharray="8 6" />
                <text x="0" y="11" textAnchor="middle" fill="#FDE047" fontSize="34" fontWeight="900">?</text>
              </g>
            )}
            {renderGearSvg(400, 130, 38, '#22D3EE', stepSolved)}
          </>
        )}

        {/* SCENE 4 (Age 3): Power Wire to Robot & Star */}
        {scene === 'power-wire' && (
          <>
            {/* Cable from battery cradle to top star & robot */}
            <path
              d="M150 155 C235 155, 250 75, 345 75"
              fill="none"
              stroke={stepSolved ? '#22C55E' : '#475569'}
              strokeWidth="10"
              strokeLinecap="round"
            />
            {stepSolved && (
              <path
                d="M150 155 C235 155, 250 75, 345 75"
                fill="none"
                stroke="#BEF264"
                strokeWidth="4"
                strokeDasharray="10 10"
                strokeLinecap="round"
              />
            )}
            {/* Battery Cradle */}
            <rect x="88" y="106" width="66" height="92" rx="18" fill="#0F172A" stroke={stepSolved ? '#22C55E' : '#4ADE80'} strokeWidth="4" strokeDasharray={stepSolved ? undefined : '8 6'} />
            {stepSolved ? (
              <g transform="translate(81, 112)">
                <MissionItemSvg icon="battery" size={80} />
              </g>
            ) : (
              <text x="121" y="164" textAnchor="middle" fill="#4ADE80" fontSize="36" fontWeight="900">?</text>
            )}
            {/* Top Star */}
            <g transform="translate(345, 72)">
              {stepSolved && <circle cx="0" cy="0" r="36" fill="#FDE047" opacity="0.35" />}
              <polygon
                points="0,-28 8,-10 28,-8 13,5 17,24 0,14 -17,24 -13,5 -28,-8 -8,-10"
                fill={stepSolved ? '#FACC15' : '#334155'}
                stroke="#FFFFFF"
                strokeWidth="3"
              />
            </g>
            {renderWorkshopRobot(425, 152, stepSolved ? 'happy' : 'curious')}
          </>
        )}

        {/* SCENE 5 (Age 4): Dual-Cell Visual Fit Battery */}
        {scene === 'dual-battery' && (
          <>
            {renderWorkshopRobot(280, 148, stepSolved ? 'happy' : 'curious', {
              dualChestSlots: true,
              chestFilled: stepSolved,
            })}
            {!stepSolved && (
              <g transform="translate(425, 144)">
                <rect x="-54" y="-34" width="108" height="68" rx="16" fill="#0F172A" fillOpacity="0.65" stroke="#4ADE80" strokeWidth="3.5" strokeDasharray="8 6" />
                <rect x="-40" y="-16" width="32" height="32" rx="6" fill="#1E293B" stroke="#38BDF8" strokeWidth="2.5" />
                <rect x="8" y="-16" width="32" height="32" rx="6" fill="#1E293B" stroke="#38BDF8" strokeWidth="2.5" />
                <path d="M-58 0 L-96 14" stroke="#4ADE80" strokeWidth="4" strokeDasharray="6 5" strokeLinecap="round" />
              </g>
            )}
          </>
        )}

        {/* SCENE 6 (Age 4): Motor -> Gear -> Fan & Lamp */}
        {scene === 'fan-chain' && (
          <>
            <rect x="52" y="48" width="456" height="162" rx="28" fill="#0F172A" fillOpacity="0.65" stroke="#38BDF8" strokeWidth="3" />
            {/* Left Motor Box */}
            <rect x="76" y="96" width="64" height="64" rx="14" fill="#2563EB" stroke="#FFFFFF" strokeWidth="3" />
            <text x="108" y="135" textAnchor="middle" fill="#FEF08A" fontSize="28" fontWeight="900">⚡</text>
            {renderGearSvg(178, 128, 34, '#F97316', true)}
            {/* Middle Gap */}
            {stepSolved ? (
              renderGearSvg(276, 128, 34, '#FACC15', true, true)
            ) : (
              <g transform="translate(276, 128)">
                <circle cx="0" cy="0" r="38" fill="#1E293B" stroke="#FDE047" strokeWidth="3.5" strokeDasharray="8 6" />
                <text x="0" y="11" textAnchor="middle" fill="#FDE047" fontSize="32" fontWeight="900">?</text>
              </g>
            )}
            {/* Right Gear + Fan */}
            {renderGearSvg(374, 128, 34, '#22D3EE', stepSolved)}
            <g transform="translate(454, 128)">
              <circle cx="0" cy="0" r="32" fill="#1E293B" stroke={stepSolved ? '#4ADE80' : '#64748B'} strokeWidth="3" />
              <g
                style={
                  stepSolved && !calmMode
                    ? { animation: 'spin 1.4s linear infinite', transformOrigin: '0px 0px' }
                    : undefined
                }
              >
                {[0, 90, 180, 270].map((a) => (
                  <ellipse
                    key={a}
                    cx="0"
                    cy="-15"
                    rx="7"
                    ry="13"
                    fill={stepSolved ? '#4ADE80' : '#94A3B8'}
                    stroke="#FFFFFF"
                    strokeWidth="2"
                    transform={`rotate(${a})`}
                  />
                ))}
                <circle cx="0" cy="0" r="7" fill="#FFFFFF" />
              </g>
            </g>
          </>
        )}

        {/* SCENE 7 (Age 4): Magnet Rescue from Narrow Glass Tube */}
        {scene === 'magnet-rescue' && (
          <>
            {renderWorkshopRobot(180, 148, stepSolved ? 'happy' : 'curious')}
            {/* Narrow tall glass tube/cylinder */}
            <g transform="translate(390, 74)">
              {/* Tube body */}
              <rect x="-26" y="24" width="52" height="122" rx="14" fill="#E0F2FE" fillOpacity="0.22" stroke="#7DD3FC" strokeWidth="4" />
              <rect x="-32" y="18" width="64" height="10" rx="5" fill="#BAE6FD" stroke="#FFFFFF" strokeWidth="2" />
              <line x1="-14" y1="36" x2="-14" y2="132" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="4" strokeLinecap="round" />

              {/* Golden Key (bottom when unsolved, floating up with magnet when solved!) */}
              <g
                transform={stepSolved ? 'translate(-22, -4)' : 'translate(-22, 92)'}
                style={{ transition: 'transform 0.7s cubic-bezier(0.22, 1, 0.36, 1)' }}
              >
                <circle cx="14" cy="24" r="10" fill="#FACC15" stroke="#FFFFFF" strokeWidth="2.5" />
                <circle cx="14" cy="24" r="4" fill="#0F172A" />
                <rect x="23" y="21" width="20" height="6" rx="2.5" fill="#FACC15" stroke="#FFFFFF" strokeWidth="2" />
                <rect x="34" y="26" width="4" height="7" rx="1.5" fill="#FACC15" />
                <rect x="40" y="26" width="4" height="5" rx="1.5" fill="#FACC15" />
              </g>

              {/* Magnet hovering above tube when solved, or dashed ? when unsolved */}
              {stepSolved ? (
                <g transform="translate(-40, -68)">
                  <MissionItemSvg icon="magnet" size={80} />
                  <path d="M24 68 Q40 78 56 68" stroke="#38BDF8" strokeWidth="3.5" fill="none" strokeLinecap="round" />
                  <path d="M28 78 Q40 86 52 78" stroke="#67E8F9" strokeWidth="3" fill="none" strokeLinecap="round" />
                </g>
              ) : (
                <g transform="translate(0, -18)">
                  <circle cx="0" cy="0" r="26" fill="#0F172A" fillOpacity="0.7" stroke="#FDE047" strokeWidth="3.5" strokeDasharray="7 5" />
                  <text x="0" y="10" textAnchor="middle" fill="#FDE047" fontSize="28" fontWeight="900">?</text>
                </g>
              )}
            </g>
          </>
        )}
      </svg>
    );
  };

  return (
    <div className="space-y-5">
      {/* Step Progression Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="font-display font-black text-base sm:text-lg text-slate-900 flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-amber-500" />
          <span>{currentStep.badge}</span>
        </span>
        <div className="flex items-center gap-2">
          {steps.map((s, idx) => {
            const done = idx < stepIdx || (idx === stepIdx && stepSolved);
            const active = idx === stepIdx && !stepSolved;
            return (
              <div
                key={s.id}
                className={`w-10 h-10 rounded-2xl border-2 font-display font-black text-base flex items-center justify-center transition-all ${
                  done
                    ? 'bg-emerald-500 border-white text-white shadow-[0_3px_0_#15803D]'
                    : active
                    ? 'bg-amber-400 border-white text-amber-950 scale-110 shadow-[0_3px_0_#B45309]'
                    : 'bg-white/80 border-slate-300 text-slate-500'
                }`}
              >
                {done ? <Check className="w-5 h-5 stroke-[3]" /> : idx + 1}
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Pixar 3D Workshop Stage */}
      <div
        ref={stageRef}
        className={`relative mx-auto w-full max-w-[640px] rounded-[30px] border-4 p-2 sm:p-3 transition-all shadow-[0_10px_0_#1E3A8A,0_20px_32px_rgba(15,23,42,0.32)] ${
          stepSolved
            ? 'bg-gradient-to-b from-emerald-300 to-green-500 border-white ring-4 ring-emerald-200'
            : overStage
            ? 'bg-gradient-to-b from-amber-200 to-yellow-300 border-white ring-4 ring-amber-400 scale-[1.01]'
            : 'bg-gradient-to-b from-sky-300 to-indigo-600 border-white ring-2 ring-cyan-300'
        }`}
      >
        <div
          className="absolute pointer-events-none z-20"
          style={{
            left: `${currentStep.burstPos.x}%`,
            top: `${currentStep.burstPos.y}%`,
            transform: 'translate(-50%, -50%)',
          }}
        >
          <AnswerBurst3D active={stepSolved} />
        </div>

        {renderScene()}

        {stepSolved && (
          <div className="mt-2.5 rounded-2xl bg-emerald-600 border-2 border-white px-4 py-2 text-center font-display font-black text-white text-sm sm:text-base flex items-center justify-center gap-2 shadow-md">
            <Sparkles className="w-5 h-5 text-yellow-200 shrink-0" />
            <span>{currentStep.solvedBanner}</span>
          </div>
        )}
      </div>

      {/* Clear Kazakh Logical Question */}
      <div className="rounded-2xl bg-white/95 border-3 border-blue-200 px-5 py-3.5 text-center shadow-sm">
        <p className="font-display font-black text-lg sm:text-xl text-slate-900">
          {currentStep.prompt}
        </p>
        <p className="mt-1 text-xs sm:text-sm font-bold text-slate-500 flex items-center justify-center gap-1.5">
          <Hand className="w-4 h-4 text-orange-500" />
          Дұрыс затты басып таңда немесе шеберханаға сүйреп апар
        </p>
      </div>

      {/* Large Tactile Choice Cards */}
      <div
        className={`grid gap-3 sm:gap-4 max-w-3xl mx-auto ${
          currentStep.choices.length === 4 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-1 sm:grid-cols-3'
        }`}
      >
        {currentStep.choices.map((choice, idx) => {
          const isWrong = wrongId === choice.id;
          const isCorrectSolved = stepSolved && choice.isCorrect;
          const isBeingDragged = draggingChoice?.id === choice.id;
          return (
            <button
              key={choice.id}
              type="button"
              onPointerDown={(e) => handleCardPointerDown(e, choice)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  evaluateChoice(choice);
                }
              }}
              disabled={stepSolved}
              style={{ touchAction: 'none' }}
              className={`pixar-card-3d toy-gloss-3d p-4 rounded-[26px] border-4 border-white flex flex-col items-center justify-center gap-2.5 min-h-[136px] select-none cursor-grab active:cursor-grabbing transition-all ${
                isCorrectSolved
                  ? 'bg-gradient-to-b from-emerald-400 to-green-600 ring-4 ring-emerald-200 shadow-[0_7px_0_#15803D] scale-105'
                  : isWrong
                  ? 'bg-gradient-to-b from-rose-400 to-red-600 ring-4 ring-rose-200 shadow-[0_7px_0_#9F1239] translate-x-1'
                  : `bg-gradient-to-br ${CARD_PALETTES[idx % CARD_PALETTES.length]} hover:-translate-y-1`
              } ${isBeingDragged ? 'opacity-40 scale-95' : ''}`}
            >
              <div className="w-20 h-20 rounded-2xl bg-white/95 shadow-inner flex items-center justify-center pointer-events-none">
                <MissionItemSvg icon={choice.id} size={ageGroup === '2' ? 72 : 66} />
              </div>
              <span
                className="font-display font-black text-sm sm:text-base text-white text-center leading-tight pointer-events-none"
                style={{ textShadow: '0 1.5px 0 rgba(15,23,42,0.4)' }}
              >
                {choice.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Floating Drag Ghost */}
      {draggingChoice && (
        <div
          className="fixed z-50 pointer-events-none -translate-x-1/2 -translate-y-1/2 rounded-3xl bg-white/95 border-4 border-amber-400 p-3 shadow-2xl scale-110"
          style={{ left: dragPos.x, top: dragPos.y }}
        >
          <MissionItemSvg icon={draggingChoice.id} size={74} />
        </div>
      )}
    </div>
  );
};
