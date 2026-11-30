import React from 'react';
import { AgeGroup, WorldConfig, WorldId } from '../types';

export const BalaboomHeroLockup: React.FC = () => {
  return (
    <div className="relative flex flex-col items-center select-none pointer-events-none">
      {/* Rainbow arc behind the right side of BALABOOM */}
      <svg
        viewBox="0 0 260 140"
        className="absolute -right-8 -top-5 w-44 sm:w-56 md:w-64 h-auto opacity-95 -z-0"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="rbFade" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.25" />
          </linearGradient>
        </defs>
        <path d="M20 120 A110 110 0 0 1 240 120" fill="none" stroke="#EF4444" strokeWidth="10" strokeLinecap="round" opacity="0.88" />
        <path d="M32 122 A98 98 0 0 1 228 122" fill="none" stroke="#F97316" strokeWidth="10" strokeLinecap="round" opacity="0.88" />
        <path d="M44 124 A86 86 0 0 1 216 124" fill="none" stroke="#FACC15" strokeWidth="10" strokeLinecap="round" opacity="0.9" />
        <path d="M56 126 A74 74 0 0 1 204 126" fill="none" stroke="#22C55E" strokeWidth="10" strokeLinecap="round" opacity="0.88" />
        <path d="M68 128 A62 62 0 0 1 192 128" fill="none" stroke="#38BDF8" strokeWidth="10" strokeLinecap="round" opacity="0.88" />
        <path d="M80 130 A50 50 0 0 1 180 130" fill="none" stroke="#A855F7" strokeWidth="9" strokeLinecap="round" opacity="0.85" />
      </svg>

      {/* Bold 3D Cartoon BALABOOM Wordmark */}
      <svg
        viewBox="0 0 640 135"
        className="relative z-10 w-[300px] sm:w-[430px] md:w-[520px] h-auto drop-shadow-[0_8px_10px_rgba(12,74,110,0.38)]"
        role="img"
        aria-label="BALABOOM"
      >
        <defs>
          <linearGradient id="balaboomGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFF59D" />
            <stop offset="35%" stopColor="#FFD54F" />
            <stop offset="78%" stopColor="#FFB300" />
            <stop offset="100%" stopColor="#F57C00" />
          </linearGradient>
          <linearGradient id="balaboomBlueRim" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#29B6F6" />
            <stop offset="50%" stopColor="#0288D1" />
            <stop offset="100%" stopColor="#01579B" />
          </linearGradient>
        </defs>

        {/* Deep 3D blue extrusion backdrop */}
        <text
          x="320"
          y="102"
          textAnchor="middle"
          fontFamily="Rubik, sans-serif"
          fontWeight="900"
          fontSize="94"
          letterSpacing="3"
          fill="#01579B"
          stroke="#01579B"
          strokeWidth="22"
          strokeLinejoin="round"
          transform="translate(0, 7)"
        >
          BALABOOM
        </text>

        {/* Mid bright sky-blue outline */}
        <text
          x="320"
          y="102"
          textAnchor="middle"
          fontFamily="Rubik, sans-serif"
          fontWeight="900"
          fontSize="94"
          letterSpacing="3"
          fill="url(#balaboomBlueRim)"
          stroke="url(#balaboomBlueRim)"
          strokeWidth="16"
          strokeLinejoin="round"
        >
          BALABOOM
        </text>

        {/* Crisp white inner glow stroke */}
        <text
          x="320"
          y="102"
          textAnchor="middle"
          fontFamily="Rubik, sans-serif"
          fontWeight="900"
          fontSize="94"
          letterSpacing="3"
          fill="url(#balaboomGold)"
          stroke="#FFFDE7"
          strokeWidth="4"
          strokeLinejoin="round"
        >
          BALABOOM
        </text>

        {/* Main golden gradient letters */}
        <text
          x="320"
          y="102"
          textAnchor="middle"
          fontFamily="Rubik, sans-serif"
          fontWeight="900"
          fontSize="94"
          letterSpacing="3"
          fill="url(#balaboomGold)"
        >
          BALABOOM
        </text>

        {/* Two blue stars inside the O's of BALABOOM */}
        {[381, 463].map((cx) => (
          <g key={cx} transform={`translate(${cx}, 69)`}>
            <circle cx="0" cy="0" r="14" fill="#0284C7" />
            <polygon
              points="0,-11 3.3,-3.5 11.4,-3.5 5,1.6 7.3,9.5 0,4.8 -7.3,9.5 -5,1.6 -11.4,-3.5 -3.3,-3.5"
              fill="#38BDF8"
              stroke="#E0F2FE"
              strokeWidth="1.2"
            />
          </g>
        ))}

        {/* Small twinkling sparkle stars around title */}
        <polygon points="48,26 51,33 58,36 51,39 48,46 45,39 38,36 45,33" fill="#FFF59D" />
        <polygon points="588,24 591,31 598,34 591,37 588,44 585,37 578,34 585,31" fill="#FFF59D" />
      </svg>

      {/* Wooden-Plank Ribbon Banner */}
      <div className="relative z-10 -mt-3 sm:-mt-4 px-5 sm:px-8 py-1.5 sm:py-2 rounded-2xl border-[3px] border-[#6D2E08] shadow-[0_5px_0_#5A2304,0_10px_18px_rgba(0,0,0,0.25)] bg-gradient-to-b from-[#F59E3D] via-[#D97724] to-[#B45309] flex items-center justify-center">
        {/* Decorative wooden rivets */}
        <span className="hidden sm:block w-2 h-2 rounded-full bg-[#FEF3C7] border border-[#78350F] mr-3 shadow-inner" />
        <span className="font-display font-extrabold text-sm sm:text-xl md:text-2xl text-white tracking-wide drop-shadow-[0_2px_2px_rgba(90,35,4,0.85)] whitespace-nowrap">
          Кішкентай зерттеушілер әлемі
        </span>
        <span className="hidden sm:block w-2 h-2 rounded-full bg-[#FEF3C7] border border-[#78350F] ml-3 shadow-inner" />
      </div>

      {/* Crisp Subtitle with white halo */}
      <p
        className="relative z-10 mt-1.5 sm:mt-2 font-display font-extrabold text-base sm:text-xl md:text-2xl text-[#0D47A1] tracking-tight"
        style={{
          textShadow:
            '0 2px 0 #ffffff, 0 -2px 0 #ffffff, 2px 0 0 #ffffff, -2px 0 0 #ffffff, 2px 2px 0 #ffffff, -2px -2px 0 #ffffff, 0 4px 10px rgba(12,74,110,0.25)',
        }}
      >
        Ойнай отырып, үйренеміз!
      </p>
    </div>
  );
};

export const BoyAgeAvatar: React.FC<{ size?: number }> = ({ size = 54 }) => (
  <svg width={size} height={size} viewBox="0 0 80 80" className="shrink-0" aria-hidden="true">
    <circle cx="40" cy="40" r="37" fill="#FEF3C7" stroke="#FFFFFF" strokeWidth="4" />
    {/* Shoulders / green shirt */}
    <path d="M18 71C22 57 30 53 40 53C50 53 58 57 62 71" fill="#43A047" />
    {/* Ears */}
    <circle cx="19" cy="40" r="6" fill="#FDBA74" />
    <circle cx="61" cy="40" r="6" fill="#FDBA74" />
    {/* Face */}
    <circle cx="40" cy="39" r="20" fill="#FED7AA" />
    {/* Hair */}
    <path
      d="M20 35C20 20 30 14 41 14C53 14 60 22 60 35C56 26 48 25 41 26C33 27 25 28 20 35Z"
      fill="#78350F"
    />
    <path d="M36 16C40 10 47 11 49 16" fill="#78350F" />
    {/* Rosy cheeks */}
    <circle cx="28" cy="43" r="3.5" fill="#FB7185" opacity="0.45" />
    <circle cx="52" cy="43" r="3.5" fill="#FB7185" opacity="0.45" />
    {/* Eyes */}
    <circle cx="32" cy="38" r="3.2" fill="#1E293B" />
    <circle cx="48" cy="38" r="3.2" fill="#1E293B" />
    <circle cx="33" cy="37" r="1.1" fill="#FFFFFF" />
    <circle cx="49" cy="37" r="1.1" fill="#FFFFFF" />
    {/* Happy smile */}
    <path d="M33 46C36 51 44 51 47 46Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1.5" />
  </svg>
);

export const GirlAgeAvatar: React.FC<{ size?: number }> = ({ size = 54 }) => (
  <svg width={size} height={size} viewBox="0 0 80 80" className="shrink-0" aria-hidden="true">
    <circle cx="40" cy="40" r="37" fill="#E0F2FE" stroke="#FFFFFF" strokeWidth="4" />
    {/* Pigtails */}
    <circle cx="15" cy="38" r="9" fill="#6D2818" />
    <circle cx="65" cy="38" r="9" fill="#6D2818" />
    <circle cx="21" cy="31" r="3.2" fill="#EC4899" />
    <circle cx="59" cy="31" r="3.2" fill="#EC4899" />
    {/* Shoulders / yellow shirt */}
    <path d="M18 71C22 57 30 53 40 53C50 53 58 57 62 71" fill="#FACC15" />
    {/* Face */}
    <circle cx="40" cy="40" r="19.5" fill="#FED7AA" />
    {/* Hair bangs */}
    <path
      d="M20 35C21 19 31 14 40 14C49 14 59 19 60 35C54 27 46 26 40 28C34 26 26 27 20 35Z"
      fill="#6D2818"
    />
    {/* Rosy cheeks */}
    <circle cx="28" cy="44" r="3.5" fill="#FB7185" opacity="0.48" />
    <circle cx="52" cy="44" r="3.5" fill="#FB7185" opacity="0.48" />
    {/* Eyes */}
    <circle cx="32.5" cy="39" r="3.2" fill="#1E293B" />
    <circle cx="47.5" cy="39" r="3.2" fill="#1E293B" />
    <circle cx="33.5" cy="38" r="1.1" fill="#FFFFFF" />
    <circle cx="48.5" cy="38" r="1.1" fill="#FFFFFF" />
    {/* Happy smile */}
    <path d="M33.5 47C36.5 51.5 43.5 51.5 46.5 47Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1.5" />
  </svg>
);

export const GeniusAgeAvatar: React.FC<{ size?: number }> = ({ size = 54 }) => (
  <svg width={size} height={size} viewBox="0 0 80 80" className="shrink-0" aria-hidden="true">
    <circle cx="40" cy="40" r="37" fill="#EDE9FE" stroke="#FFFFFF" strokeWidth="4" />
    {/* Shoulders / purple shirt */}
    <path d="M18 71C22 57 30 53 40 53C50 53 58 57 62 71" fill="#7C3AED" />
    {/* Ears */}
    <circle cx="19" cy="42" r="5.5" fill="#FDBA74" />
    <circle cx="61" cy="42" r="5.5" fill="#FDBA74" />
    {/* Face */}
    <circle cx="40" cy="41" r="19" fill="#FED7AA" />
    {/* Graduation Cap */}
    <rect x="27" y="17" width="26" height="8" rx="3" fill="#1E3A8A" />
    <polygon points="40,7 64,16 40,24 16,16" fill="#2563EB" stroke="#1E3A8A" strokeWidth="1.8" />
    <line x1="57" y1="18" x2="59" y2="29" stroke="#FACC15" strokeWidth="2.5" />
    <circle cx="59" cy="30" r="2.5" fill="#FACC15" />
    {/* Glasses */}
    <circle cx="32" cy="40" r="6" fill="none" stroke="#1E293B" strokeWidth="2.2" />
    <circle cx="48" cy="40" r="6" fill="none" stroke="#1E293B" strokeWidth="2.2" />
    <line x1="38" y1="40" x2="42" y2="40" stroke="#1E293B" strokeWidth="2.2" />
    {/* Eyes */}
    <circle cx="32" cy="40" r="2.5" fill="#1E293B" />
    <circle cx="48" cy="40" r="2.5" fill="#1E293B" />
    {/* Happy smile */}
    <path d="M33 49C36 53 44 53 47 49Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1.5" />
  </svg>
);

interface IslandTheme {
  rimColor: string;
  rimDark: string;
  topColor: string;
  badgeBg: string;
  ribbonClass: string;
  shortDisplayTitle: string;
}

const ISLAND_THEMES: Record<WorldId, IslandTheme> = {
  lab: {
    rimColor: '#A855F7',
    rimDark: '#6B21A8',
    topColor: '#C084FC',
    badgeBg: '#7E22CE',
    ribbonClass: 'from-[#A855F7] to-[#7E22CE] border-[#581C87]',
    shortDisplayTitle: 'Зерттеушілер әлемі',
  },
  colors: {
    rimColor: '#84CC16',
    rimDark: '#4D7C0F',
    topColor: '#A3E635',
    badgeBg: '#65A30D',
    ribbonClass: 'from-[#84CC16] to-[#4D7C0F] border-[#365314]',
    shortDisplayTitle: 'Түстер әлемі',
  },
  inclusive: {
    rimColor: '#F43F5E',
    rimDark: '#BE123C',
    topColor: '#FDA4AF',
    badgeBg: '#E11D48',
    ribbonClass: 'from-[#FB7185] to-[#E11D48] border-[#9F1239]',
    shortDisplayTitle: 'Ерекше әлем',
  },
  robotics: {
    rimColor: '#38BDF8',
    rimDark: '#0369A1',
    topColor: '#7DD3FC',
    badgeBg: '#0284C7',
    ribbonClass: 'from-[#38BDF8] to-[#0284C7] border-[#075985]',
    shortDisplayTitle: 'Робототехника',
  },
  nature: {
    rimColor: '#22C55E',
    rimDark: '#15803D',
    topColor: '#4ADE80',
    badgeBg: '#16A34A',
    ribbonClass: 'from-[#4ADE80] to-[#16A34A] border-[#14532D]',
    shortDisplayTitle: 'Табиғат әлемі',
  },
  smart: {
    rimColor: '#F59E0B',
    rimDark: '#B45309',
    topColor: '#FCD34D',
    badgeBg: '#D97706',
    ribbonClass: 'from-[#FBBF24] to-[#D97706] border-[#92400E]',
    shortDisplayTitle: 'Ақылды балапан',
  },
};

const IslandPropArtwork: React.FC<{ worldId: WorldId }> = ({ worldId }) => {
  switch (worldId) {
    case 'lab':
      return (
        <g>
          {/* Tall purple Erlenmeyer flask */}
          <path d="M58 26H72V44L88 86C89 90 86 94 81 94H49C44 94 41 90 42 86L58 44V26Z" fill="#E0F2FE" fillOpacity="0.88" stroke="#0284C7" strokeWidth="2.5" />
          <path d="M47 73H83L87 86C88 89 85 92 81 92H49C45 92 42 89 43 86Z" fill="#C026D3" />
          <rect x="55" y="21" width="20" height="6" rx="3" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2" />
          <circle cx="62" cy="81" r="3" fill="#F5D0FE" />
          <circle cx="71" cy="84" r="2.2" fill="#F5D0FE" />
          {/* Blue cylindrical bottle */}
          <rect x="92" y="42" width="20" height="52" rx="7" fill="#BAE6FD" fillOpacity="0.9" stroke="#0284C7" strokeWidth="2.5" />
          <rect x="95" y="64" width="14" height="27" rx="4" fill="#0EA5E9" />
          <rect x="96" y="34" width="12" height="9" rx="3" fill="#38BDF8" stroke="#0284C7" strokeWidth="2" />
          {/* Round golden flask */}
          <rect x="122" y="54" width="10" height="14" rx="2" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2" />
          <circle cx="127" cy="80" r="15" fill="#FEF9C3" stroke="#0284C7" strokeWidth="2.5" />
          <path d="M114 82A13 13 0 0 0 140 82Z" fill="#FACC15" />
          {/* Lab sparkles */}
          <polygon points="44,44 46,49 51,51 46,53 44,58 42,53 37,51 42,49" fill="#FEF08A" />
          <polygon points="134,34 136,38 140,40 136,42 134,46 132,42 128,40 132,38" fill="#FEF08A" />
        </g>
      );

    case 'colors':
      return (
        <g>
          {/* Rainbow arch */}
          <path d="M36 90A54 54 0 0 1 144 90" fill="none" stroke="#EF4444" strokeWidth="7" strokeLinecap="round" />
          <path d="M43 90A47 47 0 0 1 137 90" fill="none" stroke="#F97316" strokeWidth="7" strokeLinecap="round" />
          <path d="M50 90A40 40 0 0 1 130 90" fill="none" stroke="#FACC15" strokeWidth="7" strokeLinecap="round" />
          <path d="M57 90A33 33 0 0 1 123 90" fill="none" stroke="#22C55E" strokeWidth="7" strokeLinecap="round" />
          <path d="M64 90A26 26 0 0 1 116 90" fill="none" stroke="#3B82F6" strokeWidth="7" strokeLinecap="round" />
          {/* Little cloud */}
          <circle cx="42" cy="90" r="8" fill="#FFFFFF" />
          <circle cx="51" cy="88" r="10" fill="#FFFFFF" />
          <circle cx="60" cy="91" r="7" fill="#FFFFFF" />
          {/* Wooden palette */}
          <path
            d="M78 72C78 58 94 52 114 55C131 58 140 69 135 82C131 92 118 96 105 94C97 93 96 86 92 86C85 86 78 82 78 72Z"
            fill="#FCD34D"
            stroke="#92400E"
            strokeWidth="2.5"
          />
          <circle cx="94" cy="67" r="5" fill="#EF4444" />
          <circle cx="109" cy="63" r="5" fill="#22C55E" />
          <circle cx="123" cy="69" r="5" fill="#3B82F6" />
          <circle cx="120" cy="82" r="5" fill="#A855F7" />
          <circle cx="88" cy="79" r="4" fill="#B45309" />
          {/* Paintbrush */}
          <path d="M126 30L133 35L114 66L108 62Z" fill="#B45309" stroke="#78350F" strokeWidth="1.5" />
          <path d="M128 24C133 18 140 22 136 31L132 34L126 30Z" fill="#EC4899" />
        </g>
      );

    case 'inclusive':
      return (
        <g>
          {/* Rainbow puzzle heart */}
          <path
            d="M90 92C90 92 52 69 52 46C52 34 61 26 72 26C80 26 87 31 90 38C93 31 100 26 108 26C119 26 128 34 128 46C128 69 90 92 90 92Z"
            fill="#FACC15"
            stroke="#9F1239"
            strokeWidth="2.5"
          />
          {/* Colored quadrant highlights on heart */}
          <path d="M90 38C87 31 80 26 72 26C61 26 52 34 52 46C52 52 55 58 60 64H90V38Z" fill="#FB7185" opacity="0.9" />
          <path d="M90 38C93 31 100 26 108 26C119 26 128 34 128 46C128 52 125 58 120 64H90V38Z" fill="#38BDF8" opacity="0.9" />
          <path d="M60 64C68 75 82 86 90 92V64H60Z" fill="#FACC15" opacity="0.95" />
          <path d="M120 64C112 75 98 86 90 92V64H120Z" fill="#4ADE80" opacity="0.95" />
          {/* Puzzle seam lines & connectors */}
          <path d="M90 38V92M56 64H124" stroke="#7F1D1D" strokeWidth="2" opacity="0.7" />
          <circle cx="90" cy="51" r="5" fill="#FB7185" />
          <circle cx="76" cy="64" r="5" fill="#FACC15" />
          <circle cx="105" cy="64" r="5" fill="#4ADE80" />
          {/* Little cheerful apples & bush */}
          <circle cx="44" cy="84" r="10" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2" />
          <path d="M44 74C46 69 51 69 52 72" stroke="#22C55E" strokeWidth="3" strokeLinecap="round" />
          <circle cx="58" cy="89" r="7" fill="#FB7185" stroke="#881337" strokeWidth="1.8" />
          <circle cx="135" cy="86" r="8" fill="#22C55E" />
          <circle cx="127" cy="89" r="6" fill="#FACC15" />
        </g>
      );

    case 'robotics':
      return (
        <g>
          {/* Orange Gear (Left) */}
          <g transform="translate(49, 71)">
            <circle cx="0" cy="0" r="16" fill="#F97316" stroke="#9A3412" strokeWidth="2" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <rect key={deg} x="-3.5" y="-20" width="7" height="7" rx="1.5" fill="#F97316" transform={`rotate(${deg})`} />
            ))}
            <circle cx="0" cy="0" r="7" fill="#FFEDD5" stroke="#9A3412" strokeWidth="1.8" />
          </g>
          {/* Blue Gear (Right) */}
          <g transform="translate(131, 74)">
            <circle cx="0" cy="0" r="15" fill="#2563EB" stroke="#1E3A8A" strokeWidth="2" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <rect key={deg} x="-3.5" y="-19" width="7" height="7" rx="1.5" fill="#2563EB" transform={`rotate(${deg})`} />
            ))}
            <circle cx="0" cy="0" r="6.5" fill="#DBEAFE" stroke="#1E3A8A" strokeWidth="1.8" />
          </g>
          {/* Mini White & Teal Robot */}
          <line x1="90" y1="22" x2="90" y2="30" stroke="#0284C7" strokeWidth="3" />
          <circle cx="90" cy="20" r="4.5" fill="#38BDF8" />
          {/* Head */}
          <rect x="68" y="29" width="44" height="33" rx="15" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.5" />
          {/* Ear pods */}
          <rect x="62" y="38" width="7" height="15" rx="3.5" fill="#14B8A6" />
          <rect x="111" y="38" width="7" height="15" rx="3.5" fill="#14B8A6" />
          {/* Visor & eyes */}
          <rect x="74" y="36" width="32" height="19" rx="8" fill="#0F172A" />
          <circle cx="83" cy="45" r="4" fill="#38BDF8" />
          <circle cx="97" cy="45" r="4" fill="#38BDF8" />
          <circle cx="84" cy="44" r="1.4" fill="#FFFFFF" />
          <circle cx="98" cy="44" r="1.4" fill="#FFFFFF" />
          {/* Body */}
          <rect x="74" y="64" width="32" height="24" rx="10" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.5" />
          <circle cx="90" cy="76" r="6" fill="#2DD4BF" />
          {/* Little arms */}
          <path d="M74 68L63 75" stroke="#14B8A6" strokeWidth="6" strokeLinecap="round" />
          <path d="M106 68L117 75" stroke="#14B8A6" strokeWidth="6" strokeLinecap="round" />
        </g>
      );

    case 'nature':
      return (
        <g>
          {/* Lush tree */}
          <rect x="64" y="54" width="14" height="38" rx="4" fill="#92400E" stroke="#451A03" strokeWidth="2" />
          <circle cx="71" cy="44" r="22" fill="#22C55E" stroke="#15803D" strokeWidth="2.5" />
          <circle cx="54" cy="49" r="15" fill="#4ADE80" />
          <circle cx="88" cy="48" r="15" fill="#16A34A" />
          <circle cx="71" cy="31" r="14" fill="#4ADE80" />
          {/* Squirrel on the right */}
          <path
            d="M126 88C139 88 144 72 138 61C134 54 127 58 125 66C124 72 121 82 126 88Z"
            fill="#EA580C"
            stroke="#7C2D12"
            strokeWidth="2"
          />
          <ellipse cx="115" cy="78" rx="11" ry="13" fill="#F97316" stroke="#7C2D12" strokeWidth="2" />
          <ellipse cx="112" cy="80" rx="6" ry="9" fill="#FED7AA" />
          <circle cx="113" cy="60" r="10.5" fill="#F97316" stroke="#7C2D12" strokeWidth="2" />
          {/* Squirrel ears */}
          <polygon points="107,51 110,43 114,50" fill="#EA580C" stroke="#7C2D12" strokeWidth="1.5" />
          <polygon points="116,51 120,44 122,52" fill="#EA580C" stroke="#7C2D12" strokeWidth="1.5" />
          <circle cx="110" cy="59" r="2.2" fill="#1E293B" />
          <circle cx="117" cy="59" r="2.2" fill="#1E293B" />
          <circle cx="113" cy="63" r="1.8" fill="#7C2D12" />
          {/* Flowers */}
          <circle cx="48" cy="88" r="4" fill="#FACC15" />
          <circle cx="56" cy="91" r="3.5" fill="#F43F5E" />
        </g>
      );

    case 'smart':
      return (
        <g>
          {/* Cute Owl */}
          <ellipse cx="78" cy="71" rx="22" ry="23" fill="#C27834" stroke="#78350F" strokeWidth="2.5" />
          <ellipse cx="78" cy="75" rx="14" ry="16" fill="#FEF3C7" />
          {/* Owl eyes */}
          <circle cx="70" cy="59" r="8.5" fill="#FFFFFF" stroke="#78350F" strokeWidth="2" />
          <circle cx="86" cy="59" r="8.5" fill="#FFFFFF" stroke="#78350F" strokeWidth="2" />
          <circle cx="71" cy="59" r="4.2" fill="#1E293B" />
          <circle cx="85" cy="59" r="4.2" fill="#1E293B" />
          <circle cx="72" cy="57.5" r="1.5" fill="#FFFFFF" />
          <circle cx="86" cy="57.5" r="1.5" fill="#FFFFFF" />
          {/* Beak */}
          <polygon points="78,63 74,70 82,70" fill="#F59E0B" stroke="#92400E" strokeWidth="1.5" />
          {/* Graduation cap */}
          <rect x="65" y="40" width="26" height="9" rx="3" fill="#1E3A8A" />
          <polygon points="78,27 104,38 78,46 52,38" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="2" />
          <line x1="96" y1="40" x2="98" y2="52" stroke="#FACC15" strokeWidth="2.5" />
          <circle cx="98" cy="53" r="2.5" fill="#FACC15" />
          {/* Open blue book */}
          <path d="M98 73L116 66V88L98 94Z" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="2.2" />
          <path d="M134 73L116 66V88L134 94Z" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="2.2" />
          <path d="M96 74L116 66L136 74" fill="none" stroke="#1E40AF" strokeWidth="2.5" />
          <line x1="103" y1="77" x2="112" y2="74" stroke="#60A5FA" strokeWidth="2" strokeLinecap="round" />
          <line x1="129" y1="77" x2="120" y2="74" stroke="#60A5FA" strokeWidth="2" strokeLinecap="round" />
        </g>
      );
  }
};

interface HomeWorldIslandsProps {
  worlds: WorldConfig[];
  ageGroup: AgeGroup;
  hoveredWorldId: WorldId | null;
  onHoverWorld: (id: WorldId | null) => void;
  onSelectWorld: (id: WorldId) => void;
  getCompletedCount: (worldId: WorldId) => number;
}

export const HomeWorldIslands: React.FC<HomeWorldIslandsProps> = ({
  worlds,
  hoveredWorldId,
  onHoverWorld,
  onSelectWorld,
  getCompletedCount,
}) => {
  return (
    <div className="w-full max-w-[1380px] mx-auto px-3 sm:px-6 pb-3 sm:pb-5">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3.5 items-end">
        {worlds.map((w) => {
          const theme = ISLAND_THEMES[w.id];
          const isHovered = hoveredWorldId === w.id;
          const completed = getCompletedCount(w.id);

          return (
            <button
              key={w.id}
              type="button"
              onMouseEnter={() => onHoverWorld(w.id)}
              onMouseLeave={() => onHoverWorld(null)}
              onFocus={() => onHoverWorld(w.id)}
              onBlur={() => onHoverWorld(null)}
              onClick={() => onSelectWorld(w.id)}
              className={`group relative flex flex-col items-center text-center focus:outline-none cursor-pointer transition-transform duration-200 ${
                isHovered ? '-translate-y-2 scale-[1.03]' : 'hover:-translate-y-2 active:translate-y-0.5'
              }`}
            >
              {/* Floating 3D-Styled Island + Prop SVG */}
              <div className="relative w-full max-w-[186px] -mb-4 pointer-events-none">
                <svg
                  viewBox="0 0 180 148"
                  className="w-full h-auto drop-shadow-[0_10px_12px_rgba(15,23,42,0.28)]"
                  aria-hidden="true"
                >
                  {/* Rocky inverted island base */}
                  <path
                    d="M28 102L46 131C56 144 74 146 90 146C106 146 124 144 134 131L152 102Z"
                    fill="#B45309"
                  />
                  <path
                    d="M32 102L52 132C62 141 76 143 90 143C100 143 114 140 124 132L144 102Z"
                    fill="#D97706"
                  />
                  <path d="M58 112L70 138L84 136L78 112Z" fill="#92400E" opacity="0.55" />
                  <path d="M104 112L108 138L124 130L132 110Z" fill="#78350F" opacity="0.45" />

                  {/* Colored turf rim */}
                  <ellipse cx="90" cy="100" rx="68" ry="18" fill={theme.rimDark} />
                  <ellipse cx="90" cy="95" rx="68" ry="17" fill={theme.rimColor} />
                  <ellipse cx="90" cy="92" rx="60" ry="13" fill={theme.topColor} />

                  {/* Prop sitting cleanly on the island */}
                  <IslandPropArtwork worldId={w.id} />
                </svg>
              </div>

              {/* Numbered Glossy Circle Badge */}
              <div
                className="relative z-20 w-8 h-8 sm:w-9 sm:h-9 rounded-full border-[3px] border-white text-white font-display font-black text-base sm:text-lg flex items-center justify-center shadow-[0_3px_6px_rgba(0,0,0,0.28)] -mb-3.5"
                style={{ backgroundColor: theme.badgeBg }}
              >
                {w.order}
              </div>

              {/* Colored Rounded Nameplate Ribbon */}
              <div
                className={`relative z-10 w-full rounded-2xl border-2 border-b-4 bg-gradient-to-b ${theme.ribbonClass} px-2.5 pt-4 pb-2 shadow-[0_6px_14px_rgba(15,23,42,0.28)] flex flex-col items-center justify-center min-h-[58px] sm:min-h-[62px]`}
              >
                <span className="font-display font-extrabold text-xs sm:text-[13px] text-white leading-tight drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
                  {theme.shortDisplayTitle}
                </span>
                <span className="mt-0.5 px-2 py-0.5 rounded-full bg-black/20 text-[10px] font-bold text-white/95 tabular-nums">
                  {completed}/4 орындалды
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
