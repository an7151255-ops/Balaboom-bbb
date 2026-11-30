import { AgeGroup, WorldConfig } from '../types';

export const ACCURATE_COLORS = {
  red: { name: 'Қызыл', hex: '#E53935' },
  yellow: { name: 'Сары', hex: '#FDD835' },
  blue: { name: 'Көк', hex: '#1976D2' },
  green: { name: 'Жасыл', hex: '#43A047' },
  orange: { name: 'Қызғылт сары', hex: '#FB8C00' },
  purple: { name: 'Күлгін', hex: '#8E44AD' },
  white: { name: 'Ақ', hex: '#FFFFFF' },
  black: { name: 'Қара', hex: '#212121' },
} as const;

export interface AgeProfileInfo {
  id: AgeGroup;
  label: string;
  title: string;
  subtitle: string;
  summary: string;
}

export const AGE_PROFILES: Record<AgeGroup, AgeProfileInfo> = {
  '2': {
    id: '2',
    label: '2 ЖАС',
    title: 'Алғашқы қадам',
    subtitle: '2 жас — Алғашқы қадам',
    summary: 'Максимум 2 таңдау · Үлкен нысандар · Бір қадамдық ойын',
  },
  '3': {
    id: '3',
    label: '3 ЖАС',
    title: 'Ізденімпаз бала',
    subtitle: '3 жас — Ізденімпаз бала',
    summary: '3–4 таңдау · Сұрыптау, салыстыру және көрнекі есте сақтау',
  },
  '4': {
    id: '4',
    label: '4 ЖАС',
    title: 'Кішкентай данышпан',
    subtitle: '4 жас — Кішкентай данышпан',
    summary: '4–6 таңдау · Логика, реттілік және көпқадамдық тапсырма',
  },
};

export const WORLDS: WorldConfig[] = [
  {
    id: 'lab',
    order: 1,
    title: 'Кішкентай зерттеушілер',
    shortTitle: 'Зерттеушілер',
    subtitle: 'Құпия ашу, бақылау және логика',
    description:
      'Сиқырлы құпияларды ашып, қай зат ауысқанын байқап, жасырынған достарды табатын 3D зерттеу әлемі.',
    characterName: 'Зерттеуші Болашақ',
    accentHex: '#0EA5E9',
    gradientClass: 'from-sky-500 to-indigo-600',
    surfaceClass: 'bg-sky-50',
    borderClass: 'border-sky-200',
    textClass: 'text-sky-900',
    islandColor: 0x38bdf8,
    islandAccent: 0x0284c7,
    islandPos: [-5.8, 0.7, 2.2],
  },
  {
    id: 'colors',
    order: 2,
    title: 'Түстер әлемі',
    shortTitle: 'Түстер әлемі',
    subtitle: 'Бояулар, кемпірқосақ және сұрыптау',
    description:
      'Сиқырлы бояуларды араластыр, түстерді құтқар, кемпірқосақты құрастыр және жоғалған түсті тап!',
    characterName: 'Суретші Кемпірқосақ',
    accentHex: '#FB8C00',
    gradientClass: 'from-amber-500 to-orange-600',
    surfaceClass: 'bg-amber-50',
    borderClass: 'border-amber-200',
    textClass: 'text-amber-950',
    islandColor: 0xfb8c00,
    islandAccent: 0xe53935,
    islandPos: [0, 1.3, 4.2],
  },
  {
    id: 'inclusive',
    order: 3,
    title: 'Барлығына арналған',
    shortTitle: 'Барлығына арналған',
    subtitle: 'Тыныш зейін, есте сақтау және үйлесім',
    description:
      'Уақыт шектеусіз, жарқылдаусыз және тыныш ырғақта зейінді, көру қабылдауын және қол-көз үйлесімін дамытатын мейірімді орта.',
    characterName: 'Мейірімді Жұлдызша',
    accentHex: '#0D9488',
    gradientClass: 'from-teal-500 to-emerald-600',
    surfaceClass: 'bg-teal-50',
    borderClass: 'border-teal-200',
    textClass: 'text-teal-950',
    islandColor: 0x2dd4bf,
    islandAccent: 0x0f766e,
    islandPos: [5.8, 0.7, 2.2],
    isInclusive: true,
  },
  {
    id: 'robotics',
    order: 4,
    title: 'Робототехника және STEAM',
    shortTitle: 'Робототехника',
    subtitle: 'Құрастыру, бағыт және техникалық логика',
    description:
      'Дос роботты құрастыр, бағыт тілдерімен жол көрсет, жетіспейтін бөлшекті тауып, тапсырманы орында!',
    characterName: 'Инженер Бот',
    accentHex: '#2563EB',
    gradientClass: 'from-blue-600 to-indigo-600',
    surfaceClass: 'bg-blue-50',
    borderClass: 'border-blue-200',
    textClass: 'text-blue-950',
    islandColor: 0x3b82f6,
    islandAccent: 0x1d4ed8,
    islandPos: [-5.2, 0.2, -3.5],
  },
  {
    id: 'nature',
    order: 5,
    title: 'Табиғат әлемі',
    shortTitle: 'Табиғат әлемі',
    subtitle: 'Жануарлар, дауыстар және сиқырлы бақ',
    description:
      'Жануарлардың мекені мен дауысын таны, сиқырлы бақты өсір және табиғатты бірге қорға!',
    characterName: 'Орманшы Тиін',
    accentHex: '#43A047',
    gradientClass: 'from-emerald-500 to-green-600',
    surfaceClass: 'bg-emerald-50',
    borderClass: 'border-emerald-200',
    textClass: 'text-emerald-950',
    islandColor: 0x43a047,
    islandAccent: 0x15803d,
    islandPos: [0, 0.1, -4.8],
  },
  {
    id: 'smart',
    order: 6,
    title: 'Ақылды балапан',
    shortTitle: 'Ақылды балапан',
    subtitle: 'Сандар, пішіндер және логикалық ойлау',
    description:
      'Сандарды салыстыр, пішіндер қаласын сал, артық затты тауып, суреттің жалғасын шеш!',
    characterName: 'Данышпан Балапан',
    accentHex: '#8E44AD',
    gradientClass: 'from-violet-600 to-purple-700',
    surfaceClass: 'bg-violet-50',
    borderClass: 'border-violet-200',
    textClass: 'text-violet-950',
    islandColor: 0x8e44ad,
    islandAccent: 0x6d28d9,
    islandPos: [5.2, 0.2, -3.5],
  },
];

export const getWorldById = (id: string): WorldConfig =>
  WORLDS.find((w) => w.id === id) ?? WORLDS[0];
