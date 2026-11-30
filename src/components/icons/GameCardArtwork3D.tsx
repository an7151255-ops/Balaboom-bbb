import React, { useId } from 'react';
import { ActivityDefinition } from '../../types';

interface GameCardArtwork3DProps {
  activity: ActivityDefinition;
}

export const GameCardArtwork3D: React.FC<GameCardArtwork3DProps> = ({ activity }) => {
  const uid = useId().replace(/:/g, '');
  const { worldId, order, ageGroup } = activity;

  const sceneFrame = (bgGradTop: string, bgGradBot: string, floorTop: string, floorBot: string, children: React.ReactNode) => (
    <svg viewBox="0 0 280 176" className="w-full h-full block select-none" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={bgGradTop} />
          <stop offset="100%" stopColor={bgGradBot} />
        </linearGradient>
        <linearGradient id={`${uid}-floor`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={floorTop} />
          <stop offset="100%" stopColor={floorBot} />
        </linearGradient>
        <radialGradient id={`${uid}-glow`} cx="50%" cy="40%" r="55%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
        <filter id={`${uid}-shd`} x="-15%" y="-15%" width="130%" height="140%">
          <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#0F172A" floodOpacity="0.24" />
        </filter>
      </defs>
      <rect width="280" height="176" fill={`url(#${uid}-sky)`} />
      <ellipse cx="140" cy="78" rx="120" ry="70" fill={`url(#${uid}-glow)`} />
      <path d="M0 132 Q140 120 280 132 L280 176 L0 176 Z" fill={`url(#${uid}-floor)`} />
      {/* Top glossy glass highlight bar */}
      <path d="M12 10 H268" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="4" strokeLinecap="round" />
      {children}
    </svg>
  );

  // =========================================================
  // 1. LAB — КІШКЕНТАЙ ЗЕРТТЕУШІЛЕР
  // =========================================================
  if (worldId === 'lab') {
    if (order === 1) {
      if (ageGroup === '2') {
        // Sun + melting ice cube + splash puddle
        return sceneFrame('#38BDF8', '#BAE6FD', '#0284C7', '#0369A1', (
          <g filter={`url(#${uid}-shd)`}>
            {/* Glowing Sun */}
            <circle cx="68" cy="54" r="28" fill="#FDE047" stroke="#FFFFFF" strokeWidth="4" />
            <circle cx="60" cy="46" r="10" fill="#FEF9C3" opacity="0.8" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
              <line
                key={a}
                x1="68"
                y1="54"
                x2={68 + Math.cos((a * Math.PI) / 180) * 42}
                y2={54 + Math.sin((a * Math.PI) / 180) * 42}
                stroke="#FDE047"
                strokeWidth="5"
                strokeLinecap="round"
                opacity="0.7"
              />
            ))}
            {/* Sun rays toward ice */}
            <path d="M104 58 L146 76" stroke="#FEF08A" strokeWidth="6" strokeDasharray="6 6" strokeLinecap="round" />
            {/* Water puddle */}
            <ellipse cx="192" cy="134" rx="54" ry="14" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="3" />
            {/* 3D Glossy Ice Cube */}
            <rect x="158" y="64" width="66" height="64" rx="16" fill="#E0F2FE" stroke="#FFFFFF" strokeWidth="4" />
            <path d="M168 74 H212 V94 C196 100 180 90 168 96 Z" fill="#7DD3FC" opacity="0.7" />
            <path d="M170 76 L188 76" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
            {/* Droplets */}
            <path d="M138 110 C138 102 146 96 146 96 C146 96 154 102 154 110 A8 8 0 1 1 138 110 Z" fill="#0EA5E9" stroke="#FFFFFF" strokeWidth="2.5" />
          </g>
        ));
      }
      if (ageGroup === '3') {
        // Wooden boat floating on sparkling waves
        return sceneFrame('#38BDF8', '#E0F2FE', '#0EA5E9', '#0369A1', (
          <g filter={`url(#${uid}-shd)`}>
            <circle cx="232" cy="40" r="22" fill="#FDE047" stroke="#FFFFFF" strokeWidth="3.5" />
            {/* Sail & wooden boat */}
            <path d="M134 32 L134 94 L182 88 Z" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="3" strokeLinejoin="round" />
            <path d="M128 42 L128 94 L92 88 Z" fill="#F97316" stroke="#FFFFFF" strokeWidth="3" strokeLinejoin="round" />
            <rect x="128" y="28" width="6" height="72" rx="3" fill="#78350F" />
            <path d="M72 94 H204 L186 126 H90 Z" fill="#D97706" stroke="#FFFFFF" strokeWidth="4" strokeLinejoin="round" />
            <circle cx="116" cy="110" r="5" fill="#FEF3C7" />
            <circle cx="140" cy="110" r="5" fill="#FEF3C7" />
            <circle cx="164" cy="110" r="5" fill="#FEF3C7" />
            {/* Waves */}
            <path d="M0 124 Q35 112 70 124 T140 124 T210 124 T280 124 L280 176 L0 176 Z" fill="#0284C7" opacity="0.88" />
            <path d="M0 140 Q35 130 70 140 T140 140 T210 140 T280 140" fill="none" stroke="#BAE6FD" strokeWidth="4" strokeLinecap="round" />
            <circle cx="54" cy="150" r="6" fill="#E0F2FE" />
            <circle cx="216" cy="152" r="5" fill="#E0F2FE" />
          </g>
        ));
      }
      // Age 4: U-Magnet pulling Golden Key
      return sceneFrame('#1E3A8A', '#0284C7', '#0F172A', '#1E293B', (
        <g filter={`url(#${uid}-shd)`}>
          {/* Red & Silver Horseshoe Magnet */}
          <g transform="translate(88 86) rotate(-18)">
            <path d="M-28 -32 V8 A28 28 0 0 0 28 8 V-32" fill="none" stroke="#EF4444" strokeWidth="20" strokeLinecap="butt" />
            <path d="M-28 -32 V8 A28 28 0 0 0 28 8 V-32" fill="none" stroke="#FCA5A5" strokeWidth="5" strokeLinecap="butt" opacity="0.55" />
            <rect x="-38" y="-42" width="20" height="16" rx="3" fill="#E2E8F0" stroke="#FFFFFF" strokeWidth="2.5" />
            <rect x="18" y="-42" width="20" height="16" rx="3" fill="#E2E8F0" stroke="#FFFFFF" strokeWidth="2.5" />
          </g>
          {/* Glowing Cyan Magnetic Waves */}
          <path d="M138 56 Q152 78 138 100" fill="none" stroke="#67E8F9" strokeWidth="5" strokeLinecap="round" />
          <path d="M154 48 Q170 78 154 108" fill="none" stroke="#22D3EE" strokeWidth="5" strokeLinecap="round" />
          {/* Golden Key */}
          <g transform="translate(206 78) rotate(-14)">
            <circle cx="14" cy="0" r="20" fill="#FACC15" stroke="#FFFFFF" strokeWidth="4" />
            <circle cx="14" cy="0" r="7" fill="#0284C7" />
            <rect x="-42" y="-6" width="40" height="12" rx="6" fill="#FDE047" stroke="#FFFFFF" strokeWidth="3" />
            <rect x="-38" y="4" width="8" height="12" rx="3" fill="#FACC15" stroke="#FFFFFF" strokeWidth="2" />
            <rect x="-24" y="4" width="8" height="9" rx="3" fill="#FACC15" stroke="#FFFFFF" strokeWidth="2" />
          </g>
          <polygon points="154,24 157,31 164,34 157,37 154,44 151,37 144,34 151,31" fill="#FEF08A" />
        </g>
      ));
    }

    if (order === 2) {
      if (ageGroup === '4') {
        // Lab order 2 (4 жас): Жұмбақ зертхана — microscope, magnet, magnifier & thermometer
        return sceneFrame('#0284C7', '#38BDF8', '#D97706', '#92400E', (
          <g filter={`url(#${uid}-shd)`}>
            {/* Magnet */}
            <g transform="translate(56 84) rotate(-14)">
              <path d="M-18 -20 V6 A18 18 0 0 0 18 6 V-20" fill="none" stroke="#EF4444" strokeWidth="14" />
              <rect x="-25" y="-27" width="14" height="10" rx="3" fill="#E2E8F0" stroke="#FFFFFF" strokeWidth="2" />
              <rect x="11" y="-27" width="14" height="10" rx="3" fill="#E2E8F0" stroke="#FFFFFF" strokeWidth="2" />
            </g>
            {/* Magnifying Glass */}
            <g transform="translate(132 76)">
              <line x1="12" y1="12" x2="32" y2="32" stroke="#F59E0B" strokeWidth="10" strokeLinecap="round" />
              <circle cx="0" cy="0" r="24" fill="#E0F2FE" stroke="#FFFFFF" strokeWidth="5" />
              <path d="M-12 -10 Q0 -18 12 -10" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
            </g>
            {/* Lab Microscope */}
            <g transform="translate(216 74)">
              <rect x="-26" y="34" width="52" height="12" rx="6" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="2.5" />
              <path d="M12 34 C28 24 28 -10 8 -20" fill="none" stroke="#FBBF24" strokeWidth="9" strokeLinecap="round" />
              <rect x="-18" y="16" width="32" height="6" rx="3" fill="#0F172A" />
              <g transform="rotate(-22 -2 -8)">
                <rect x="-9" y="-26" width="18" height="36" rx="5" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.5" />
                <rect x="-11" y="-32" width="22" height="9" rx="4" fill="#F59E0B" />
              </g>
            </g>
            <circle cx="132" cy="28" r="14" fill="#FACC15" stroke="#FFFFFF" strokeWidth="3" />
            <text x="132" y="34" textAnchor="middle" fill="#78350F" fontWeight="900" fontSize="18">?</text>
          </g>
        ));
      }

      // Lab order 2 (2 & 3 жас): Spot change — colorful flasks/objects swapping with magic swirl
      return sceneFrame('#0EA5E9', '#67E8F9', '#0369A1', '#075985', (
        <g filter={`url(#${uid}-shd)`}>
          {/* Left purple flask */}
          <path d="M62 42 H80 V64 L100 118 C102 124 98 130 90 130 H52 C44 130 40 124 42 118 L62 64 Z" fill="#E0F2FE" stroke="#FFFFFF" strokeWidth="4" />
          <path d="M48 98 H94 L98 118 C99 123 96 126 90 126 H52 C46 126 43 123 44 118 Z" fill="#C026D3" />
          <rect x="58" y="34" width="26" height="10" rx="5" fill="#7DD3FC" stroke="#FFFFFF" strokeWidth="2.5" />
          {/* Swap Arrows */}
          <path d="M114 66 Q140 42 166 66" fill="none" stroke="#FDE047" strokeWidth="6" strokeLinecap="round" />
          <polygon points="168,70 156,66 164,56" fill="#FDE047" />
          <path d="M166 108 Q140 130 114 108" fill="none" stroke="#FDE047" strokeWidth="6" strokeLinecap="round" />
          <polygon points="112,104 124,108 116,118" fill="#FDE047" />
          {/* Right golden star/rocket orb */}
          <circle cx="212" cy="88" r="40" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="4" />
          <polygon points="212,56 221,76 243,78 226,93 231,115 212,104 193,115 198,93 181,78 203,76" fill="#FACC15" stroke="#FFFFFF" strokeWidth="3" strokeLinejoin="round" />
          <circle cx="80" cy="108" r="4" fill="#F5D0FE" />
        </g>
      ));
    }

    if (order === 3) {
      // Lab order 3: Hidden friends peeking out of treasure chests
      return sceneFrame('#38BDF8', '#A5F3FC', '#0284C7', '#0369A1', (
        <g filter={`url(#${uid}-shd)`}>
          {/* Left closed chest */}
          <rect x="24" y="84" width="66" height="50" rx="12" fill="#D97706" stroke="#FFFFFF" strokeWidth="3.5" />
          <rect x="22" y="76" width="70" height="22" rx="10" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="3.5" />
          <circle cx="57" cy="98" r="8" fill="#FDE047" stroke="#78350F" strokeWidth="2.5" />
          {/* Center chest open with peeking animal */}
          <circle cx="142" cy="64" r="24" fill={ageGroup === '4' ? '#9333EA' : ageGroup === '3' ? '#F97316' : '#FACC15'} stroke="#FFFFFF" strokeWidth="3.5" />
          <circle cx="133" cy="60" r="4.5" fill="#0F172A" />
          <circle cx="151" cy="60" r="4.5" fill="#0F172A" />
          <circle cx="134" cy="58.5" r="1.6" fill="#FFFFFF" />
          <circle cx="152" cy="58.5" r="1.6" fill="#FFFFFF" />
          <polygon points="142,66 137,73 147,73" fill="#FB923C" />
          <rect x="104" y="80" width="76" height="56" rx="14" fill="#B45309" stroke="#FFFFFF" strokeWidth="4" />
          <rect x="104" y="80" width="76" height="16" rx="6" fill="#FBBF24" stroke="#FFFFFF" strokeWidth="3" />
          {/* Right closed chest */}
          <rect x="192" y="84" width="66" height="50" rx="12" fill="#0284C7" stroke="#FFFFFF" strokeWidth="3.5" />
          <rect x="190" y="76" width="70" height="22" rx="10" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="3.5" />
          <circle cx="225" cy="98" r="8" fill="#FDE047" stroke="#1E3A8A" strokeWidth="2.5" />
        </g>
      ));
    }

    // Lab order 4: Odd one out
    if (ageGroup === '4') {
      // Green tree + colorful flower + green leaf vs red toy car
      return sceneFrame('#38BDF8', '#BAE6FD', '#16A34A', '#15803D', (
        <g filter={`url(#${uid}-shd)`}>
          {/* Green Tree */}
          <rect x="38" y="88" width="12" height="32" rx="4" fill="#92400E" />
          <circle cx="44" cy="68" r="24" fill="#22C55E" stroke="#FFFFFF" strokeWidth="3.5" />
          {/* Colorful Flower */}
          <rect x="100" y="86" width="6" height="34" rx="3" fill="#16A34A" />
          <circle cx="103" cy="64" r="14" fill="#EC4899" stroke="#FFFFFF" strokeWidth="3" />
          <circle cx="103" cy="64" r="7" fill="#FDE047" />
          {/* Green Leaf */}
          <path d="M132 108 C132 76 154 62 174 64 C172 94 152 110 132 108 Z" fill="#22C55E" stroke="#FFFFFF" strokeWidth="3.5" />
          {/* Red Toy Car (Odd one!) */}
          <g transform="translate(220 92)">
            <path d="M-24 0 L-16 -18 H14 L24 0 Z" fill="#BAE6FD" stroke="#FFFFFF" strokeWidth="3" />
            <rect x="-34" y="-2" width="68" height="22" rx="9" fill="#EF4444" stroke="#FFFFFF" strokeWidth="3.5" />
            <circle cx="-18" cy="20" r="9" fill="#1E293B" stroke="#FFFFFF" strokeWidth="2.5" />
            <circle cx="18" cy="20" r="9" fill="#1E293B" stroke="#FFFFFF" strokeWidth="2.5" />
          </g>
          <circle cx="222" cy="36" r="14" fill="#FACC15" stroke="#FFFFFF" strokeWidth="3" />
          <text x="222" y="42" textAnchor="middle" fill="#78350F" fontWeight="900" fontSize="18">!</text>
        </g>
      ));
    }

    return sceneFrame('#0284C7', '#7DD3FC', '#0F766E', '#115E59', (
      <g filter={`url(#${uid}-shd)`}>
        {/* Red Apple */}
        <circle cx="64" cy="96" r="32" fill="#EF4444" stroke="#FFFFFF" strokeWidth="4" />
        <path d="M64 64 C66 50 76 48 80 54" fill="none" stroke="#22C55E" strokeWidth="6" strokeLinecap="round" />
        <ellipse cx="52" cy="84" rx="7" ry="12" fill="#FCA5A5" opacity="0.55" transform="rotate(-20 52 84)" />
        {/* Yellow Banana */}
        <path d="M108 114 Q142 132 162 68 Q144 98 108 114 Z" fill="#FACC15" stroke="#FFFFFF" strokeWidth="4" strokeLinejoin="round" />
        {/* Odd Blue Gear / Battery */}
        <g transform="translate(212 86)">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <rect key={a} x="-7" y="-38" width="14" height="14" rx="4" fill="#2563EB" stroke="#FFFFFF" strokeWidth="2.5" transform={`rotate(${a})`} />
          ))}
          <circle cx="0" cy="0" r="28" fill="#3B82F6" stroke="#FFFFFF" strokeWidth="4" />
          <circle cx="0" cy="0" r="11" fill="#FDE047" stroke="#FFFFFF" strokeWidth="3" />
        </g>
        <circle cx="212" cy="36" r="14" fill="#F43F5E" stroke="#FFFFFF" strokeWidth="3" />
        <text x="212" y="42" textAnchor="middle" fill="#FFFFFF" fontWeight="900" fontSize="18">!</text>
      </g>
    ));
  }

  // =========================================================
  // 2. COLORS — ТҮСТЕР ӘЛЕМІ
  // =========================================================
  if (worldId === 'colors') {
    if (order === 1) {
      // Magical flasks mixing bright colors
      const resHex = ageGroup === '2' ? '#FB8C00' : ageGroup === '3' ? '#22C55E' : '#A855F7';
      const leftHex = ageGroup === '3' ? '#2563EB' : '#EF4444';
      const rightHex = ageGroup === '4' ? '#2563EB' : '#FACC15';
      return sceneFrame('#F59E0B', '#FDE68A', '#D97706', '#B45309', (
        <g filter={`url(#${uid}-shd)`}>
          {/* Left flask pouring */}
          <g transform="translate(64 62) rotate(22)">
            <rect x="-18" y="-20" width="36" height="58" rx="14" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="4" />
            <rect x="-14" y="4" width="28" height="30" rx="10" fill={leftHex} />
          </g>
          {/* Right flask pouring */}
          <g transform="translate(216 62) rotate(-22)">
            <rect x="-18" y="-20" width="36" height="58" rx="14" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="4" />
            <rect x="-14" y="4" width="28" height="30" rx="10" fill={rightHex} />
          </g>
          {/* Big center mixing flask */}
          <rect x="128" y="34" width="24" height="24" rx="5" fill="#E0F2FE" stroke="#FFFFFF" strokeWidth="3.5" />
          <circle cx="140" cy="96" r="44" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="4" />
          <path d="M100 98 A40 40 0 0 0 180 98 Z" fill={resHex} />
          <circle cx="140" cy="96" r="37" fill={resHex} opacity="0.88" />
          <circle cx="126" cy="84" r="9" fill="#FFFFFF" opacity="0.5" />
          <circle cx="154" cy="98" r="5" fill="#FFFFFF" opacity="0.7" />
          <polygon points="140,12 143,20 151,23 143,26 140,34 137,26 129,23 137,20" fill="#FEF08A" />
        </g>
      ));
    }

    if (order === 2) {
      // Colorful 3D balloons & baskets
      return sceneFrame('#38BDF8', '#FEF08A', '#22C55E', '#15803D', (
        <g filter={`url(#${uid}-shd)`}>
          {/* Floating balloons */}
          <ellipse cx="64" cy="54" rx="24" ry="29" fill="#EF4444" stroke="#FFFFFF" strokeWidth="3.5" />
          <ellipse cx="56" cy="44" rx="7" ry="11" fill="#FCA5A5" opacity="0.7" />
          <line x1="64" y1="84" x2="64" y2="110" stroke="#FFFFFF" strokeWidth="3" />

          <ellipse cx="140" cy="46" rx="24" ry="29" fill="#FACC15" stroke="#FFFFFF" strokeWidth="3.5" />
          <ellipse cx="132" cy="36" rx="7" ry="11" fill="#FEF9C3" opacity="0.8" />
          <line x1="140" y1="76" x2="140" y2="104" stroke="#FFFFFF" strokeWidth="3" />

          <ellipse cx="216" cy="54" rx="24" ry="29" fill="#2563EB" stroke="#FFFFFF" strokeWidth="3.5" />
          <ellipse cx="208" cy="44" rx="7" ry="11" fill="#93C5FD" opacity="0.7" />
          <line x1="216" y1="84" x2="216" y2="110" stroke="#FFFFFF" strokeWidth="3" />

          {/* Colored Baskets */}
          <rect x="34" y="108" width="60" height="38" rx="12" fill="#DC2626" stroke="#FFFFFF" strokeWidth="3.5" />
          <rect x="110" y="108" width="60" height="38" rx="12" fill="#EAB308" stroke="#FFFFFF" strokeWidth="3.5" />
          <rect x="186" y="108" width="60" height="38" rx="12" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="3.5" />
        </g>
      ));
    }

    if (order === 3) {
      if (ageGroup === '4') {
        // 7-band glowing 3D rainbow + smiling sun + clouds
        return sceneFrame('#0EA5E9', '#BAE6FD', '#4ADE80', '#16A34A', (
          <g filter={`url(#${uid}-shd)`}>
            <circle cx="42" cy="36" r="18" fill="#FDE047" stroke="#FFFFFF" strokeWidth="3" />
            <path d="M32 134 A108 98 0 0 1 248 134" fill="none" stroke="#EF4444" strokeWidth="10" strokeLinecap="round" />
            <path d="M42 134 A98 88 0 0 1 238 134" fill="none" stroke="#F97316" strokeWidth="10" strokeLinecap="round" />
            <path d="M52 134 A88 78 0 0 1 228 134" fill="none" stroke="#FACC15" strokeWidth="10" strokeLinecap="round" />
            <path d="M62 134 A78 68 0 0 1 218 134" fill="none" stroke="#22C55E" strokeWidth="10" strokeLinecap="round" />
            <path d="M72 134 A68 58 0 0 1 208 134" fill="none" stroke="#38BDF8" strokeWidth="10" strokeLinecap="round" />
            <path d="M82 134 A58 48 0 0 1 198 134" fill="none" stroke="#2563EB" strokeWidth="10" strokeLinecap="round" />
            <path d="M92 134 A48 38 0 0 1 188 134" fill="none" stroke="#9333EA" strokeWidth="10" strokeLinecap="round" />
            {/* Clouds */}
            <circle cx="44" cy="128" r="18" fill="#FFFFFF" />
            <circle cx="64" cy="124" r="22" fill="#FFFFFF" />
            <circle cx="82" cy="130" r="16" fill="#FFFFFF" />
            <circle cx="198" cy="130" r="16" fill="#FFFFFF" />
            <circle cx="216" cy="124" r="22" fill="#FFFFFF" />
            <circle cx="236" cy="128" r="18" fill="#FFFFFF" />
          </g>
        ));
      }

      // Glowing 3D Rainbow Bridge & Fluffy Clouds (2 & 3 жас)
      return sceneFrame('#0EA5E9', '#BAE6FD', '#4ADE80', '#16A34A', (
        <g filter={`url(#${uid}-shd)`}>
          <path d="M36 132 A104 94 0 0 1 244 132" fill="none" stroke="#EF4444" strokeWidth="13" strokeLinecap="round" />
          <path d="M49 132 A91 81 0 0 1 231 132" fill="none" stroke="#F97316" strokeWidth="13" strokeLinecap="round" />
          <path d="M62 132 A78 68 0 0 1 218 132" fill="none" stroke="#FACC15" strokeWidth="13" strokeLinecap="round" />
          <path d="M75 132 A65 55 0 0 1 205 132" fill="none" stroke="#22C55E" strokeWidth="13" strokeLinecap="round" />
          <path d="M88 132 A52 42 0 0 1 192 132" fill="none" stroke="#2563EB" strokeWidth="13" strokeLinecap="round" />
          {/* Clouds */}
          <circle cx="44" cy="126" r="18" fill="#FFFFFF" />
          <circle cx="64" cy="122" r="22" fill="#FFFFFF" />
          <circle cx="82" cy="128" r="16" fill="#FFFFFF" />
          <circle cx="198" cy="128" r="16" fill="#FFFFFF" />
          <circle cx="216" cy="122" r="22" fill="#FFFFFF" />
          <circle cx="236" cy="126" r="18" fill="#FFFFFF" />
          <polygon points="140,14 143,21 150,24 143,27 140,34 137,27 130,24 137,21" fill="#FEF08A" />
        </g>
      ));
    }

    if (ageGroup === '4') {
      // Colorful balloons + flower with missing color '?'
      return sceneFrame('#38BDF8', '#FEF08A', '#22C55E', '#15803D', (
        <g filter={`url(#${uid}-shd)`}>
          <ellipse cx="64" cy="68" rx="26" ry="32" fill="#EF4444" stroke="#FFFFFF" strokeWidth="4" />
          <line x1="64" y1="100" x2="64" y2="132" stroke="#FFFFFF" strokeWidth="3" />
          <ellipse cx="140" cy="60" rx="28" ry="34" fill="#FFFFFF" stroke="#2563EB" strokeWidth="4" strokeDasharray="6 5" />
          <text x="140" y="72" textAnchor="middle" fill="#2563EB" fontFamily="Rubik, sans-serif" fontWeight="900" fontSize="34">?</text>
          <line x1="140" y1="94" x2="140" y2="132" stroke="#2563EB" strokeWidth="3.5" />
          <ellipse cx="216" cy="68" rx="26" ry="32" fill="#FACC15" stroke="#FFFFFF" strokeWidth="4" />
          <line x1="216" y1="100" x2="216" y2="132" stroke="#FFFFFF" strokeWidth="3" />
        </g>
      ));
    }

    // Colors order 4 (2 & 3 жас): Missing Color Mystery Orbs
    return sceneFrame('#EC4899', '#FDBA74', '#C026D3', '#9333EA', (
      <g filter={`url(#${uid}-shd)`}>
        <circle cx="58" cy="86" r="30" fill="#EF4444" stroke="#FFFFFF" strokeWidth="4" />
        <circle cx="50" cy="76" r="9" fill="#FFFFFF" opacity="0.5" />
        <circle cx="140" cy="82" r="36" fill="#FDE047" stroke="#FFFFFF" strokeWidth="5" />
        <text x="140" y="96" textAnchor="middle" fill="#92400E" fontFamily="Rubik, sans-serif" fontWeight="900" fontSize="42">?</text>
        <circle cx="222" cy="86" r="30" fill="#22C55E" stroke="#FFFFFF" strokeWidth="4" />
        <circle cx="214" cy="76" r="9" fill="#FFFFFF" opacity="0.5" />
      </g>
    ));
  }

  // =========================================================
  // 3. INCLUSIVE — БАРЛЫҒЫНА АРНАЛҒАН
  // =========================================================
  if (worldId === 'inclusive') {
    if (order === 1) {
      // Peaceful Glowing Golden Stars & Crescent Moon
      return sceneFrame('#0F766E', '#2DD4BF', '#047857', '#065F46', (
        <g filter={`url(#${uid}-shd)`}>
          <path d="M72 34 C46 34 30 56 30 82 C30 108 48 126 74 126 C88 126 98 120 104 110 C84 112 66 100 62 80 C58 60 70 42 88 36 C82 34 78 34 72 34 Z" fill="#FDE68A" stroke="#FFFFFF" strokeWidth="4" />
          <polygon points="154,36 163,60 189,62 169,78 175,104 154,90 133,104 139,78 119,62 145,60" fill="#FACC15" stroke="#FFFFFF" strokeWidth="4" strokeLinejoin="round" />
          <polygon points="222,68 228,84 245,85 232,96 236,112 222,103 208,112 212,96 199,85 216,84" fill="#FDE047" stroke="#FFFFFF" strokeWidth="3.5" strokeLinejoin="round" />
        </g>
      ));
    }
    if (order === 2) {
      // Twin Matching Cards (Sun / Butterfly / Fish)
      return sceneFrame('#0D9488', '#5EEAD4', '#0F766E', '#115E59', (
        <g filter={`url(#${uid}-shd)`}>
          <rect x="34" y="34" width="84" height="104" rx="22" fill="#FFFBEB" stroke="#FFFFFF" strokeWidth="4" />
          <circle cx="76" cy="86" r="26" fill="#FACC15" stroke="#F59E0B" strokeWidth="3" />
          <line x1="122" y1="86" x2="158" y2="86" stroke="#FEF08A" strokeWidth="6" strokeDasharray="7 6" strokeLinecap="round" />
          <rect x="162" y="34" width="84" height="104" rx="22" fill="#FFFBEB" stroke="#FFFFFF" strokeWidth="4" />
          <circle cx="204" cy="86" r="26" fill="#FACC15" stroke="#F59E0B" strokeWidth="3" />
        </g>
      ));
    }
    if (order === 3) {
      // Flip Memory Cards with Cute Cat & Pink Flower
      return sceneFrame('#14B8A6', '#99F6E4', '#0F766E', '#047857', (
        <g filter={`url(#${uid}-shd)`}>
          <rect x="28" y="32" width="76" height="102" rx="20" fill="#0F766E" stroke="#FFFFFF" strokeWidth="4" />
          <circle cx="66" cy="83" r="18" fill="#5EEAD4" opacity="0.5" />
          <text x="66" y="92" textAnchor="middle" fill="#FFFFFF" fontWeight="900" fontSize="28">?</text>

          <rect x="114" y="24" width="82" height="112" rx="22" fill="#FFF7ED" stroke="#FFFFFF" strokeWidth="4" />
          {/* Cute Cat Face */}
          <polygon points="136,56 144,40 152,56" fill="#FB923C" />
          <polygon points="158,56 166,40 174,56" fill="#FB923C" />
          <circle cx="155" cy="76" r="23" fill="#FB923C" stroke="#FFFFFF" strokeWidth="3" />
          <circle cx="147" cy="73" r="3.5" fill="#1E293B" />
          <circle cx="163" cy="73" r="3.5" fill="#1E293B" />
          <polygon points="155,78 151,83 159,83" fill="#F43F5E" />

          <rect x="206" y="42" width="54" height="84" rx="16" fill="#FFF1F2" stroke="#FFFFFF" strokeWidth="3.5" />
          <circle cx="233" cy="84" r="14" fill="#F43F5E" />
          <circle cx="233" cy="84" r="6" fill="#FDE047" />
        </g>
      ));
    }
    // Inclusive order 4: Butterfly following glowing leaf stepping stones to flower
    return sceneFrame('#38BDF8', '#A7F3D0', '#10B981', '#047857', (
      <g filter={`url(#${uid}-shd)`}>
        <path d="M54 114 Q140 54 226 98" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeDasharray="8 8" strokeLinecap="round" />
        <circle cx="106" cy="96" r="16" fill="#4ADE80" stroke="#FFFFFF" strokeWidth="3.5" />
        <circle cx="162" cy="82" r="16" fill="#2DD4BF" stroke="#FFFFFF" strokeWidth="3.5" />
        {/* Butterfly */}
        <ellipse cx="52" cy="72" rx="18" ry="14" fill="#0EA5E9" stroke="#FFFFFF" strokeWidth="3" transform="rotate(-20 52 72)" />
        <ellipse cx="72" cy="74" rx="18" ry="14" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="3" transform="rotate(20 72 74)" />
        <rect x="59" y="64" width="6" height="24" rx="3" fill="#1E293B" />
        {/* Flower */}
        <circle cx="228" cy="78" r="14" fill="#F43F5E" stroke="#FFFFFF" strokeWidth="2.5" />
        <circle cx="212" cy="92" r="14" fill="#FB7185" stroke="#FFFFFF" strokeWidth="2.5" />
        <circle cx="244" cy="92" r="14" fill="#FB7185" stroke="#FFFFFF" strokeWidth="2.5" />
        <circle cx="228" cy="106" r="14" fill="#F43F5E" stroke="#FFFFFF" strokeWidth="2.5" />
        <circle cx="228" cy="92" r="11" fill="#FACC15" stroke="#FFFFFF" strokeWidth="2.5" />
      </g>
    ));
  }

  // =========================================================
  // 4. ROBOTICS — РОБОТОТЕХНИКА ЖӘНЕ STEAM
  // =========================================================
  if (worldId === 'robotics') {
    if (order === 1) {
      // Cute 3D Pixar Robot + Blueprint Parts
      return sceneFrame('#1D4ED8', '#38BDF8', '#0F172A', '#1E293B', (
        <g filter={`url(#${uid}-shd)`}>
          <line x1="140" y1="18" x2="140" y2="32" stroke="#67E8F9" strokeWidth="5" />
          <circle cx="140" cy="16" r="7" fill="#FDE047" stroke="#FFFFFF" strokeWidth="2.5" />
          {/* Head */}
          <rect x="96" y="30" width="88" height="58" rx="24" fill="#FFFFFF" stroke="#38BDF8" strokeWidth="4" />
          <rect x="84" y="46" width="14" height="24" rx="7" fill="#14B8A6" stroke="#FFFFFF" strokeWidth="2.5" />
          <rect x="182" y="46" width="14" height="24" rx="7" fill="#14B8A6" stroke="#FFFFFF" strokeWidth="2.5" />
          <rect x="108" y="42" width="64" height="34" rx="14" fill="#0F172A" />
          <circle cx="126" cy="59" r="8" fill="#38BDF8" />
          <circle cx="154" cy="59" r="8" fill="#38BDF8" />
          <circle cx="128" cy="56" r="2.8" fill="#FFFFFF" />
          <circle cx="156" cy="56" r="2.8" fill="#FFFFFF" />
          {/* Body */}
          <rect x="104" y="92" width="72" height="52" rx="18" fill="#FFFFFF" stroke="#38BDF8" strokeWidth="4" />
          <polygon points="140,104 144,113 154,114 146,120 149,130 140,124 131,130 134,120 126,114 136,113" fill="#FACC15" />
        </g>
      ));
    }

    if (order === 2) {
      // Coding Grid Path + Robot + Goal Rocket/Star
      return sceneFrame('#1E3A8A', '#0284C7', '#0F172A', '#020617', (
        <g filter={`url(#${uid}-shd)`}>
          {[0, 1, 2].map((gx) =>
            [0, 1].map((gy) => (
              <rect
                key={`${gx}-${gy}`}
                x={46 + gx * 64}
                y={30 + gy * 56}
                width="54"
                height="48"
                rx="12"
                fill={gx === 2 && gy === 1 ? '#10B981' : '#1E293B'}
                stroke="#38BDF8"
                strokeWidth="3"
              />
            ))
          )}
          {/* Mini Robot on top-left */}
          <rect x="57" y="38" width="32" height="28" rx="10" fill="#FFFFFF" stroke="#22D3EE" strokeWidth="3" />
          <circle cx="67" cy="52" r="4" fill="#0F172A" />
          <circle cx="79" cy="52" r="4" fill="#0F172A" />
          {/* Arrow path */}
          <path d="M108 54 H132 M132 54 L124 47 M132 54 L124 61" stroke="#FDE047" strokeWidth="5" strokeLinecap="round" />
          <path d="M138 54 V108" stroke="#FDE047" strokeWidth="5" strokeDasharray="6 6" strokeLinecap="round" />
          {/* Goal Star/Rocket */}
          <polygon points="201,94 206,105 218,106 209,114 212,126 201,119 190,126 193,114 184,106 196,105" fill="#FACC15" stroke="#FFFFFF" strokeWidth="2.5" />
        </g>
      ));
    }

    if (order === 3) {
      // Sequence conveyor: Gear -> Battery -> Bulb -> ?
      return sceneFrame('#2563EB', '#60A5FA', '#1E3A8A', '#1E293B', (
        <g filter={`url(#${uid}-shd)`}>
          <rect x="20" y="96" width="240" height="26" rx="13" fill="#0F172A" stroke="#67E8F9" strokeWidth="3" />
          {/* Blue Gear */}
          <circle cx="58" cy="64" r="24" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="4" />
          <circle cx="58" cy="64" r="9" fill="#0F172A" />
          {/* Green Battery */}
          <rect x="108" y="38" width="34" height="52" rx="10" fill="#22C55E" stroke="#FFFFFF" strokeWidth="4" />
          <rect x="118" y="30" width="14" height="8" rx="3" fill="#FDE047" />
          {/* Gold Bulb */}
          <circle cx="176" cy="58" r="20" fill="#FACC15" stroke="#FFFFFF" strokeWidth="4" />
          <rect x="168" y="76" width="16" height="12" rx="4" fill="#94A3B8" />
          {/* Mystery ? box */}
          <rect x="212" y="38" width="44" height="52" rx="14" fill="#F97316" stroke="#FFFFFF" strokeWidth="4" />
          <text x="234" y="75" textAnchor="middle" fill="#FFFFFF" fontWeight="900" fontSize="30">?</text>
        </g>
      ));
    }

    // Robotics order 4: Spinning Orange + Blue Gears + Glowing Battery/Bulb
    return sceneFrame('#1E40AF', '#3B82F6', '#0F172A', '#1E293B', (
      <g filter={`url(#${uid}-shd)`}>
        <g transform="translate(74 84)">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <rect key={a} x="-7" y="-38" width="14" height="14" rx="4" fill="#F97316" stroke="#FFFFFF" strokeWidth="2.5" transform={`rotate(${a})`} />
          ))}
          <circle cx="0" cy="0" r="28" fill="#FB923C" stroke="#FFFFFF" strokeWidth="4" />
          <circle cx="0" cy="0" r="11" fill="#0F172A" />
        </g>
        <g transform="translate(206 84)">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <rect key={a} x="-7" y="-38" width="14" height="14" rx="4" fill="#06B6D4" stroke="#FFFFFF" strokeWidth="2.5" transform={`rotate(${a})`} />
          ))}
          <circle cx="0" cy="0" r="28" fill="#22D3EE" stroke="#FFFFFF" strokeWidth="4" />
          <circle cx="0" cy="0" r="11" fill="#0F172A" />
        </g>
        {/* Center Power Core Battery */}
        <rect x="118" y="36" width="44" height="82" rx="14" fill="#22C55E" stroke="#FFFFFF" strokeWidth="4" />
        <rect x="128" y="24" width="24" height="12" rx="4" fill="#E2E8F0" stroke="#FFFFFF" strokeWidth="2.5" />
        <polygon points="144,54 128,78 140,78 136,100 154,72 142,72" fill="#FEF08A" />
      </g>
    ));
  }

  // =========================================================
  // 5. NATURE — ТАБИҒАТ ӘЛЕМІ
  // =========================================================
  if (worldId === 'nature') {
    if (order === 1) {
      // Forest tree + sparkling river + cute fish & bear/fox
      return sceneFrame('#38BDF8', '#BAE6FD', '#22C55E', '#15803D', (
        <g filter={`url(#${uid}-shd)`}>
          {/* Tree on left */}
          <rect x="46" y="78" width="20" height="54" rx="6" fill="#92400E" />
          <circle cx="56" cy="58" r="34" fill="#22C55E" stroke="#FFFFFF" strokeWidth="4" />
          <circle cx="38" cy="68" r="20" fill="#4ADE80" />
          <circle cx="76" cy="68" r="20" fill="#16A34A" />
          {/* Blue Pond on right */}
          <ellipse cx="204" cy="128" rx="64" ry="26" fill="#0EA5E9" stroke="#E0F2FE" strokeWidth="4" />
          {/* Cute Fish in pond */}
          <ellipse cx="202" cy="114" rx="22" ry="13" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="3" />
          <polygon points="224,114 240,102 240,126" fill="#0284C7" stroke="#FFFFFF" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="192" cy="111" r="3" fill="#0F172A" />
          {/* Cute Bear */}
          <circle cx="102" cy="84" r="10" fill="#92400E" />
          <circle cx="128" cy="84" r="10" fill="#92400E" />
          <circle cx="115" cy="100" r="22" fill="#B45309" stroke="#FFFFFF" strokeWidth="3.5" />
          <ellipse cx="115" cy="106" rx="10" ry="8" fill="#FDE68A" />
          <circle cx="108" cy="96" r="3" fill="#0F172A" />
          <circle cx="122" cy="96" r="3" fill="#0F172A" />
        </g>
      ));
    }

    if (order === 2) {
      // Animals & Musical Sound Waves
      return sceneFrame('#10B981', '#A7F3D0', '#16A34A', '#15803D', (
        <g filter={`url(#${uid}-shd)`}>
          {/* Cute Duck / Cat */}
          <circle cx="96" cy="88" r="38" fill="#FACC15" stroke="#FFFFFF" strokeWidth="4" />
          <circle cx="84" cy="80" r="5" fill="#0F172A" />
          <circle cx="108" cy="80" r="5" fill="#0F172A" />
          <ellipse cx="96" cy="94" rx="16" ry="8" fill="#F97316" stroke="#FFFFFF" strokeWidth="2" />
          {/* Glowing Sound Waves */}
          <path d="M150 66 Q168 88 150 110" fill="none" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" />
          <path d="M174 52 Q200 88 174 124" fill="none" stroke="#FEF08A" strokeWidth="7" strokeLinecap="round" />
          <path d="M198 38 Q232 88 198 138" fill="none" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" />
          {/* Music Note */}
          <circle cx="236" cy="70" r="10" fill="#F43F5E" stroke="#FFFFFF" strokeWidth="2.5" />
          <path d="M244 70 V34 L264 28 V42" fill="none" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ));
    }

    if (order === 3) {
      // Sprouting Garden: Sun + Water + Sprout -> Blooming Red Flower
      return sceneFrame('#38BDF8', '#D9F99D', '#22C55E', '#15803D', (
        <g filter={`url(#${uid}-shd)`}>
          <circle cx="54" cy="46" r="24" fill="#FACC15" stroke="#FFFFFF" strokeWidth="4" />
          {/* Water droplets */}
          <path d="M108 62 C108 52 118 42 118 42 C118 42 128 52 128 62 A10 10 0 1 1 108 62 Z" fill="#0EA5E9" stroke="#FFFFFF" strokeWidth="3" />
          {/* Green Sprout */}
          <path d="M114 134 V98" stroke="#15803D" strokeWidth="8" strokeLinecap="round" />
          <ellipse cx="98" cy="102" rx="14" ry="8" fill="#4ADE80" stroke="#FFFFFF" strokeWidth="2.5" transform="rotate(-24 98 102)" />
          <ellipse cx="130" cy="100" rx="14" ry="8" fill="#22C55E" stroke="#FFFFFF" strokeWidth="2.5" transform="rotate(24 130 100)" />
          {/* Blooming Big Red Flower */}
          <path d="M206 136 V82" stroke="#15803D" strokeWidth="9" strokeLinecap="round" />
          <circle cx="206" cy="54" r="16" fill="#EF4444" stroke="#FFFFFF" strokeWidth="3" />
          <circle cx="186" cy="70" r="16" fill="#F43F5E" stroke="#FFFFFF" strokeWidth="3" />
          <circle cx="226" cy="70" r="16" fill="#F43F5E" stroke="#FFFFFF" strokeWidth="3" />
          <circle cx="206" cy="86" r="16" fill="#EF4444" stroke="#FFFFFF" strokeWidth="3" />
          <circle cx="206" cy="70" r="14" fill="#FACC15" stroke="#FFFFFF" strokeWidth="3" />
        </g>
      ));
    }

    // Nature order 4: Eco Protect — Green Recycle Bin + Clean Bottle & Flowers
    return sceneFrame('#4ADE80', '#D9F99D', '#16A34A', '#14532D', (
      <g filter={`url(#${uid}-shd)`}>
        {/* Green Recycle Bin */}
        <rect x="64" y="54" width="76" height="84" rx="14" fill="#16A34A" stroke="#FFFFFF" strokeWidth="4" />
        <rect x="56" y="42" width="92" height="18" rx="9" fill="#22C55E" stroke="#FFFFFF" strokeWidth="4" />
        <circle cx="102" cy="98" r="20" fill="#FFFFFF" opacity="0.25" />
        <path d="M92 98 L102 84 L112 98 M102 88 V112" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        {/* Bottle */}
        <rect x="176" y="64" width="32" height="66" rx="12" fill="#BAE6FD" stroke="#FFFFFF" strokeWidth="4" />
        <rect x="184" y="50" width="16" height="14" rx="4" fill="#0284C7" stroke="#FFFFFF" strokeWidth="2.5" />
        {/* Happy Flower */}
        <circle cx="238" cy="108" r="16" fill="#F43F5E" stroke="#FFFFFF" strokeWidth="3" />
        <circle cx="238" cy="108" r="7" fill="#FDE047" />
      </g>
    ));
  }

  // =========================================================
  // 6. SMART — АҚЫЛДЫ БАЛАПАН
  // =========================================================
  if (order === 1) {
    // Giant 3D Number (2, 3, or 5) + Golden Stars / Apples
    const bigNum = ageGroup === '2' ? '2' : ageGroup === '3' ? '3' : '5';
    return sceneFrame('#7C3AED', '#C084FC', '#5B21B6', '#4C1D95', (
      <g filter={`url(#${uid}-shd)`}>
        <circle cx="88" cy="86" r="46" fill="#FACC15" stroke="#FFFFFF" strokeWidth="5" />
        <text x="88" y="108" textAnchor="middle" fill="#78350F" fontFamily="Rubik, sans-serif" fontWeight="900" fontSize="64">
          {bigNum}
        </text>
        <polygon points="184,36 191,54 210,56 196,68 200,86 184,77 168,86 172,68 158,56 177,54" fill="#FDE047" stroke="#FFFFFF" strokeWidth="3.5" strokeLinejoin="round" />
        <polygon points="228,74 234,90 251,91 238,102 242,118 228,110 214,118 218,102 205,91 222,90" fill="#FACC15" stroke="#FFFFFF" strokeWidth="3.5" strokeLinejoin="round" />
        <circle cx="176" cy="116" r="18" fill="#EF4444" stroke="#FFFFFF" strokeWidth="3.5" />
      </g>
    ));
  }

  if (order === 2) {
    // 3D Shape City (Sun + Red Roof + Blue Square House + Purple Diamond)
    return sceneFrame('#38BDF8', '#DDD6FE', '#22C55E', '#15803D', (
      <g filter={`url(#${uid}-shd)`}>
        <circle cx="52" cy="46" r="24" fill="#FACC15" stroke="#FFFFFF" strokeWidth="4" />
        {/* House made of 3D shapes */}
        <polygon points="154,26 218,76 90,76" fill="#EF4444" stroke="#FFFFFF" strokeWidth="4" strokeLinejoin="round" />
        <rect x="104" y="76" width="100" height="64" rx="10" fill="#3B82F6" stroke="#FFFFFF" strokeWidth="4" />
        <rect x="140" y="96" width="28" height="44" rx="6" fill="#F97316" stroke="#FFFFFF" strokeWidth="3" />
        <polygon points="236,78 256,98 236,118 216,98" fill="#A855F7" stroke="#FFFFFF" strokeWidth="3.5" />
      </g>
    ));
  }

  if (order === 3) {
    // Compare Big vs Small Balls OR Odd Shape Out
    if (ageGroup === '2') {
      return sceneFrame('#8B5CF6', '#F472B6', '#6D28D9', '#4C1D95', (
        <g filter={`url(#${uid}-shd)`}>
          {/* Big Red Ball */}
          <circle cx="96" cy="84" r="46" fill="#EF4444" stroke="#FFFFFF" strokeWidth="5" />
          <circle cx="80" cy="68" r="13" fill="#FCA5A5" opacity="0.7" />
          {/* Small Blue Ball */}
          <circle cx="206" cy="108" r="22" fill="#3B82F6" stroke="#FFFFFF" strokeWidth="4" />
          <circle cx="198" cy="100" r="6" fill="#93C5FD" opacity="0.7" />
        </g>
      ));
    }
    return sceneFrame('#7C3AED', '#F472B6', '#5B21B6', '#4C1D95', (
      <g filter={`url(#${uid}-shd)`}>
        <circle cx="60" cy="84" r="28" fill="#EF4444" stroke="#FFFFFF" strokeWidth="4" />
        <circle cx="130" cy="84" r="28" fill="#FACC15" stroke="#FFFFFF" strokeWidth="4" />
        <rect x="182" y="54" width="60" height="60" rx="14" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="5" />
      </g>
    ));
  }

  // Smart order 4: Pattern sequence (Apple -> Banana -> Sun -> ?)
  return sceneFrame('#6D28D9', '#E879F9', '#4C1D95', '#3B0764', (
    <g filter={`url(#${uid}-shd)`}>
      <circle cx="52" cy="86" r="26" fill="#EF4444" stroke="#FFFFFF" strokeWidth="4" />
      <path d="M48 56 C52 46 60 44 64 50" fill="none" stroke="#4ADE80" strokeWidth="5" strokeLinecap="round" />
      <polygon points="118,54 146,110 90,110" fill="#4ADE80" stroke="#FFFFFF" strokeWidth="4" strokeLinejoin="round" />
      <circle cx="176" cy="86" r="26" fill="#FACC15" stroke="#FFFFFF" strokeWidth="4" />
      <rect x="214" y="56" width="46" height="58" rx="14" fill="#F97316" stroke="#FFFFFF" strokeWidth="4" />
      <text x="237" y="96" textAnchor="middle" fill="#FFFFFF" fontWeight="900" fontSize="32">?</text>
    </g>
  ));
};
