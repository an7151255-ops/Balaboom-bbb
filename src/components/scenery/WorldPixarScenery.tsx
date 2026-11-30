import React from 'react';
import { WorldId } from '../../types';
import { LabPixarScenery } from './LabPixarScenery';

interface WorldPixarSceneryProps {
  worldId: WorldId;
  variant?: 'section' | 'game';
  calmMode?: boolean;
}

const SparkleStar: React.FC<{
  className?: string;
  size?: number;
  color?: string;
  calm?: boolean;
}> = ({ className = '', size = 24, color = '#FEF08A', calm = false }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    className={`pointer-events-none ${calm ? 'opacity-80' : 'animate-sparkle-twinkle'} ${className}`}
    aria-hidden="true"
  >
    <path
      d="M16 1 L19.6 12.4 L31 16 L19.6 19.6 L16 31 L12.4 19.6 L1 16 L12.4 12.4 Z"
      fill={color}
      stroke="#FFFFFF"
      strokeWidth="1.2"
    />
  </svg>
);

const FluffyCloud: React.FC<{ className?: string; width?: number; opacity?: number }> = ({
  className = '',
  width = 180,
  opacity = 0.9,
}) => (
  <svg
    width={width}
    viewBox="0 0 200 95"
    className={`pointer-events-none drop-shadow-[0_10px_18px_rgba(14,116,144,0.16)] ${className}`}
    style={{ opacity }}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="pixarCloudGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="72%" stopColor="#F0F9FF" />
        <stop offset="100%" stopColor="#BAE6FD" />
      </linearGradient>
    </defs>
    <circle cx="52" cy="56" r="28" fill="url(#pixarCloudGrad)" />
    <circle cx="95" cy="40" r="36" fill="url(#pixarCloudGrad)" />
    <circle cx="142" cy="54" r="29" fill="url(#pixarCloudGrad)" />
    <rect x="44" y="54" width="108" height="30" rx="15" fill="url(#pixarCloudGrad)" />
  </svg>
);

export const WorldPixarScenery: React.FC<WorldPixarSceneryProps> = ({
  worldId,
  variant = 'section',
  calmMode = false,
}) => {
  if (worldId === 'lab') {
    return <LabPixarScenery variant={variant} />;
  }

  const isGame = variant === 'game';

  // 2. COLORS WORLD — Sunny Rainbow Art Studio
  if (worldId === 'colors') {
    return (
      <div
        className="fixed inset-x-0 top-[72px] bottom-0 pointer-events-none overflow-hidden z-0 select-none"
        aria-hidden="true"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(175deg, #38BDF8 0%, #7DD3FC 28%, #FEF08A 58%, #FDBA74 82%, #FB7185 100%)',
          }}
        />
        <div
          className="absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[360px] rounded-full opacity-65 blur-2xl"
          style={{
            background: 'radial-gradient(circle, #FEF9C3 0%, rgba(254,240,138,0.2) 55%, transparent 78%)',
          }}
        />
        {/* Giant 3D Pixar Rainbow Arch */}
        <svg
          viewBox="0 0 900 320"
          className="absolute top-2 left-1/2 -translate-x-1/2 w-[920px] max-w-none opacity-85"
          preserveAspectRatio="xMidYMin slice"
        >
          <path d="M80 310 A370 280 0 0 1 820 310" fill="none" stroke="#EF4444" strokeWidth="26" strokeLinecap="round" opacity="0.88" />
          <path d="M106 310 A344 256 0 0 1 794 310" fill="none" stroke="#F97316" strokeWidth="26" strokeLinecap="round" opacity="0.9" />
          <path d="M132 310 A318 232 0 0 1 768 310" fill="none" stroke="#FACC15" strokeWidth="26" strokeLinecap="round" opacity="0.92" />
          <path d="M158 310 A292 208 0 0 1 742 310" fill="none" stroke="#22C55E" strokeWidth="26" strokeLinecap="round" opacity="0.88" />
          <path d="M184 310 A266 184 0 0 1 716 310" fill="none" stroke="#38BDF8" strokeWidth="26" strokeLinecap="round" opacity="0.9" />
          <path d="M210 310 A240 160 0 0 1 690 310" fill="none" stroke="#A855F7" strokeWidth="24" strokeLinecap="round" opacity="0.86" />
        </svg>

        <FluffyCloud className="absolute top-6 left-[3%] animate-gentle-float" width={190} opacity={0.94} />
        <FluffyCloud className="absolute top-12 right-[4%] animate-gentle-float" width={175} opacity={0.9} />

        {/* Paint Splashes & Floating Color Orbs */}
        <div
          className={`hidden sm:block absolute bottom-20 left-[3%] ${isGame ? 'opacity-70' : 'opacity-95'} animate-gentle-float`}
        >
          <svg width="160" height="170" viewBox="0 0 160 170">
            <defs>
              <radialGradient id="colPalette" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#FEF08A" />
                <stop offset="100%" stopColor="#F59E0B" />
              </radialGradient>
            </defs>
            <path
              d="M22 92 C18 46 66 26 112 38 C148 48 156 84 138 118 C124 144 96 150 74 140 C60 134 62 114 48 114 C30 114 24 106 22 92 Z"
              fill="url(#colPalette)"
              stroke="#FFFFFF"
              strokeWidth="4"
            />
            <circle cx="58" cy="64" r="14" fill="#EF4444" stroke="#FFFFFF" strokeWidth="2.5" />
            <circle cx="98" cy="56" r="14" fill="#22C55E" stroke="#FFFFFF" strokeWidth="2.5" />
            <circle cx="122" cy="86" r="14" fill="#3B82F6" stroke="#FFFFFF" strokeWidth="2.5" />
            <circle cx="104" cy="118" r="13" fill="#A855F7" stroke="#FFFFFF" strokeWidth="2.5" />
            <circle cx="46" cy="96" r="9" fill="#FFFBEB" stroke="#D97706" strokeWidth="2.5" />
          </svg>
        </div>

        <div
          className={`hidden sm:block absolute bottom-22 right-[3%] ${isGame ? 'opacity-70' : 'opacity-95'} animate-bubble-slow`}
        >
          <svg width="150" height="170" viewBox="0 0 150 170">
            <defs>
              <linearGradient id="brushWood" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FBBF24" />
                <stop offset="100%" stopColor="#B45309" />
              </linearGradient>
            </defs>
            <circle cx="48" cy="126" r="24" fill="#EC4899" stroke="#FFFFFF" strokeWidth="4" />
            <circle cx="106" cy="134" r="18" fill="#0EA5E9" stroke="#FFFFFF" strokeWidth="4" />
            <g transform="rotate(24 84 78)">
              <rect x="74" y="54" width="20" height="96" rx="10" fill="url(#brushWood)" stroke="#FFFFFF" strokeWidth="3" />
              <rect x="72" y="42" width="24" height="16" rx="4" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="2" />
              <path d="M72 42 C72 18 84 4 86 4 C94 14 96 28 96 42 Z" fill="#F43F5E" stroke="#FFFFFF" strokeWidth="3" />
            </g>
          </svg>
        </div>

        {/* Sunny Meadow Horizon */}
        <div
          className="absolute bottom-0 inset-x-0 h-24 rounded-t-[60%]"
          style={{
            background: 'linear-gradient(180deg, #4ADE80 0%, #16A34A 65%, #15803D 100%)',
            boxShadow: 'inset 0 6px 0 rgba(255,255,255,0.45)',
          }}
        />
        <SparkleStar className="absolute top-[22%] left-[22%]" size={26} />
        <SparkleStar className="absolute top-[18%] right-[22%]" size={24} color="#FDE68A" />
      </div>
    );
  }

  // 3. INCLUSIVE WORLD — Serene Dreamy Sensory Wonderland (Zero flashing)
  if (worldId === 'inclusive') {
    return (
      <div
        className="fixed inset-x-0 top-[72px] bottom-0 pointer-events-none overflow-hidden z-0 select-none"
        aria-hidden="true"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, #0F766E 0%, #14B8A6 34%, #5EEAD4 68%, #A7F3D0 100%)',
          }}
        />
        {/* Soft serene halo */}
        <div
          className="absolute -top-20 left-1/2 -translate-x-1/2 w-[700px] h-[320px] rounded-full opacity-55 blur-2xl"
          style={{
            background: 'radial-gradient(circle, #FEF3C7 0%, rgba(204,251,241,0.35) 55%, transparent 78%)',
          }}
        />
        {/* Gentle Crescent Moon & Peaceful Glowing Stars */}
        <svg viewBox="0 0 160 160" className="hidden sm:block absolute top-8 left-[6%] w-28 h-28 opacity-90">
          <path
            d="M95 22 C60 22 36 48 36 82 C36 116 62 140 96 140 C114 140 129 132 138 119 C112 124 84 108 79 81 C74 56 89 33 114 24 C108 22 102 22 95 22 Z"
            fill="#FDE68A"
            stroke="#FFFFFF"
            strokeWidth="4"
          />
        </svg>

        <FluffyCloud className="absolute top-10 right-[8%]" width={190} opacity={0.85} />
        <FluffyCloud className="absolute top-28 left-[16%]" width={145} opacity={0.7} />

        {/* Calm Translucent Sensory Bubble Pillars (Static / Gentle) */}
        <div className="hidden sm:block absolute bottom-20 left-[5%] opacity-80">
          <svg width="110" height="180" viewBox="0 0 110 180">
            <rect x="26" y="16" width="58" height="148" rx="29" fill="#CCFBF1" fillOpacity="0.45" stroke="#FFFFFF" strokeWidth="4" />
            <circle cx="52" cy="116" r="14" fill="#A78BFA" fillOpacity="0.7" />
            <circle cx="62" cy="78" r="10" fill="#FDE68A" fillOpacity="0.85" />
            <circle cx="48" cy="48" r="7" fill="#FFFFFF" fillOpacity="0.9" />
          </svg>
        </div>

        <div className="hidden sm:block absolute bottom-20 right-[5%] opacity-80">
          <svg width="110" height="180" viewBox="0 0 110 180">
            <rect x="26" y="26" width="58" height="138" rx="29" fill="#E0E7FF" fillOpacity="0.45" stroke="#FFFFFF" strokeWidth="4" />
            <circle cx="56" cy="112" r="13" fill="#38BDF8" fillOpacity="0.75" />
            <circle cx="46" cy="74" r="9" fill="#F9A8D4" fillOpacity="0.8" />
            <circle cx="60" cy="48" r="6" fill="#FFFFFF" fillOpacity="0.9" />
          </svg>
        </div>

        {/* Soft Rolling Meadow */}
        <div
          className="absolute bottom-0 inset-x-0 h-24 rounded-t-[55%]"
          style={{
            background: 'linear-gradient(180deg, #34D399 0%, #059669 75%, #047857 100%)',
            boxShadow: 'inset 0 6px 0 rgba(255,255,255,0.4)',
          }}
        />

        <SparkleStar className="absolute top-[18%] right-[24%]" size={24} calm />
        <SparkleStar className="absolute top-[30%] left-[25%]" size={20} color="#FDE68A" calm />
      </div>
    );
  }

  // 4. ROBOTICS & STEAM WORLD — Bright Futuristic STEAM Workshop
  if (worldId === 'robotics') {
    return (
      <div
        className="fixed inset-x-0 top-[72px] bottom-0 pointer-events-none overflow-hidden z-0 select-none"
        aria-hidden="true"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(175deg, #1E3A8A 0%, #1D4ED8 28%, #0284C7 62%, #38BDF8 100%)',
          }}
        />
        {/* Glowing Blueprint Grid */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'linear-gradient(to right, #BAE6FD 1px, transparent 1px), linear-gradient(to bottom, #BAE6FD 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        {/* Radial Sky Dome Glow */}
        <div
          className="absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[360px] rounded-full opacity-55 blur-2xl"
          style={{
            background: 'radial-gradient(circle, #67E8F9 0%, rgba(56,189,248,0.2) 55%, transparent 78%)',
          }}
        />

        {/* Giant 3D Gears Left & Right */}
        <div className={`hidden sm:block absolute top-14 left-[4%] ${isGame ? 'opacity-65' : 'opacity-90'} animate-gentle-float`}>
          <svg width="136" height="136" viewBox="0 0 120 120">
            <g transform="translate(60 60)">
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <rect key={deg} x="-9" y="-54" width="18" height="18" rx="4" fill="#F97316" stroke="#FFFFFF" strokeWidth="2.5" transform={`rotate(${deg})`} />
              ))}
              <circle cx="0" cy="0" r="40" fill="#FB923C" stroke="#FFFFFF" strokeWidth="4" />
              <circle cx="0" cy="0" r="16" fill="#0F172A" stroke="#FFEDD5" strokeWidth="4" />
            </g>
          </svg>
        </div>

        <div className={`hidden sm:block absolute bottom-24 right-[4%] ${isGame ? 'opacity-65' : 'opacity-90'} animate-bubble-slow`}>
          <svg width="144" height="144" viewBox="0 0 120 120">
            <g transform="translate(60 60)">
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <rect key={deg} x="-9" y="-54" width="18" height="18" rx="4" fill="#22D3EE" stroke="#FFFFFF" strokeWidth="2.5" transform={`rotate(${deg})`} />
              ))}
              <circle cx="0" cy="0" r="40" fill="#06B6D4" stroke="#FFFFFF" strokeWidth="4" />
              <circle cx="0" cy="0" r="16" fill="#1E3A8A" stroke="#CFFAFE" strokeWidth="4" />
            </g>
          </svg>
        </div>

        {/* Floating Energy Orbs */}
        <div className="animate-bubble-slow absolute top-[20%] right-[16%] w-14 h-14 rounded-full border-2 border-cyan-200 bg-cyan-300/25 shadow-[inset_0_4px_10px_rgba(255,255,255,0.6)]" />
        <div className="animate-bubble-slow absolute bottom-[28%] left-[9%] w-12 h-12 rounded-full border-2 border-amber-200 bg-amber-300/25 shadow-[inset_0_4px_10px_rgba(255,255,255,0.6)]" />

        {/* Metallic Future Lab Platform Floor */}
        <div
          className="absolute bottom-0 inset-x-0 h-22 border-t-4 border-cyan-300/80"
          style={{
            background: 'linear-gradient(180deg, #1E293B 0%, #0F172A 100%)',
          }}
        />
        <SparkleStar className="absolute top-[16%] left-[22%]" size={24} color="#67E8F9" />
        <SparkleStar className="absolute top-[24%] right-[25%]" size={22} color="#FDE047" />
      </div>
    );
  }

  // 5. NATURE WORLD — Sunlit Fairytale Forest & Meadow
  if (worldId === 'nature') {
    return (
      <div
        className="fixed inset-x-0 top-[72px] bottom-0 pointer-events-none overflow-hidden z-0 select-none"
        aria-hidden="true"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, #38BDF8 0%, #7DD3FC 34%, #D9F99D 72%, #86EFAC 100%)',
          }}
        />
        {/* Golden Sun & Rays */}
        <div className="absolute -top-10 right-[10%] w-40 h-40 rounded-full bg-gradient-to-b from-yellow-200 to-amber-400 border-4 border-white shadow-[0_0_60px_rgba(250,204,21,0.85)] opacity-90" />

        <FluffyCloud className="absolute top-6 left-[5%] animate-gentle-float" width={190} />
        <FluffyCloud className="absolute top-14 left-[36%]" width={140} opacity={0.8} />

        {/* Layered Green Rolling Hills */}
        <div
          className="absolute bottom-0 -left-[10%] w-[68%] h-44 rounded-t-[100%]"
          style={{ background: 'linear-gradient(180deg, #4ADE80 0%, #16A34A 100%)' }}
        />
        <div
          className="absolute bottom-0 -right-[10%] w-[68%] h-40 rounded-t-[100%]"
          style={{ background: 'linear-gradient(180deg, #22C55E 0%, #15803D 100%)' }}
        />

        {/* 3D Stylized Fairytale Trees */}
        <div className={`hidden sm:block absolute bottom-12 left-[2%] ${isGame ? 'opacity-70' : 'opacity-95'}`}>
          <svg width="160" height="220" viewBox="0 0 160 220">
            <rect x="64" y="128" width="32" height="86" rx="10" fill="#92400E" stroke="#451A03" strokeWidth="3" />
            <circle cx="80" cy="100" r="50" fill="#16A34A" stroke="#FFFFFF" strokeWidth="4" />
            <circle cx="46" cy="116" r="34" fill="#22C55E" />
            <circle cx="114" cy="114" r="34" fill="#15803D" />
            <circle cx="80" cy="64" r="36" fill="#4ADE80" />
            <circle cx="62" cy="84" r="7" fill="#EF4444" />
            <circle cx="96" cy="96" r="7" fill="#EF4444" />
          </svg>
        </div>

        <div className={`hidden sm:block absolute bottom-10 right-[2%] ${isGame ? 'opacity-70' : 'opacity-95'}`}>
          <svg width="160" height="220" viewBox="0 0 160 220">
            <rect x="64" y="132" width="30" height="82" rx="10" fill="#92400E" stroke="#451A03" strokeWidth="3" />
            <circle cx="80" cy="104" r="46" fill="#22C55E" stroke="#FFFFFF" strokeWidth="4" />
            <circle cx="50" cy="118" r="30" fill="#4ADE80" />
            <circle cx="110" cy="118" r="30" fill="#16A34A" />
            <circle cx="80" cy="70" r="34" fill="#86EFAC" />
          </svg>
        </div>

        <SparkleStar className="absolute top-[22%] left-[24%]" size={24} />
        <SparkleStar className="absolute top-[26%] right-[28%]" size={22} />
      </div>
    );
  }

  // 6. SMART WORLD — Wise Golden Owl & Geometric Wonderland
  return (
    <div
      className="fixed inset-x-0 top-[72px] bottom-0 pointer-events-none overflow-hidden z-0 select-none"
      aria-hidden="true"
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(175deg, #4C1D95 0%, #6D28D9 34%, #A855F7 68%, #F472B6 100%)',
        }}
      />
      <div
        className="absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[360px] rounded-full opacity-55 blur-2xl"
        style={{
          background: 'radial-gradient(circle, #FDE68A 0%, rgba(216,180,254,0.25) 55%, transparent 78%)',
        }}
      />

      {/* Floating 3D Geometric Toy Blocks Left & Right */}
      <div className={`hidden sm:block absolute top-16 left-[4%] ${isGame ? 'opacity-65' : 'opacity-95'} animate-gentle-float`}>
        <svg width="130" height="140" viewBox="0 0 130 140">
          <rect x="20" y="54" width="56" height="56" rx="14" fill="#FACC15" stroke="#FFFFFF" strokeWidth="4" />
          <polygon points="88,16 122,74 54,74" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="4" strokeLinejoin="round" />
          <circle cx="42" cy="40" r="20" fill="#F43F5E" stroke="#FFFFFF" strokeWidth="4" />
        </svg>
      </div>

      <div className={`hidden sm:block absolute bottom-24 right-[4%] ${isGame ? 'opacity-65' : 'opacity-95'} animate-bubble-slow`}>
        <svg width="136" height="136" viewBox="0 0 136 136">
          <polygon
            points="68,12 83,46 120,50 92,76 99,114 68,95 37,114 44,76 16,50 53,46"
            fill="#FBBF24"
            stroke="#FFFFFF"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="108" r="18" fill="#4ADE80" stroke="#FFFFFF" strokeWidth="3.5" />
        </svg>
      </div>

      <FluffyCloud className="absolute top-10 right-[12%]" width={160} opacity={0.42} />

      <div
        className="absolute bottom-0 inset-x-0 h-24 rounded-t-[60%]"
        style={{
          background: 'linear-gradient(180deg, #9333EA 0%, #581C87 80%, #3B0764 100%)',
          boxShadow: 'inset 0 6px 0 rgba(253,230,138,0.4)',
        }}
      />
      <SparkleStar className="absolute top-[18%] left-[22%]" size={28} color="#FDE047" />
      <SparkleStar className="absolute top-[22%] right-[24%]" size={26} color="#FEF08A" />
    </div>
  );
};
