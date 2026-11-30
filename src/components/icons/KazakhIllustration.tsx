import React, { useId } from 'react';

interface IllustrationProps {
  name: string;
  color?: string;
  sizePx?: number;
  count?: number;
  className?: string;
}

const SingleSvg: React.FC<{ name: string; color?: string; sizePx: number }> = ({
  name,
  color = '#0EA5E9',
  sizePx,
}) => {
  const uid = useId().replace(/:/g, '');
  const strokeDark = '#1E293B';
  const fill = color === '#FFFFFF' ? '#F8FAFC' : color;
  const svgStyle: React.CSSProperties = {
    filter: 'drop-shadow(0 6px 7px rgba(15, 23, 42, 0.22))',
  };

  // Shared Pixar 3D Glossy Sphere/Cylinder Gradient Defs
  const renderVolumeDefs = (baseColor: string) => (
    <defs>
      <radialGradient id={`sph-${uid}`} cx="34%" cy="28%" r="72%">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.88" />
        <stop offset="22%" stopColor={baseColor} stopOpacity="1" />
        <stop offset="78%" stopColor={baseColor} stopOpacity="1" />
        <stop offset="100%" stopColor="#0F172A" stopOpacity="0.38" />
      </radialGradient>
      <linearGradient id={`lin-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.55" />
        <stop offset="35%" stopColor={baseColor} stopOpacity="1" />
        <stop offset="100%" stopColor={baseColor} stopOpacity="1" />
      </linearGradient>
      <linearGradient id={`shd-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.35" />
        <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0" />
        <stop offset="100%" stopColor="#0F172A" stopOpacity="0.28" />
      </linearGradient>
    </defs>
  );

  switch (name) {
    case 'ball':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          {renderVolumeDefs(fill)}
          <ellipse cx="50" cy="89" rx="28" ry="6" fill="#0F172A" opacity="0.16" />
          <circle cx="50" cy="49" r="39" fill={fill} />
          <circle cx="50" cy="49" r="39" fill={`url(#shd-${uid})`} stroke={strokeDark} strokeOpacity="0.25" strokeWidth="2.5" />
          <path d="M20 27C35 44 65 44 80 27" stroke="white" strokeWidth="6" strokeLinecap="round" opacity="0.72" />
          <path d="M16 58C35 49 65 49 84 58" stroke="#0F172A" strokeWidth="3" opacity="0.22" />
          <ellipse cx="34" cy="28" rx="12" ry="6.5" transform="rotate(-28 34 28)" fill="white" opacity="0.78" />
        </svg>
      );

    case 'bubble':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <defs>
            <radialGradient id={`bub-${uid}`} cx="32%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
              <stop offset="45%" stopColor={fill} stopOpacity="0.28" />
              <stop offset="85%" stopColor="#A855F7" stopOpacity="0.32" />
              <stop offset="100%" stopColor={fill} stopOpacity="0.72" />
            </radialGradient>
          </defs>
          <circle cx="50" cy="50" r="39" fill={`url(#bub-${uid})`} stroke="white" strokeWidth="3.5" />
          <ellipse cx="34" cy="32" rx="13" ry="7" transform="rotate(-34 34 32)" fill="white" opacity="0.95" />
          <circle cx="68" cy="67" r="4.5" fill="white" opacity="0.82" />
        </svg>
      );

    case 'apple':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          {renderVolumeDefs(fill)}
          <ellipse cx="50" cy="90" rx="24" ry="5" fill="#0F172A" opacity="0.16" />
          <path d="M50 24C50 15 56 10 64 9" stroke="#78350F" strokeWidth="6" strokeLinecap="round" />
          <path d="M51 22C63 11 78 15 75 26C65 31 55 27 51 22Z" fill="#22C55E" stroke="#15803D" strokeWidth="2" />
          <path
            d="M50 30C35 23 17 35 19 58C21 80 37 90 50 86C63 90 79 80 81 58C83 35 65 23 50 30Z"
            fill={fill}
          />
          <path
            d="M50 30C35 23 17 35 19 58C21 80 37 90 50 86C63 90 79 80 81 58C83 35 65 23 50 30Z"
            fill={`url(#shd-${uid})`}
            stroke="#991B1B"
            strokeOpacity="0.35"
            strokeWidth="2.5"
          />
          <ellipse cx="34" cy="44" rx="7" ry="13" transform="rotate(16 34 44)" fill="white" opacity="0.62" />
          <circle cx="40" cy="34" r="3" fill="white" opacity="0.7" />
        </svg>
      );

    case 'banana':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          {renderVolumeDefs(fill || '#FDD835')}
          <path
            d="M21 71C42 88 79 73 83 26C83 21 77 19 74 24C67 54 43 66 23 62C18 61 17 67 21 71Z"
            fill={fill || '#FACC15'}
          />
          <path
            d="M21 71C42 88 79 73 83 26C83 21 77 19 74 24C67 54 43 66 23 62C18 61 17 67 21 71Z"
            fill={`url(#shd-${uid})`}
            stroke="#B45309"
            strokeOpacity="0.4"
            strokeWidth="2.5"
          />
          <path d="M36 70C53 69 68 56 75 38" stroke="white" strokeWidth="4" strokeLinecap="round" opacity="0.55" />
          <path d="M78 23L81 15" stroke="#78350F" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );

    case 'carrot':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          {renderVolumeDefs(fill || '#FB8C00')}
          <path d="M50 26C44 12 36 10 34 16M50 26C50 10 52 8 54 14M50 26C58 14 66 14 66 20" stroke="#22C55E" strokeWidth="6" strokeLinecap="round" />
          <path d="M33 30C33 23 67 23 67 30L53 86C51 90 49 90 47 86L33 30Z" fill={fill || '#FB8C00'} />
          <path d="M33 30C33 23 67 23 67 30L53 86C51 90 49 90 47 86L33 30Z" fill={`url(#shd-${uid})`} stroke="#9A3412" strokeOpacity="0.35" strokeWidth="2.5" />
          <ellipse cx="42" cy="44" rx="4" ry="12" transform="rotate(-10 42 44)" fill="white" opacity="0.45" />
        </svg>
      );

    case 'cucumber':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          {renderVolumeDefs(fill || '#43A047')}
          <rect x="34" y="14" width="32" height="72" rx="16" transform="rotate(18 50 50)" fill={fill || '#43A047'} />
          <rect x="34" y="14" width="32" height="72" rx="16" transform="rotate(18 50 50)" fill={`url(#shd-${uid})`} stroke="#14532D" strokeOpacity="0.4" strokeWidth="2.5" />
          <circle cx="46" cy="36" r="2.8" fill="#14532D" opacity="0.55" />
          <circle cx="52" cy="52" r="2.8" fill="#14532D" opacity="0.55" />
          <circle cx="44" cy="64" r="2.8" fill="#14532D" opacity="0.55" />
        </svg>
      );

    case 'orangeFruit':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          {renderVolumeDefs(fill || '#FB8C00')}
          <circle cx="50" cy="54" r="34" fill={fill || '#FB8C00'} />
          <circle cx="50" cy="54" r="34" fill={`url(#shd-${uid})`} stroke="#C2410C" strokeOpacity="0.35" strokeWidth="2.5" />
          <path d="M50 20C58 11 69 14 69 22C60 25 53 24 50 20Z" fill="#22C55E" stroke="#15803D" strokeWidth="2" />
          <ellipse cx="37" cy="40" rx="8" ry="5" transform="rotate(-30 37 40)" fill="white" opacity="0.65" />
        </svg>
      );

    case 'sun':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <defs>
            <radialGradient id={`sun-${uid}`} cx="35%" cy="32%" r="70%">
              <stop offset="0%" stopColor="#FEF9C3" />
              <stop offset="45%" stopColor="#FDE047" />
              <stop offset="100%" stopColor="#F59E0B" />
            </radialGradient>
          </defs>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <rect
              key={deg}
              x="46"
              y="7"
              width="8"
              height="15"
              rx="4"
              fill="#F59E0B"
              transform={`rotate(${deg} 50 50)`}
            />
          ))}
          <circle cx="50" cy="50" r="26" fill={`url(#sun-${uid})`} stroke="#D97706" strokeWidth="2.5" />
          <ellipse cx="40" cy="36" rx="8" ry="4.5" transform="rotate(-25 40 36)" fill="white" opacity="0.65" />
          <circle cx="42" cy="48" r="3" fill={strokeDark} />
          <circle cx="58" cy="48" r="3" fill={strokeDark} />
          <path d="M43 56C46 61 54 61 57 56" stroke={strokeDark} strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );

    case 'moon':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          {renderVolumeDefs(fill || '#FDE047')}
          <path
            d="M62 18C43 20 28 36 28 55C28 75 44 88 64 85C50 80 44 68 44 54C44 38 52 25 62 18Z"
            fill={fill || '#FDE047'}
          />
          <path
            d="M62 18C43 20 28 36 28 55C28 75 44 88 64 85C50 80 44 68 44 54C44 38 52 25 62 18Z"
            fill={`url(#shd-${uid})`}
            stroke="#CA8A04"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M72 28L75 34L81 35L76 39L77 45L72 42L67 45L68 39L63 35L69 34Z" fill="#FDE047" />
        </svg>
      );

    case 'cloud':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <defs>
            <linearGradient id={`cld-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="70%" stopColor={color === '#FFFFFF' ? '#F1F5F9' : fill} />
              <stop offset="100%" stopColor="#93C5FD" />
            </linearGradient>
          </defs>
          <path
            d="M25 71H74C83 71 90 63 90 54C90 46 84 40 76 39C72 27 61 20 49 21C37 22 28 31 26 42C17 44 11 50 11 58C11 65 17 71 25 71Z"
            fill={`url(#cld-${uid})`}
            stroke="#38BDF8"
            strokeOpacity="0.6"
            strokeWidth="2.5"
          />
          <ellipse cx="44" cy="34" rx="14" ry="5" fill="white" opacity="0.85" />
        </svg>
      );

    case 'rain':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <path
            d="M24 56H74C82 56 88 50 88 43C88 36 82 31 75 30C72 20 62 14 51 15C40 16 31 23 29 33C21 35 16 40 16 47C16 52 20 56 24 56Z"
            fill="#E2E8F0"
            stroke="#64748B"
            strokeWidth="2.5"
          />
          <path d="M34 65L29 80M50 65L45 84M66 65L61 80" stroke={fill || '#0284C7'} strokeWidth="6" strokeLinecap="round" />
        </svg>
      );

    case 'snow':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <g stroke={fill || '#0EA5E9'} strokeWidth="6" strokeLinecap="round">
            <line x1="50" y1="14" x2="50" y2="86" />
            <line x1="18" y1="32" x2="82" y2="68" />
            <line x1="82" y1="32" x2="18" y2="68" />
            <path d="M42 22L50 30L58 22M42 78L50 70L58 78" fill="none" />
          </g>
          <circle cx="50" cy="50" r="10" fill="#E0F2FE" stroke={fill || '#0EA5E9'} strokeWidth="4" />
        </svg>
      );

    case 'rainbow':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <path d="M14 72A36 36 0 0 1 86 72" stroke="#EF4444" strokeWidth="7" strokeLinecap="round" />
          <path d="M21 72A29 29 0 0 1 79 72" stroke="#FB923C" strokeWidth="7" strokeLinecap="round" />
          <path d="M28 72A22 22 0 0 1 72 72" stroke="#FACC15" strokeWidth="7" strokeLinecap="round" />
          <path d="M35 72A15 15 0 0 1 65 72" stroke="#22C55E" strokeWidth="7" strokeLinecap="round" />
          <path d="M42 72A8 8 0 0 1 58 72" stroke="#3B82F6" strokeWidth="6" strokeLinecap="round" />
        </svg>
      );

    case 'water':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <defs>
            <radialGradient id={`wat-${uid}`} cx="35%" cy="35%" r="72%">
              <stop offset="0%" stopColor="#BAE6FD" />
              <stop offset="45%" stopColor={fill || '#0EA5E9'} />
              <stop offset="100%" stopColor="#0369A1" />
            </radialGradient>
          </defs>
          <path
            d="M50 13C50 13 21 47 21 65C21 81 33 91 50 91C67 91 79 81 79 65C79 47 50 13 50 13Z"
            fill={`url(#wat-${uid})`}
            stroke="#0284C7"
            strokeWidth="2.5"
          />
          <ellipse cx="37" cy="60" rx="6" ry="13" transform="rotate(-14 37 60)" fill="white" opacity="0.72" />
          <circle cx="42" cy="44" r="3.5" fill="white" opacity="0.8" />
        </svg>
      );

    case 'ice':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <defs>
            <linearGradient id={`ice-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="40%" stopColor="#BAE6FD" />
              <stop offset="100%" stopColor="#38BDF8" />
            </linearGradient>
          </defs>
          <rect x="18" y="18" width="64" height="64" rx="16" fill={`url(#ice-${uid})`} stroke="#0284C7" strokeWidth="3" />
          <rect x="24" y="24" width="52" height="52" rx="11" fill="none" stroke="white" strokeWidth="2.5" opacity="0.75" />
          <path d="M29 36L46 25M29 52L58 30" stroke="white" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );

    case 'boat':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          {renderVolumeDefs(fill || '#FB8C00')}
          <path d="M50 16V58H78L50 16Z" fill="#FDE047" stroke="#B45309" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M46 21V58H23L46 21Z" fill="#FFFFFF" stroke="#64748B" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M15 62H85L74 82H26L15 62Z" fill={fill || '#FB8C00'} />
          <path d="M15 62H85L74 82H26L15 62Z" fill={`url(#shd-${uid})`} stroke="#9A3412" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M24 68H76" stroke="white" strokeWidth="3.5" strokeLinecap="round" opacity="0.55" />
        </svg>
      );

    case 'rock':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <defs>
            <linearGradient id={`rck-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#CBD5E1" />
              <stop offset="50%" stopColor={fill || '#64748B'} />
              <stop offset="100%" stopColor="#334155" />
            </linearGradient>
          </defs>
          <path
            d="M17 74L24 42L44 23L73 30L85 58L74 79H25L17 74Z"
            fill={`url(#rck-${uid})`}
            stroke="#334155"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M33 40L48 33L63 42" stroke="white" strokeWidth="4" strokeLinecap="round" opacity="0.55" />
        </svg>
      );

    case 'flask':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          {renderVolumeDefs(fill)}
          <path
            d="M40 16H60V34L81 74C84 81 79 87 72 87H28C21 87 16 81 19 74L40 34V16Z"
            fill="#E0F2FE"
            stroke="#0284C7"
            strokeWidth="3"
          />
          <path d="M26 61H74L79 74C81 79 78 84 72 84H28C22 84 19 79 21 74L26 61Z" fill={fill} />
          <path d="M26 61H74L79 74C81 79 78 84 72 84H28C22 84 19 79 21 74L26 61Z" fill={`url(#shd-${uid})`} />
          <rect x="35" y="11" width="30" height="8" rx="4" fill="#F59E0B" stroke="#B45309" strokeWidth="2" />
          <path d="M34 48L26 70" stroke="white" strokeWidth="4" strokeLinecap="round" opacity="0.75" />
          <circle cx="44" cy="72" r="4" fill="white" opacity="0.82" />
          <circle cx="57" cy="68" r="3" fill="white" opacity="0.82" />
        </svg>
      );

    case 'shadow':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none">
          <ellipse cx="52" cy="76" rx="34" ry="10" fill="#1E293B" opacity="0.38" />
          <circle cx="48" cy="48" r="24" fill="#334155" stroke="#0F172A" strokeWidth="3" />
        </svg>
      );

    case 'key':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <defs>
            <linearGradient id={`key-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="45%" stopColor={fill || '#FACC15'} />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>
          </defs>
          <path d="M46 50H84V63M70 50V61" stroke="#B45309" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M46 50H84V63M70 50V61" stroke={`url(#key-${uid})`} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="32" cy="50" r="18" fill={`url(#key-${uid})`} stroke="#B45309" strokeWidth="2.5" />
          <circle cx="32" cy="50" r="7" fill="white" stroke="#B45309" strokeWidth="2" />
          <ellipse cx="26" cy="39" rx="6" ry="3" transform="rotate(-25 26 39)" fill="white" opacity="0.7" />
        </svg>
      );

    case 'leaf':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          {renderVolumeDefs(fill || '#22C55E')}
          <path d="M23 77C21 39 46 17 83 19C81 56 59 81 23 77Z" fill={fill || '#22C55E'} />
          <path d="M23 77C21 39 46 17 83 19C81 56 59 81 23 77Z" fill={`url(#shd-${uid})`} stroke="#15803D" strokeWidth="2.5" />
          <path d="M18 82L66 34" stroke="#14532D" strokeWidth="4" strokeLinecap="round" />
          <path d="M40 42C48 30 58 26 68 25" stroke="white" strokeWidth="3.5" strokeLinecap="round" opacity="0.55" />
        </svg>
      );

    case 'flower':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          {renderVolumeDefs(fill === '#F8FAFC' ? '#FFFFFF' : fill)}
          <path d="M50 56V90" stroke="#16A34A" strokeWidth="6" strokeLinecap="round" />
          <path d="M50 76C63 72 69 64 69 64C63 62 54 66 50 76Z" fill="#22C55E" />
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <circle
              key={deg}
              cx="50"
              cy="23"
              r="13"
              fill={fill === '#F8FAFC' ? '#FFFFFF' : fill}
              stroke="#0F172A"
              strokeOpacity="0.18"
              strokeWidth="2"
              transform={`rotate(${deg} 50 42)`}
            />
          ))}
          <circle cx="50" cy="42" r="12" fill="#FACC15" stroke="#D97706" strokeWidth="2.5" />
          <ellipse cx="46" cy="38" rx="4" ry="2.5" fill="white" opacity="0.7" />
        </svg>
      );

    case 'sprout':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <path d="M22 82H78" stroke="#78350F" strokeWidth="7" strokeLinecap="round" />
          <path d="M50 82V42" stroke="#16A34A" strokeWidth="6" strokeLinecap="round" />
          <path d="M50 54C32 52 24 38 30 30C42 30 50 42 50 54Z" fill="#22C55E" stroke="#15803D" strokeWidth="2" />
          <path d="M50 46C68 44 76 30 70 22C58 22 50 34 50 46Z" fill="#4ADE80" stroke="#15803D" strokeWidth="2" />
        </svg>
      );

    case 'seed':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          {renderVolumeDefs('#B45309')}
          <path d="M50 22C34 38 30 62 42 76C50 84 62 80 68 68C74 52 62 32 50 22Z" fill="#B45309" />
          <path d="M50 22C34 38 30 62 42 76C50 84 62 80 68 68C74 52 62 32 50 22Z" fill={`url(#shd-${uid})`} stroke="#78350F" strokeWidth="2.5" />
          <path d="M46 42C44 54 46 64 52 70" stroke="#FDE68A" strokeWidth="3.5" strokeLinecap="round" opacity="0.7" />
        </svg>
      );

    case 'tree':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          {renderVolumeDefs(fill || '#22C55E')}
          <rect x="42" y="58" width="16" height="30" rx="5" fill="#92400E" stroke="#78350F" strokeWidth="2" />
          <circle cx="34" cy="46" r="17" fill={fill || '#22C55E'} />
          <circle cx="66" cy="46" r="17" fill={fill || '#22C55E'} />
          <circle cx="50" cy="39" r="25" fill={fill || '#22C55E'} />
          <circle cx="50" cy="39" r="25" fill={`url(#shd-${uid})`} />
          <ellipse cx="42" cy="27" rx="9" ry="5" fill="white" opacity="0.35" />
        </svg>
      );

    case 'rocket':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <path d="M38 68L20 82L28 58Z" fill="#EF4444" stroke="#B91C1C" strokeWidth="2" />
          <path d="M62 68L80 82L72 58Z" fill="#EF4444" stroke="#B91C1C" strokeWidth="2" />
          <path d="M50 11C66 27 69 54 62 74H38C31 54 34 27 50 11Z" fill="#F8FAFC" stroke="#334155" strokeWidth="2.5" />
          <path d="M50 11C57 19 61 27 63 36H37C39 27 43 19 50 11Z" fill={fill || '#FB8C00'} />
          <circle cx="50" cy="48" r="10" fill="#38BDF8" stroke="#0284C7" strokeWidth="2.5" />
          <circle cx="47" cy="45" r="3" fill="white" opacity="0.85" />
          <path d="M43 76L50 92L57 76Z" fill="#FACC15" />
        </svg>
      );

    case 'wind':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <path d="M16 38H66C74 38 78 32 76 26C74 21 67 20 63 24" stroke={fill || '#0EA5E9'} strokeWidth="7" strokeLinecap="round" />
          <path d="M12 54H78C86 54 90 60 88 66C86 72 78 72 74 67" stroke={fill || '#0EA5E9'} strokeWidth="7" strokeLinecap="round" />
          <path d="M22 70H54" stroke="#38BDF8" strokeWidth="7" strokeLinecap="round" />
        </svg>
      );

    case 'windmill':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <path d="M36 88L44 44H56L64 88H36Z" fill="#F1F5F9" stroke="#64748B" strokeWidth="2.5" />
          <path d="M50 42L24 20L32 14L50 42ZM50 42L76 20L82 28L50 42ZM50 42L24 64L18 56L50 42ZM50 42L76 64L68 70L50 42Z" fill={fill || '#FB8C00'} stroke="#B45309" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="50" cy="42" r="8" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" />
        </svg>
      );

    case 'sponge':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          {renderVolumeDefs('#FACC15')}
          <rect x="18" y="30" width="64" height="44" rx="14" fill="#FACC15" />
          <rect x="18" y="30" width="64" height="44" rx="14" fill={`url(#shd-${uid})`} stroke="#CA8A04" strokeWidth="2.5" />
          <circle cx="34" cy="46" r="4.5" fill="#B45309" opacity="0.55" />
          <circle cx="54" cy="42" r="3.5" fill="#B45309" opacity="0.55" />
          <circle cx="68" cy="54" r="5" fill="#B45309" opacity="0.55" />
          <circle cx="42" cy="60" r="4" fill="#B45309" opacity="0.55" />
        </svg>
      );

    case 'balloon':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          {renderVolumeDefs(fill)}
          <path d="M50 72C50 82 44 86 52 92" stroke="#64748B" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="50" cy="42" rx="27" ry="32" fill={fill} />
          <ellipse cx="50" cy="42" rx="27" ry="32" fill={`url(#shd-${uid})`} stroke="#0F172A" strokeOpacity="0.25" strokeWidth="2.5" />
          <ellipse cx="39" cy="29" rx="7" ry="12" transform="rotate(18 39 29)" fill="white" opacity="0.68" />
        </svg>
      );

    case 'gear':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          {renderVolumeDefs(fill || '#3B82F6')}
          {[0, 45, 90, 135].map((deg) => (
            <rect
              key={deg}
              x="42"
              y="11"
              width="16"
              height="78"
              rx="5"
              fill={fill || '#3B82F6'}
              transform={`rotate(${deg} 50 50)`}
            />
          ))}
          <circle cx="50" cy="50" r="25" fill={fill || '#3B82F6'} />
          <circle cx="50" cy="50" r="25" fill={`url(#shd-${uid})`} stroke="#1E3A8A" strokeOpacity="0.4" strokeWidth="2.5" />
          <circle cx="50" cy="50" r="10" fill="#F8FAFC" stroke="#1E3A8A" strokeOpacity="0.45" strokeWidth="3" />
        </svg>
      );

    case 'cube':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <polygon points="50,14 84,32 50,50 16,32" fill={fill} stroke="#0F172A" strokeOpacity="0.25" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="16,32 50,50 50,86 16,68" fill={fill} fillOpacity="0.82" stroke="#0F172A" strokeOpacity="0.25" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="84,32 50,50 50,86 84,68" fill={fill} fillOpacity="0.65" stroke="#0F172A" strokeOpacity="0.25" strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      );

    case 'circle':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          {renderVolumeDefs(fill)}
          <circle cx="50" cy="50" r="36" fill={fill} />
          <circle cx="50" cy="50" r="36" fill={`url(#shd-${uid})`} stroke="#0F172A" strokeOpacity="0.25" strokeWidth="2.5" />
          <ellipse cx="38" cy="34" rx="10" ry="6" transform="rotate(-25 38 34)" fill="white" opacity="0.6" />
        </svg>
      );

    case 'circleOutline':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none">
          <circle cx="50" cy="50" r="34" fill="none" stroke={color || '#64748B'} strokeWidth="5" strokeDasharray="8 6" />
        </svg>
      );

    case 'square':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          {renderVolumeDefs(fill)}
          <rect x="18" y="18" width="64" height="64" rx="14" fill={fill} />
          <rect x="18" y="18" width="64" height="64" rx="14" fill={`url(#shd-${uid})`} stroke="#0F172A" strokeOpacity="0.25" strokeWidth="2.5" />
        </svg>
      );

    case 'squareOutline':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none">
          <rect x="18" y="18" width="64" height="64" rx="14" fill="none" stroke={color || '#64748B'} strokeWidth="5" strokeDasharray="8 6" />
        </svg>
      );

    case 'triangle':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          {renderVolumeDefs(fill)}
          <polygon points="50,15 86,83 14,83" fill={fill} stroke="#0F172A" strokeOpacity="0.25" strokeWidth="3" strokeLinejoin="round" />
        </svg>
      );

    case 'triangleOutline':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none">
          <polygon points="50,16 86,82 14,82" fill="none" stroke={color || '#64748B'} strokeWidth="5" strokeDasharray="8 6" strokeLinejoin="round" />
        </svg>
      );

    case 'star':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <defs>
            <linearGradient id={`str-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="50%" stopColor={fill || '#FACC15'} />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>
          </defs>
          <polygon
            points="50,10 62,35 89,39 69,58 74,86 50,73 26,86 31,58 11,39 38,35"
            fill={`url(#str-${uid})`}
            stroke="#B45309"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle cx="44" cy="40" r="4" fill="white" opacity="0.65" />
        </svg>
      );

    case 'starOutline':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none">
          <polygon
            points="50,12 61,36 88,39 68,58 73,85 50,72 27,85 32,58 12,39 39,36"
            fill="none"
            stroke={color || '#64748B'}
            strokeWidth="4.5"
            strokeDasharray="8 6"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'diamond':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <polygon points="50,12 86,50 50,88 14,50" fill={fill} stroke="#0F172A" strokeOpacity="0.25" strokeWidth="3" strokeLinejoin="round" />
        </svg>
      );

    case 'basket':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          {renderVolumeDefs(fill || '#FB8C00')}
          <path d="M24 44C28 20 72 20 76 44" stroke="#9A3412" strokeWidth="6" strokeLinecap="round" fill="none" />
          <path d="M16 44H84L76 82H24L16 44Z" fill={fill || '#FB8C00'} />
          <path d="M16 44H84L76 82H24L16 44Z" fill={`url(#shd-${uid})`} stroke="#9A3412" strokeWidth="2.5" strokeLinejoin="round" />
          <line x1="20" y1="58" x2="80" y2="58" stroke="white" strokeWidth="3.5" opacity="0.6" />
          <line x1="23" y1="70" x2="77" y2="70" stroke="white" strokeWidth="3.5" opacity="0.6" />
        </svg>
      );

    case 'cup':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          {renderVolumeDefs(fill || '#0EA5E9')}
          <path d="M70 42C83 42 85 62 70 64" stroke="#0369A1" strokeWidth="6" strokeLinecap="round" />
          <path d="M26 32H70V66C70 76 60 82 48 82C36 82 26 76 26 66V32Z" fill={fill || '#0EA5E9'} />
          <path d="M26 32H70V66C70 76 60 82 48 82C36 82 26 76 26 66V32Z" fill={`url(#shd-${uid})`} stroke="#0369A1" strokeWidth="2.5" />
          <ellipse cx="48" cy="32" rx="22" ry="5" fill="#BAE6FD" />
        </svg>
      );

    case 'book':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <rect x="13" y="23" width="74" height="58" rx="8" fill={fill || '#22C55E'} stroke="#15803D" strokeWidth="2.5" />
          <path d="M18 26C31 22 44 26 50 32C56 26 69 22 82 26V74C69 70 56 74 50 80C44 74 31 70 18 74V26Z" fill="#FFFFFF" stroke="#64748B" strokeWidth="2" />
          <path d="M50 32V80" stroke="#94A3B8" strokeWidth="2.5" />
        </svg>
      );

    case 'soundWave':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <path d="M22 40H38L58 24V76L38 60H22V40Z" fill="#0D9488" stroke="#115E59" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M68 38C74 44 74 56 68 62" stroke="#0EA5E9" strokeWidth="6" strokeLinecap="round" />
          <path d="M77 28C88 40 88 60 77 72" stroke="#38BDF8" strokeWidth="6" strokeLinecap="round" />
        </svg>
      );

    case 'cat':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          {renderVolumeDefs(fill || '#FB8C00')}
          <polygon points="24,42 28,17 44,32" fill={fill || '#FB8C00'} stroke="#C2410C" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="76,42 72,17 56,32" fill={fill || '#FB8C00'} stroke="#C2410C" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="50" cy="54" r="28" fill={fill || '#FB8C00'} />
          <circle cx="50" cy="54" r="28" fill={`url(#shd-${uid})`} stroke="#C2410C" strokeWidth="2.5" />
          <circle cx="40" cy="50" r="4.5" fill={strokeDark} />
          <circle cx="60" cy="50" r="4.5" fill={strokeDark} />
          <circle cx="38.5" cy="48.5" r="1.5" fill="white" />
          <circle cx="58.5" cy="48.5" r="1.5" fill="white" />
          <polygon points="46,58 54,58 50,63" fill="#FB7185" />
          <path d="M18 54H32M18 62H32M68 54H82M68 62H82" stroke={strokeDark} strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'dog':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          {renderVolumeDefs(fill || '#FB8C00')}
          <ellipse cx="22" cy="50" rx="10" ry="20" transform="rotate(14 22 50)" fill="#92400E" />
          <ellipse cx="78" cy="50" rx="10" ry="20" transform="rotate(-14 78 50)" fill="#92400E" />
          <circle cx="50" cy="52" r="27" fill={fill || '#FB8C00'} />
          <circle cx="50" cy="52" r="27" fill={`url(#shd-${uid})`} stroke="#9A3412" strokeWidth="2.5" />
          <circle cx="40" cy="48" r="4" fill={strokeDark} />
          <circle cx="60" cy="48" r="4" fill={strokeDark} />
          <ellipse cx="50" cy="60" rx="11" ry="8" fill="#FEF3C7" />
          <circle cx="50" cy="57" r="4" fill={strokeDark} />
        </svg>
      );

    case 'cow':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <path d="M28 30C20 22 22 14 28 16M72 30C80 22 78 14 72 16" stroke="#FDE68A" strokeWidth="6" strokeLinecap="round" />
          <circle cx="50" cy="50" r="28" fill="#FFFFFF" stroke="#475569" strokeWidth="2.5" />
          <circle cx="36" cy="38" r="9" fill="#334155" />
          <circle cx="40" cy="46" r="3.5" fill={strokeDark} />
          <circle cx="60" cy="46" r="3.5" fill={strokeDark} />
          <ellipse cx="50" cy="66" rx="20" ry="12" fill="#FDA4AF" stroke="#BE123C" strokeOpacity="0.4" strokeWidth="2.5" />
          <circle cx="43" cy="66" r="2.5" fill={strokeDark} />
          <circle cx="57" cy="66" r="2.5" fill={strokeDark} />
        </svg>
      );

    case 'duck':
    case 'chick':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <defs>
            <radialGradient id={`chk-${uid}`} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FEF9C3" />
              <stop offset="50%" stopColor="#FDE047" />
              <stop offset="100%" stopColor="#EAB308" />
            </radialGradient>
          </defs>
          <path d="M40 81V88M60 81V88" stroke="#EA580C" strokeWidth="5" strokeLinecap="round" />
          <circle cx="50" cy="55" r="27" fill={`url(#chk-${uid})`} stroke="#CA8A04" strokeWidth="2.5" />
          <ellipse cx="38" cy="40" rx="8" ry="4.5" transform="rotate(-24 38 40)" fill="white" opacity="0.65" />
          <circle cx="41" cy="47" r="4" fill={strokeDark} />
          <circle cx="59" cy="47" r="4" fill={strokeDark} />
          <circle cx="39.5" cy="45.5" r="1.4" fill="white" />
          <circle cx="57.5" cy="45.5" r="1.4" fill="white" />
          <polygon points="44,54 56,54 50,63" fill="#FB923C" stroke="#C2410C" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );

    case 'bird':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          {renderVolumeDefs(fill || '#0EA5E9')}
          <ellipse cx="48" cy="54" rx="26" ry="20" fill={fill || '#0EA5E9'} />
          <ellipse cx="48" cy="54" rx="26" ry="20" fill={`url(#shd-${uid})`} stroke="#0369A1" strokeWidth="2.5" />
          <circle cx="66" cy="42" r="14" fill={fill || '#0EA5E9'} stroke="#0369A1" strokeWidth="2.5" />
          <polygon points="78,40 90,44 78,48" fill="#FB923C" stroke="#C2410C" strokeWidth="2" />
          <circle cx="68" cy="39" r="3.2" fill={strokeDark} />
          <path d="M36 52C44 42 54 44 56 56" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2" />
        </svg>
      );

    case 'bunny':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <ellipse cx="38" cy="28" rx="8.5" ry="21" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2.5" />
          <ellipse cx="62" cy="28" rx="8.5" ry="21" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2.5" />
          <ellipse cx="38" cy="28" rx="4.5" ry="13" fill="#FDA4AF" />
          <ellipse cx="62" cy="28" rx="4.5" ry="13" fill="#FDA4AF" />
          <circle cx="50" cy="60" r="25" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2.5" />
          <circle cx="42" cy="56" r="4" fill={strokeDark} />
          <circle cx="58" cy="56" r="4" fill={strokeDark} />
          <circle cx="40.5" cy="54.5" r="1.4" fill="white" />
          <circle cx="56.5" cy="54.5" r="1.4" fill="white" />
          <polygon points="46,63 54,63 50,68" fill="#FB7185" />
        </svg>
      );

    case 'bear':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          {renderVolumeDefs(fill || '#B45309')}
          <circle cx="28" cy="30" r="11" fill={fill || '#B45309'} stroke="#78350F" strokeWidth="2.5" />
          <circle cx="72" cy="30" r="11" fill={fill || '#B45309'} stroke="#78350F" strokeWidth="2.5" />
          <circle cx="50" cy="54" r="28" fill={fill || '#B45309'} />
          <circle cx="50" cy="54" r="28" fill={`url(#shd-${uid})`} stroke="#78350F" strokeWidth="2.5" />
          <ellipse cx="50" cy="62" rx="13" ry="10" fill="#FDE68A" />
          <circle cx="40" cy="48" r="3.8" fill={strokeDark} />
          <circle cx="60" cy="48" r="3.8" fill={strokeDark} />
          <circle cx="50" cy="58" r="4.5" fill={strokeDark} />
        </svg>
      );

    case 'fox':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          {renderVolumeDefs('#FB8C00')}
          <polygon points="22,42 26,16 44,32" fill="#FB8C00" stroke="#9A3412" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="78,42 74,16 56,32" fill="#FB8C00" stroke="#9A3412" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="20,46 50,82 80,46 66,30 34,30" fill="#FB8C00" />
          <polygon points="20,46 50,82 80,46 66,30 34,30" fill={`url(#shd-${uid})`} stroke="#9A3412" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="40" cy="48" r="3.8" fill={strokeDark} />
          <circle cx="60" cy="48" r="3.8" fill={strokeDark} />
          <circle cx="50" cy="76" r="4.5" fill={strokeDark} />
        </svg>
      );

    case 'frog':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          {renderVolumeDefs('#22C55E')}
          <circle cx="34" cy="34" r="11" fill="#22C55E" stroke="#15803D" strokeWidth="2.5" />
          <circle cx="66" cy="34" r="11" fill="#22C55E" stroke="#15803D" strokeWidth="2.5" />
          <circle cx="34" cy="34" r="5.5" fill="white" />
          <circle cx="66" cy="34" r="5.5" fill="white" />
          <circle cx="34" cy="34" r="2.8" fill={strokeDark} />
          <circle cx="66" cy="34" r="2.8" fill={strokeDark} />
          <ellipse cx="50" cy="58" rx="30" ry="22" fill="#22C55E" />
          <ellipse cx="50" cy="58" rx="30" ry="22" fill={`url(#shd-${uid})`} stroke="#15803D" strokeWidth="2.5" />
          <path d="M36 60C44 68 56 68 64 60" stroke={strokeDark} strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'owl':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          {renderVolumeDefs(fill || '#8E44AD')}
          <ellipse cx="50" cy="54" rx="28" ry="30" fill={fill || '#8E44AD'} />
          <ellipse cx="50" cy="54" rx="28" ry="30" fill={`url(#shd-${uid})`} stroke="#581C87" strokeWidth="2.5" />
          <circle cx="39" cy="44" r="11.5" fill="white" stroke="#581C87" strokeWidth="2" />
          <circle cx="61" cy="44" r="11.5" fill="white" stroke="#581C87" strokeWidth="2" />
          <circle cx="39" cy="44" r="5" fill={strokeDark} />
          <circle cx="61" cy="44" r="5" fill={strokeDark} />
          <circle cx="37.5" cy="42.5" r="1.5" fill="white" />
          <circle cx="59.5" cy="42.5" r="1.5" fill="white" />
          <polygon points="46,52 54,52 50,61" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
        </svg>
      );

    case 'fish':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          {renderVolumeDefs(fill || '#0EA5E9')}
          <polygon points="26,50 10,32 10,68" fill={fill || '#0EA5E9'} stroke="#0369A1" strokeWidth="2.5" strokeLinejoin="round" />
          <ellipse cx="54" cy="50" rx="28" ry="20" fill={fill || '#0EA5E9'} />
          <ellipse cx="54" cy="50" rx="28" ry="20" fill={`url(#shd-${uid})`} stroke="#0369A1" strokeWidth="2.5" />
          <circle cx="68" cy="44" r="4.5" fill="white" />
          <circle cx="69" cy="44" r="2.2" fill={strokeDark} />
          <path d="M46 40C42 48 42 54 46 60" stroke="white" strokeWidth="3.5" strokeLinecap="round" opacity="0.7" />
        </svg>
      );

    case 'butterfly':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <ellipse cx="30" cy="40" rx="18" ry="15" fill={fill || '#0EA5E9'} stroke="#0369A1" strokeWidth="2.2" />
          <ellipse cx="70" cy="40" rx="18" ry="15" fill={fill || '#0EA5E9'} stroke="#0369A1" strokeWidth="2.2" />
          <ellipse cx="34" cy="64" rx="14" ry="12" fill="#38BDF8" stroke="#0369A1" strokeWidth="2.2" />
          <ellipse cx="66" cy="64" rx="14" ry="12" fill="#38BDF8" stroke="#0369A1" strokeWidth="2.2" />
          <rect x="46" y="28" width="8" height="48" rx="4" fill={strokeDark} />
        </svg>
      );

    case 'car':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          {renderVolumeDefs(fill || '#EF4444')}
          <path d="M24 50L34 30H66L76 50H24Z" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="14" y="48" width="72" height="24" rx="10" fill={fill || '#EF4444'} />
          <rect x="14" y="48" width="72" height="24" rx="10" fill={`url(#shd-${uid})`} stroke="#0F172A" strokeOpacity="0.25" strokeWidth="2.5" />
          <circle cx="32" cy="74" r="10.5" fill="#334155" stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="68" cy="74" r="10.5" fill="#334155" stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="32" cy="74" r="4.5" fill="#E2E8F0" />
          <circle cx="68" cy="74" r="4.5" fill="#E2E8F0" />
        </svg>
      );

    case 'house':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <polygon points="50,16 86,46 14,46" fill="#EF4444" stroke="#991B1B" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="22" y="46" width="56" height="38" rx="6" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" />
          <rect x="42" y="58" width="16" height="26" rx="3" fill={fill || '#1976D2'} stroke="#1E3A8A" strokeWidth="2" />
        </svg>
      );

    case 'battery':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          {renderVolumeDefs(fill || '#22C55E')}
          <rect x="40" y="14" width="20" height="8" rx="3" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />
          <rect x="28" y="22" width="44" height="64" rx="10" fill={fill || '#22C55E'} />
          <rect x="28" y="22" width="44" height="64" rx="10" fill={`url(#shd-${uid})`} stroke="#0F172A" strokeOpacity="0.25" strokeWidth="2.5" />
          <path d="M52 38L42 56H52L48 72L60 52H50L52 38Z" fill="#FDE047" />
        </svg>
      );

    case 'bulb':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <defs>
            <radialGradient id={`blb-${uid}`} cx="38%" cy="34%" r="68%">
              <stop offset="0%" stopColor="#FEF9C3" />
              <stop offset="55%" stopColor={fill || '#FDE047'} />
              <stop offset="100%" stopColor="#D97706" />
            </radialGradient>
          </defs>
          <circle cx="50" cy="42" r="25" fill={`url(#blb-${uid})`} stroke="#B45309" strokeWidth="2.5" />
          <rect x="38" y="66" width="24" height="14" rx="5" fill="#94A3B8" stroke="#475569" strokeWidth="2.5" />
          <path d="M44 44L50 34L56 44" stroke="white" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'robotMini':
    case 'robotHead':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <line x1="50" y1="14" x2="50" y2="26" stroke="#334155" strokeWidth="4" />
          <circle cx="50" cy="12" r="6" fill="#FDE047" stroke="#CA8A04" strokeWidth="2" />
          <rect x="20" y="26" width="60" height="52" rx="18" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.5" />
          <rect x="28" y="36" width="44" height="24" rx="10" fill="#0F172A" />
          <circle cx="40" cy="48" r="5" fill="#2DD4BF" />
          <circle cx="60" cy="48" r="5" fill="#2DD4BF" />
          <path d="M42 66H58" stroke="#14B8A6" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'robotBody':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <rect x="24" y="20" width="52" height="58" rx="14" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.5" />
          <circle cx="50" cy="49" r="13" fill={fill || '#14B8A6'} stroke="#0F766E" strokeWidth="2" />
          <polygon points="50,40 53,46 59,47 54,51 55,57 50,54 45,57 46,51 41,47 47,46" fill="#FDE047" />
        </svg>
      );

    case 'bridgeDeck':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <rect x="10" y="38" width="80" height="22" rx="6" fill={fill || '#FB8C00'} stroke="#9A3412" strokeWidth="2.5" />
          <line x1="26" y1="38" x2="26" y2="60" stroke="#9A3412" strokeWidth="2.5" />
          <line x1="50" y1="38" x2="50" y2="60" stroke="#9A3412" strokeWidth="2.5" />
          <line x1="74" y1="38" x2="74" y2="60" stroke="#9A3412" strokeWidth="2.5" />
        </svg>
      );

    case 'paw':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <circle cx="30" cy="34" r="8" fill={fill || '#B45309'} />
          <circle cx="44" cy="24" r="8" fill={fill || '#B45309'} />
          <circle cx="60" cy="24" r="8" fill={fill || '#B45309'} />
          <circle cx="72" cy="36" r="8" fill={fill || '#B45309'} />
          <ellipse cx="50" cy="60" rx="22" ry="18" fill={fill || '#B45309'} />
        </svg>
      );

    case 'recycle':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <rect x="24" y="28" width="52" height="58" rx="8" fill={fill || '#43A047'} stroke="#14532D" strokeWidth="2.5" />
          <rect x="18" y="20" width="64" height="12" rx="5" fill="#15803D" stroke="#14532D" strokeWidth="2" />
          <path d="M50 44L58 58H42L50 44Z" stroke="white" strokeWidth="3.5" strokeLinejoin="round" />
        </svg>
      );

    case 'bell':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <path d="M30 62C30 38 36 24 50 24C64 24 70 38 70 62L78 72H22L30 62Z" fill={fill || '#FACC15'} stroke="#B45309" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="50" cy="78" r="7" fill="#FB8C00" stroke="#B45309" strokeWidth="2" />
        </svg>
      );

    case 'number1':
    case 'number2':
    case 'number3':
    case 'number4':
    case 'number5':
    case 'number6': {
      const digit = name.replace('number', '');
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          {renderVolumeDefs(fill || '#8E44AD')}
          <rect x="14" y="14" width="72" height="72" rx="22" fill={fill || '#8E44AD'} />
          <rect x="14" y="14" width="72" height="72" rx="22" fill={`url(#shd-${uid})`} stroke="white" strokeWidth="3" />
          <text
            x="50"
            y="66"
            textAnchor="middle"
            fill="white"
            fontSize="48"
            fontWeight="800"
            fontFamily="Rubik, sans-serif"
          >
            {digit}
          </text>
        </svg>
      );
    }

    case 'chest':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <path d="M18 42C18 28 30 22 50 22C70 22 82 28 82 42V76C82 80 78 84 74 84H26C22 84 18 80 18 76V42Z" fill={fill || '#B45309'} stroke="#78350F" strokeWidth="2.5" />
          <line x1="18" y1="48" x2="82" y2="48" stroke="#FACC15" strokeWidth="6" />
          <rect x="43" y="42" width="14" height="16" rx="4" fill="#FDE047" stroke="#B45309" strokeWidth="2" />
          <circle cx="50" cy="49" r="3" fill={strokeDark} />
        </svg>
      );

    case 'magnifier':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <line x1="60" y1="60" x2="84" y2="84" stroke="#B45309" strokeWidth="11" strokeLinecap="round" />
          <circle cx="44" cy="44" r="24" fill="#E0F2FE" stroke={fill || '#0284C7'} strokeWidth="6" />
          <path d="M32 34C36 28 42 26 48 28" stroke="white" strokeWidth="4.5" strokeLinecap="round" />
        </svg>
      );

    case 'robotArm':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <rect x="26" y="18" width="22" height="50" rx="10" fill={fill || '#14B8A6'} stroke="#0F766E" strokeWidth="2.5" />
          <circle cx="37" cy="24" r="7" fill="#FFFFFF" stroke="#0F766E" strokeWidth="2" />
          <path d="M26 68C22 76 26 84 36 84M48 68C52 76 48 84 38 84" stroke="#334155" strokeWidth="4.5" strokeLinecap="round" />
        </svg>
      );

    case 'robotWheel':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <circle cx="50" cy="50" r="34" fill="#334155" stroke="#0F172A" strokeWidth="3" />
          <circle cx="50" cy="50" r="18" fill={fill || '#38BDF8'} stroke="#0284C7" strokeWidth="2.5" />
          <circle cx="50" cy="50" r="7" fill="#FFFFFF" />
        </svg>
      );

    case 'robotAntenna':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <rect x="34" y="66" width="32" height="16" rx="6" fill="#0EA5E9" stroke="#0369A1" strokeWidth="2.5" />
          <line x1="50" y1="66" x2="50" y2="30" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
          <circle cx="50" cy="24" r="14" fill={fill || '#FACC15'} stroke="#B45309" strokeWidth="2.5" />
          <circle cx="45" cy="20" r="4" fill="white" opacity="0.7" />
        </svg>
      );

    case 'rectangle':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          {renderVolumeDefs(fill || '#0EA5E9')}
          <rect x="12" y="28" width="76" height="44" rx="10" fill={fill || '#0EA5E9'} />
          <rect x="12" y="28" width="76" height="44" rx="10" fill={`url(#shd-${uid})`} stroke="#0F172A" strokeOpacity="0.25" strokeWidth="2.5" />
        </svg>
      );

    case 'rectangleOutline':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none">
          <rect x="12" y="28" width="76" height="44" rx="10" fill="none" stroke={color || '#64748B'} strokeWidth="5" strokeDasharray="8 6" />
        </svg>
      );

    case 'diamondOutline':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none">
          <polygon points="50,12 86,50 50,88 14,50" fill="none" stroke={color || '#64748B'} strokeWidth="5" strokeDasharray="8 6" strokeLinejoin="round" />
        </svg>
      );

    case 'bottle':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <rect x="42" y="14" width="16" height="10" rx="3" fill="#0284C7" stroke="#0369A1" strokeWidth="2" />
          <path d="M36 28H64L68 42V80C68 84 64 88 60 88H40C36 88 32 84 32 80V42L36 28Z" fill={fill || '#BAE6FD'} stroke="#0284C7" strokeWidth="2.5" />
          <rect x="34" y="50" width="32" height="16" fill="#38BDF8" opacity="0.65" />
        </svg>
      );

    case 'rainbowBand':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <path d="M14 68A36 36 0 0 1 86 68" stroke={fill || '#E53935'} strokeWidth="18" strokeLinecap="round" />
          <path d="M14 68A36 36 0 0 1 86 68" stroke="white" strokeWidth="4" strokeLinecap="round" opacity="0.45" />
        </svg>
      );

    case 'willowTree':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          {renderVolumeDefs('#16A34A')}
          <ellipse cx="50" cy="90" rx="28" ry="5.5" fill="#0F172A" opacity="0.16" />
          {/* Trunk & branches */}
          <path d="M43 88C44 74 45 64 44 52H56C55 64 56 74 57 88H43Z" fill="#92400E" stroke="#78350F" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M48 64L34 50M52 62L66 49" stroke="#78350F" strokeWidth="4.5" strokeLinecap="round" />
          {/* Lush layered 3D green canopy */}
          <circle cx="29" cy="46" r="18" fill="#15803D" />
          <circle cx="71" cy="46" r="18" fill="#15803D" />
          <circle cx="36" cy="34" r="20" fill="#22C55E" />
          <circle cx="64" cy="34" r="20" fill="#22C55E" />
          <circle cx="50" cy="44" r="24" fill="#16A34A" />
          <circle cx="50" cy="27" r="20" fill="#4ADE80" />
          <circle cx="50" cy="39" r="27" fill={`url(#shd-${uid})`} stroke="#14532D" strokeOpacity="0.28" strokeWidth="2.5" />
          {/* Glossy highlights & tiny leaf sparkles */}
          <ellipse cx="42" cy="21" rx="9" ry="5" transform="rotate(-18 42 21)" fill="white" opacity="0.55" />
          <ellipse cx="28" cy="34" rx="5" ry="3" transform="rotate(-24 28 34)" fill="white" opacity="0.4" />
        </svg>
      );

    case 'colorfulFlower':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <ellipse cx="50" cy="91" rx="18" ry="4.5" fill="#0F172A" opacity="0.14" />
          {/* Green stem & glossy leaves */}
          <path d="M50 48V89" stroke="#16A34A" strokeWidth="7" strokeLinecap="round" />
          <path d="M50 75C34 73 27 64 30 58C38 58 47 64 50 75Z" fill="#22C55E" stroke="#15803D" strokeWidth="2" />
          <path d="M50 69C66 67 73 58 70 52C62 52 53 58 50 69Z" fill="#4ADE80" stroke="#15803D" strokeWidth="2" />
          {/* Colorful Pixar 3D Rainbow Petals */}
          {[
            { deg: 0, color: '#EC4899', rim: '#BE185D' },
            { deg: 60, color: '#FB923C', rim: '#C2410C' },
            { deg: 120, color: '#FACC15', rim: '#CA8A04' },
            { deg: 180, color: '#38BDF8', rim: '#0284C7' },
            { deg: 240, color: '#A855F7', rim: '#7E22CE' },
            { deg: 300, color: '#F43F5E', rim: '#BE123C' },
          ].map((p) => (
            <g key={p.deg} transform={`rotate(${p.deg} 50 38)`}>
              <ellipse cx="50" cy="19" rx="11.5" ry="13.5" fill={p.color} stroke={p.rim} strokeWidth="2" />
              <ellipse cx="47" cy="14" rx="4.5" ry="3" fill="white" opacity="0.55" />
            </g>
          ))}
          {/* Sunny golden center */}
          <circle cx="50" cy="38" r="12.5" fill="#FDE047" stroke="#D97706" strokeWidth="2.5" />
          <ellipse cx="46" cy="33" rx="4.5" ry="2.5" transform="rotate(-24 46 33)" fill="white" opacity="0.72" />
          <circle cx="46" cy="38" r="1.8" fill={strokeDark} />
          <circle cx="54" cy="38" r="1.8" fill={strokeDark} />
          <path d="M46 42C48 45 52 45 54 42" stroke={strokeDark} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'freshLeaf':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <defs>
            <linearGradient id={`flf-${uid}`} x1="15%" y1="15%" x2="85%" y2="85%">
              <stop offset="0%" stopColor="#86EFAC" />
              <stop offset="45%" stopColor="#22C55E" />
              <stop offset="100%" stopColor="#15803D" />
            </linearGradient>
          </defs>
          <ellipse cx="52" cy="89" rx="22" ry="4.5" fill="#0F172A" opacity="0.14" />
          <path d="M22 77C20 38 46 16 84 18C82 57 58 81 22 77Z" fill={`url(#flf-${uid})`} stroke="#14532D" strokeWidth="2.8" strokeLinejoin="round" />
          {/* Central vein & branches */}
          <path d="M16 84C30 68 50 48 70 30" stroke="#14532D" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M38 61L35 45M50 49L47 34M46 54L62 56M58 42L72 44" stroke="#DCFCE7" strokeWidth="2.8" strokeLinecap="round" opacity="0.82" />
          {/* Glossy specular & sparkling dewdrop */}
          <ellipse cx="42" cy="36" rx="11" ry="4.5" transform="rotate(-38 42 36)" fill="white" opacity="0.52" />
          <circle cx="66" cy="30" r="5" fill="#BAE6FD" stroke="white" strokeWidth="1.8" />
          <circle cx="64.5" cy="28.5" r="1.5" fill="white" />
        </svg>
      );

    case 'toyCar':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <defs>
            <linearGradient id={`tcr-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FF6B6B" />
              <stop offset="45%" stopColor="#EF4444" />
              <stop offset="100%" stopColor="#B91C1C" />
            </linearGradient>
          </defs>
          <ellipse cx="50" cy="85" rx="36" ry="6" fill="#0F172A" opacity="0.2" />
          {/* Rounded Pixar Toy Car Roof & Windows */}
          <path d="M24 50C27 32 34 25 46 25H58C68 25 74 34 77 50H24Z" fill={`url(#tcr-${uid})`} stroke="#991B1B" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M30 47L36 31H50V47H30Z" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2" strokeLinejoin="round" />
          <path d="M54 31H63L71 47H54V31Z" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2" strokeLinejoin="round" />
          <path d="M34 36L42 33" stroke="white" strokeWidth="2.5" strokeLinecap="round" opacity="0.85" />
          {/* Glossy Red Body */}
          <rect x="12" y="47" width="76" height="26" rx="12" fill={`url(#tcr-${uid})`} stroke="#991B1B" strokeWidth="2.5" />
          <ellipse cx="48" cy="53" rx="26" ry="3.5" fill="white" opacity="0.45" />
          {/* Cheerful Headlight & Taillight */}
          <circle cx="83" cy="58" r="5" fill="#FEF08A" stroke="#CA8A04" strokeWidth="2" />
          <rect x="13" y="55" width="6" height="8" rx="3" fill="#FCA5A5" />
          {/* Chunky Chrome Wheels */}
          <circle cx="31" cy="73" r="12" fill="#1E293B" stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="69" cy="73" r="12" fill="#1E293B" stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="31" cy="73" r="6" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.5" />
          <circle cx="69" cy="73" r="6" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.5" />
          <circle cx="31" cy="73" r="2.2" fill="#38BDF8" />
          <circle cx="69" cy="73" r="2.2" fill="#38BDF8" />
        </svg>
      );

    case 'magnet':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <ellipse cx="50" cy="90" rx="26" ry="5" fill="#0F172A" opacity="0.16" />
          {/* Classic Red Horseshoe Magnet with Silver Tips */}
          <path
            d="M28 24V54C28 68 38 78 50 78C62 78 72 68 72 54V24"
            fill="none"
            stroke="#EF4444"
            strokeWidth="18"
            strokeLinecap="butt"
          />
          <path
            d="M28 24V54C28 68 38 78 50 78C62 78 72 68 72 54V24"
            fill="none"
            stroke="#FCA5A5"
            strokeWidth="5"
            strokeLinecap="round"
            opacity="0.6"
          />
          {/* Blue right pole accent for clear visual polarity */}
          <path
            d="M50 78C62 78 72 68 72 54V34"
            fill="none"
            stroke="#2563EB"
            strokeWidth="18"
            strokeLinecap="butt"
          />
          <path
            d="M50 78C62 78 72 68 72 54V34"
            fill="none"
            stroke="#93C5FD"
            strokeWidth="4.5"
            strokeLinecap="round"
            opacity="0.55"
          />
          {/* Metallic Silver Pole Tips */}
          <rect x="18" y="14" width="20" height="15" rx="4" fill="#E2E8F0" stroke="#475569" strokeWidth="2.5" />
          <rect x="62" y="14" width="20" height="15" rx="4" fill="#E2E8F0" stroke="#475569" strokeWidth="2.5" />
          {/* Attraction Spark Arcs */}
          <path d="M44 16Q50 10 56 16" stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M41 24Q50 18 59 24" stroke="#0EA5E9" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'magnifyingGlass':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <defs>
            <radialGradient id={`mgl-${uid}`} cx="35%" cy="32%" r="70%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#BAE6FD" stopOpacity="0.78" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.88" />
            </radialGradient>
          </defs>
          {/* Warm Wooden/Amber Ergonomic Handle */}
          <path d="M58 58L82 82" stroke="#9A3412" strokeWidth="14" strokeLinecap="round" />
          <path d="M58 58L82 82" stroke="#F59E0B" strokeWidth="9" strokeLinecap="round" />
          <path d="M63 63L77 77" stroke="#FEF3C7" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
          {/* Outer Rim & Collar */}
          <circle cx="42" cy="42" r="27" fill={`url(#mgl-${uid})`} stroke="#0284C7" strokeWidth="7" />
          <circle cx="42" cy="42" r="27" fill="none" stroke="#FDE047" strokeWidth="2" opacity="0.65" />
          {/* Lens Glare */}
          <path d="M27 32C31 24 39 21 47 23" stroke="white" strokeWidth="5" strokeLinecap="round" opacity="0.9" />
          <circle cx="53" cy="52" r="3" fill="white" opacity="0.75" />
        </svg>
      );

    case 'wateringCan':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <defs>
            <linearGradient id={`wcn-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="55%" stopColor="#0EA5E9" />
              <stop offset="100%" stopColor="#0369A1" />
            </linearGradient>
          </defs>
          <ellipse cx="52" cy="88" rx="28" ry="5" fill="#0F172A" opacity="0.16" />
          {/* Curved Top Handle */}
          <path d="M36 38C20 34 14 54 26 68" fill="none" stroke="#0284C7" strokeWidth="7" strokeLinecap="round" />
          <path d="M36 36C36 20 66 20 66 36" fill="none" stroke="#0369A1" strokeWidth="7" strokeLinecap="round" />
          {/* Spout & Golden Sprinkler Rose */}
          <path d="M66 64L85 38" stroke="#0284C7" strokeWidth="9" strokeLinecap="round" />
          <ellipse cx="87" cy="36" rx="5.5" ry="8" transform="rotate(-40 87 36)" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
          {/* Main Can Body */}
          <rect x="28" y="38" width="44" height="42" rx="12" fill={`url(#wcn-${uid})`} stroke="#075985" strokeWidth="2.5" />
          <ellipse cx="50" cy="38" rx="18" ry="5" fill="#BAE6FD" stroke="#075985" strokeWidth="2" />
          {/* Cute Flower Emblem & Gloss */}
          <circle cx="50" cy="60" r="8" fill="#FEF08A" stroke="#D97706" strokeWidth="2" />
          <ellipse cx="38" cy="49" rx="5" ry="9" fill="white" opacity="0.45" />
          {/* Water drops */}
          <circle cx="91" cy="49" r="3" fill="#38BDF8" />
          <circle cx="86" cy="54" r="2.5" fill="#38BDF8" />
        </svg>
      );

    case 'thermometer':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <ellipse cx="50" cy="91" rx="18" ry="4.5" fill="#0F172A" opacity="0.15" />
          {/* White Glass Body */}
          <rect x="38" y="10" width="24" height="62" rx="12" fill="#FFFFFF" stroke="#0284C7" strokeWidth="3" />
          <circle cx="50" cy="74" r="16" fill="#FFFFFF" stroke="#0284C7" strokeWidth="3" />
          {/* Bright Red Mercury Bulb & Rising Column */}
          <circle cx="50" cy="74" r="11" fill="#EF4444" />
          <rect x="45.5" y="25" width="9" height="46" rx="4.5" fill="#EF4444" />
          {/* Glossy Reflection */}
          <ellipse cx="45" cy="70" rx="3.5" ry="5" fill="#FCA5A5" opacity="0.8" />
          <line x1="43" y1="20" x2="43" y2="54" stroke="white" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
          {/* Crisp Measurement Ticks */}
          <line x1="56" y1="24" x2="64" y2="24" stroke="#0F172A" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="56" y1="33" x2="62" y2="33" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="56" y1="42" x2="64" y2="42" stroke="#0F172A" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="56" y1="51" x2="62" y2="51" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'microscope':
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          <defs>
            <linearGradient id={`mcs-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="55%" stopColor="#E0F2FE" />
              <stop offset="100%" stopColor="#38BDF8" />
            </linearGradient>
          </defs>
          {/* Sturdy Blue Base */}
          <rect x="18" y="78" width="64" height="12" rx="6" fill="#0284C7" stroke="#075985" strokeWidth="2.5" />
          {/* Curved C-Arm */}
          <path d="M62 78C76 70 78 36 58 26" fill="none" stroke="#F59E0B" strokeWidth="10" strokeLinecap="round" />
          <circle cx="68" cy="48" r="6" fill="#FDE047" stroke="#B45309" strokeWidth="2" />
          {/* Specimen Stage & Cyan Glowing Slide */}
          <rect x="26" y="60" width="38" height="7" rx="3.5" fill="#1E293B" />
          <rect x="33" y="55" width="22" height="5" rx="2.5" fill="#22D3EE" />
          {/* Angled White & Gold Optical Tube */}
          <g transform="rotate(-24 44 36)">
            <rect x="35" y="13" width="18" height="40" rx="5" fill={`url(#mcs-${uid})`} stroke="#0284C7" strokeWidth="2.5" />
            <rect x="33" y="8" width="22" height="9" rx="4" fill="#F59E0B" stroke="#B45309" strokeWidth="2" />
            <rect x="38" y="52" width="12" height="9" rx="3" fill="#0EA5E9" stroke="#075985" strokeWidth="2" />
          </g>
        </svg>
      );

    default:
      return (
        <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" fill="none" style={svgStyle}>
          {renderVolumeDefs(fill)}
          <circle cx="50" cy="50" r="34" fill={fill} />
          <circle cx="50" cy="50" r="34" fill={`url(#shd-${uid})`} stroke="#0F172A" strokeOpacity="0.25" strokeWidth="2.5" />
        </svg>
      );
  }
};

export const KazakhIllustration: React.FC<IllustrationProps> = ({
  name,
  color,
  sizePx = 88,
  count = 1,
  className = '',
}) => {
  if (count <= 1) {
    return (
      <div className={`inline-flex items-center justify-center ${className}`}>
        <SingleSvg name={name} color={color} sizePx={sizePx} />
      </div>
    );
  }

  const itemSize = count >= 4 ? Math.round(sizePx * 0.44) : Math.round(sizePx * 0.5);
  return (
    <div
      className={`inline-flex flex-wrap items-center justify-center gap-1.5 ${className}`}
      style={{ maxWidth: sizePx * 1.4 }}
    >
      {Array.from({ length: count }).map((_, idx) => (
        <SingleSvg key={idx} name={name} color={color} sizePx={itemSize} />
      ))}
    </div>
  );
};
