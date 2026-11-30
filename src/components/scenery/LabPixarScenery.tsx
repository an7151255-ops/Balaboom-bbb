import React, { useId } from 'react';

interface LabPixarSceneryProps {
  variant?: 'section' | 'game';
}

const FLOATING_BUBBLES = [
  { left: '5%', top: '14%', size: 68, delay: '0s', tint: 'from-amber-100/80 via-cyan-200/35 to-rose-300/45' },
  { left: '14%', top: '54%', size: 48, delay: '1.1s', tint: 'from-pink-200/75 via-amber-200/35 to-sky-300/45' },
  { left: '22%', top: '80%', size: 36, delay: '0.4s', tint: 'from-yellow-100/80 via-orange-200/35 to-pink-300/45' },
  { left: '84%', top: '15%', size: 74, delay: '0.6s', tint: 'from-amber-100/80 via-orange-200/35 to-violet-300/45' },
  { left: '90%', top: '52%', size: 52, delay: '1.8s', tint: 'from-emerald-200/70 via-amber-100/35 to-cyan-300/45' },
  { left: '48%', top: '10%', size: 40, delay: '2.3s', tint: 'from-white/80 via-amber-200/40 to-sky-300/45' },
  { left: '74%', top: '76%', size: 46, delay: '0.9s', tint: 'from-orange-200/75 via-yellow-100/35 to-rose-300/45' },
  { left: '26%', top: '24%', size: 34, delay: '1.5s', tint: 'from-yellow-100/80 via-cyan-200/35 to-amber-300/45' },
];

const SPARKLES = [
  { left: '11%', top: '26%', size: 22, delay: '0.2s', color: '#FDE047' },
  { left: '28%', top: '14%', size: 18, delay: '1.0s', color: '#FEF9C3' },
  { left: '67%', top: '13%', size: 24, delay: '0.5s', color: '#FDE047' },
  { left: '80%', top: '33%', size: 20, delay: '1.4s', color: '#FDBA74' },
  { left: '92%', top: '22%', size: 22, delay: '2.0s', color: '#FDE047' },
  { left: '8%', top: '72%', size: 18, delay: '0.8s', color: '#FDE68A' },
  { left: '88%', top: '78%', size: 22, delay: '1.7s', color: '#FEF08A' },
];

export const LabPixarScenery: React.FC<LabPixarSceneryProps> = ({ variant = 'section' }) => {
  const uid = useId().replace(/:/g, '');

  return (
    <div
      aria-hidden="true"
      className="fixed inset-x-0 top-[72px] bottom-0 z-0 pointer-events-none select-none overflow-hidden"
      style={{
        background:
          'linear-gradient(172deg, #38BDF8 0%, #67E8F9 22%, #FDE68A 56%, #FDBA74 82%, #FB923C 100%)',
      }}
    >
      {/* Warm Golden Sunlit Volumetric Glows + Magical Potion Halos */}
      <div
        className="absolute -top-20 left-1/2 -translate-x-1/2 w-[1120px] h-[540px] opacity-90 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 50% 25%, rgba(254, 249, 195, 0.96) 0%, rgba(253, 224, 71, 0.48) 42%, rgba(56, 189, 248, 0) 76%)',
        }}
      />
      <div
        className="absolute top-6 -left-24 w-[600px] h-[600px] opacity-75 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(251, 146, 60, 0.55) 0%, rgba(192, 132, 252, 0.25) 45%, rgba(56, 189, 248, 0) 72%)',
        }}
      />
      <div
        className="absolute top-10 -right-20 w-[600px] h-[600px] opacity-75 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(253, 224, 71, 0.6) 0%, rgba(34, 211, 238, 0.24) 48%, rgba(34, 211, 238, 0) 74%)',
        }}
      />

      {/* Diagonal Warm Golden Sunbeam Shafts */}
      <div
        className="absolute -top-24 left-[17%] w-60 h-[125%] rotate-12 opacity-45 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(254,249,195,0.85) 0%, rgba(253,224,71,0.22) 55%, rgba(255,255,255,0) 100%)',
        }}
      />
      <div
        className="absolute -top-24 right-[21%] w-68 h-[125%] -rotate-12 opacity-40 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(254,240,138,0.8) 0%, rgba(251,146,60,0.2) 55%, rgba(255,255,255,0) 100%)',
        }}
      />

      {/* Full-Viewport 3D Pixar Magical Laboratory Scene */}
      <svg
        viewBox="0 0 1440 820"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full opacity-95 pointer-events-none"
      >
        <defs>
          <linearGradient id={`${uid}-arch`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FEF3C7" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#FDBA74" stopOpacity="0.22" />
          </linearGradient>
          <linearGradient id={`${uid}-wood`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FBBF24" />
            <stop offset="55%" stopColor="#D97706" />
            <stop offset="100%" stopColor="#92400E" />
          </linearGradient>
          <linearGradient id={`${uid}-bench`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFBEB" />
            <stop offset="55%" stopColor="#FDE68A" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
          <radialGradient id={`${uid}-purple`} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#F5D0FE" />
            <stop offset="50%" stopColor="#C026D3" />
            <stop offset="100%" stopColor="#701A75" />
          </radialGradient>
          <radialGradient id={`${uid}-coral`} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FECDD3" />
            <stop offset="52%" stopColor="#F43F5E" />
            <stop offset="100%" stopColor="#9F1239" />
          </radialGradient>
          <radialGradient id={`${uid}-cyan`} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#A5F3FC" />
            <stop offset="55%" stopColor="#06B6D4" />
            <stop offset="100%" stopColor="#0E7490" />
          </radialGradient>
          <radialGradient id={`${uid}-gold`} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FEF9C3" />
            <stop offset="55%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </radialGradient>
          <radialGradient id={`${uid}-green`} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#BEF264" />
            <stop offset="55%" stopColor="#22C55E" />
            <stop offset="100%" stopColor="#15803D" />
          </radialGradient>
          <linearGradient id={`${uid}-brass`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="50%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
          <filter id={`${uid}-glow`} x="-35%" y="-35%" width="170%" height="170%">
            <feGaussianBlur stdDeviation="10" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Warm Sunlit Clouds Outside Skylight */}
        <g opacity="0.86">
          <ellipse cx="420" cy="145" rx="118" ry="42" fill="#FFFBEB" />
          <ellipse cx="490" cy="130" rx="76" ry="38" fill="#FFFFFF" />
          <ellipse cx="990" cy="136" rx="126" ry="44" fill="#FFFBEB" />
          <ellipse cx="1062" cy="122" rx="82" ry="36" fill="#FFFFFF" />
        </g>

        {/* Warm Illuminated Skylight Arch Frame */}
        <path
          d="M275 760 V285 C275 85 1165 85 1165 285 V760"
          fill="none"
          stroke={`url(#${uid}-arch)`}
          strokeWidth="24"
        />

        {/* LEFT 3D PIXAR POTION SHELVES & GLOWING FLASKS */}
        <g transform="translate(24, 195)">
          {/* Upper Shelf */}
          <rect x="0" y="135" width="218" height="24" rx="12" fill={`url(#${uid}-wood)`} />
          <rect x="8" y="138" width="202" height="6" rx="3" fill="#FEF3C7" opacity="0.65" />

          {/* Glowing Coral-Magenta Round Flask */}
          <g filter={`url(#${uid}-glow)`}>
            <circle cx="58" cy="95" r="38" fill={`url(#${uid}-coral)`} />
            <rect x="46" y="42" width="24" height="24" rx="5" fill="#FFFBEB" fillOpacity="0.88" />
            <rect x="42" y="36" width="32" height="10" rx="5" fill="#F59E0B" />
            <ellipse cx="43" cy="80" rx="8" ry="15" transform="rotate(-22 43 80)" fill="#FFFFFF" opacity="0.65" />
            <circle cx="64" cy="88" r="5" fill="#FEF08A" opacity="0.85" />
          </g>

          {/* Glowing Honey-Gold Conical Flask */}
          <g transform="translate(106, 12)" filter={`url(#${uid}-glow)`}>
            <path
              d="M26 32 H46 V54 L68 110 C71 117 66 124 58 124 H14 C6 124 1 117 4 110 L26 54 Z"
              fill="#FFFBEB"
              fillOpacity="0.82"
            />
            <path
              d="M11 86 H61 L66 110 C68 116 64 121 57 121 H15 C8 121 4 116 6 110 Z"
              fill={`url(#${uid}-gold)`}
            />
            <rect x="22" y="24" width="28" height="10" rx="5" fill="#FB7185" />
            <circle cx="28" cy="104" r="4.5" fill="#FFFFFF" opacity="0.8" />
            <circle cx="44" cy="96" r="3.5" fill="#FFFFFF" opacity="0.8" />
          </g>

          {/* Lower Shelf */}
          <rect x="-8" y="318" width="232" height="24" rx="12" fill={`url(#${uid}-wood)`} />
          <rect x="-2" y="321" width="220" height="6" rx="3" fill="#FEF3C7" opacity="0.65" />

          {/* Glowing Rainbow Test Tube Rack */}
          <g transform="translate(18, 206)" filter={`url(#${uid}-glow)`}>
            <rect x="0" y="76" width="122" height="15" rx="7" fill="#B45309" />
            <rect x="14" y="14" width="24" height="94" rx="12" fill="#FFFBEB" fillOpacity="0.85" />
            <rect x="18" y="46" width="16" height="58" rx="8" fill={`url(#${uid}-gold)`} />
            <rect x="50" y="8" width="24" height="100" rx="12" fill="#FFFBEB" fillOpacity="0.85" />
            <rect x="54" y="40" width="16" height="64" rx="8" fill={`url(#${uid}-green)`} />
            <rect x="86" y="18" width="24" height="90" rx="12" fill="#FFFBEB" fillOpacity="0.85" />
            <rect x="90" y="48" width="16" height="56" rx="8" fill={`url(#${uid}-purple)`} />
          </g>
        </g>

        {/* RIGHT 3D PIXAR LAB SHELVES, GOLDEN MICROSCOPE & GLOWING FLASKS */}
        <g transform="translate(1192, 185)">
          {/* Upper Shelf */}
          <rect x="0" y="142" width="224" height="24" rx="12" fill={`url(#${uid}-wood)`} />
          <rect x="8" y="145" width="208" height="6" rx="3" fill="#FEF3C7" opacity="0.65" />

          {/* Golden Pixar 3D Microscope */}
          <g transform="translate(44, 12)">
            <ellipse cx="64" cy="124" rx="54" ry="12" fill="#D97706" />
            <path
              d="M90 114 C118 96 118 42 82 28"
              fill="none"
              stroke={`url(#${uid}-brass)`}
              strokeWidth="18"
              strokeLinecap="round"
            />
            <rect x="34" y="78" width="54" height="10" rx="5" fill="#1E293B" />
            <rect x="46" y="70" width="30" height="8" rx="4" fill="#FDE047" filter={`url(#${uid}-glow)`} />
            <g transform="rotate(-24 58 38)">
              <rect x="44" y="8" width="24" height="58" rx="8" fill="#FFFBEB" />
              <rect x="42" y="2" width="28" height="14" rx="5" fill={`url(#${uid}-brass)`} />
              <rect x="48" y="64" width="16" height="12" rx="4" fill="#0EA5E9" />
            </g>
          </g>

          {/* Lower Shelf */}
          <rect x="4" y="335" width="218" height="24" rx="12" fill={`url(#${uid}-wood)`} />
          <rect x="10" y="338" width="206" height="6" rx="3" fill="#FEF3C7" opacity="0.6" />
          <g transform="translate(26, 226)" filter={`url(#${uid}-glow)`}>
            <circle cx="48" cy="66" r="40" fill={`url(#${uid}-cyan)`} />
            <rect x="36" y="14" width="24" height="22" rx="6" fill="#FFFBEB" fillOpacity="0.88" />
            <rect x="32" y="8" width="32" height="10" rx="5" fill="#FB923C" />
            <ellipse cx="34" cy="52" rx="8" ry="15" transform="rotate(-22 34 52)" fill="#FFFFFF" opacity="0.7" />
          </g>
          <g transform="translate(124, 242)" filter={`url(#${uid}-glow)`}>
            <circle cx="34" cy="54" r="32" fill={`url(#${uid}-purple)`} />
            <rect x="25" y="14" width="18" height="18" rx="5" fill="#FFFBEB" fillOpacity="0.88" />
            <ellipse cx="23" cy="42" rx="6" ry="12" transform="rotate(-22 23 42)" fill="#FFFFFF" opacity="0.65" />
          </g>
        </g>

        {/* Bottom Warm Sunlit 3D Laboratory Countertop */}
        <path
          d="M0 735 Q720 695 1440 735 L1440 820 L0 820 Z"
          fill={`url(#${uid}-bench)`}
          opacity="0.94"
        />
        <path
          d="M0 735 Q720 695 1440 735"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="6"
          opacity="0.88"
        />
      </svg>

      {/* Floating Glossy Iridescent Science Bubbles */}
      {FLOATING_BUBBLES.map((b, idx) => (
        <div
          key={idx}
          className={`animate-bubble-slow pointer-events-none absolute rounded-full bg-gradient-to-br ${b.tint} border-2 border-white/80 shadow-[inset_-6px_-8px_14px_rgba(217,119,6,0.22),inset_6px_6px_12px_rgba(255,255,255,0.88),0_8px_18px_rgba(180,83,9,0.18)]`}
          style={{
            left: b.left,
            top: b.top,
            width: b.size,
            height: b.size,
            animationDelay: b.delay,
          }}
        >
          <span
            className="absolute rounded-full bg-white/95"
            style={{
              left: '18%',
              top: '16%',
              width: b.size * 0.28,
              height: b.size * 0.16,
              transform: 'rotate(-28deg)',
            }}
          />
          <span
            className="absolute rounded-full bg-white/80"
            style={{
              right: '20%',
              bottom: '22%',
              width: b.size * 0.12,
              height: b.size * 0.12,
            }}
          />
        </div>
      ))}

      {/* Twinkling Warm Golden Discovery Stars & Sparkles */}
      {SPARKLES.map((s, idx) => (
        <svg
          key={idx}
          width={s.size}
          height={s.size}
          viewBox="0 0 24 24"
          className="animate-sparkle-twinkle pointer-events-none absolute drop-shadow-[0_0_8px_rgba(254,240,138,0.95)]"
          style={{
            left: s.left,
            top: s.top,
            animationDelay: s.delay,
          }}
        >
          <path
            d="M12 1L14.8 9.2L23 12L14.8 14.8L12 23L9.2 14.8L1 12L9.2 9.2Z"
            fill={s.color}
          />
        </svg>
      ))}

      {/* Gentle Contrast Scrim in Game Mode to Keep Interactive Elements Crisp */}
      {variant === 'game' && (
        <div className="absolute inset-0 bg-gradient-to-b from-amber-950/10 via-transparent to-orange-950/14 pointer-events-none" />
      )}
    </div>
  );
};
