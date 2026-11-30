import React from 'react';

interface AnswerBurst3DProps {
  active: boolean;
}

const CONFETTI_SPECS = [
  { tx: '-72px', ty: '-68px', rot: '-140deg', color: '#FACC15', shape: 'star' },
  { tx: '68px', ty: '-74px', rot: '160deg', color: '#38BDF8', shape: 'dot' },
  { tx: '-96px', ty: '-18px', rot: '-90deg', color: '#F472B6', shape: 'dot' },
  { tx: '92px', ty: '-24px', rot: '120deg', color: '#34D399', shape: 'star' },
  { tx: '-42px', ty: '-94px', rot: '200deg', color: '#FB923C', shape: 'dot' },
  { tx: '40px', ty: '-92px', rot: '-180deg', color: '#A855F7', shape: 'star' },
  { tx: '0px', ty: '-105px', rot: '90deg', color: '#FDE047', shape: 'star' },
  { tx: '-55px', ty: '28px', rot: '-120deg', color: '#22D3EE', shape: 'dot' },
  { tx: '58px', ty: '26px', rot: '140deg', color: '#FB7185', shape: 'dot' },
];

export const AnswerBurst3D: React.FC<AnswerBurst3DProps> = ({ active }) => {
  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none overflow-visible flex items-center justify-center z-30"
    >
      {CONFETTI_SPECS.map((c, idx) => (
        <span
          key={idx}
          className="animate-confetti-piece absolute"
          style={
            {
              '--tx': c.tx,
              '--ty': c.ty,
              '--rot': c.rot,
            } as React.CSSProperties
          }
        >
          {c.shape === 'star' ? (
            <svg width="20" height="20" viewBox="0 0 24 24">
              <path
                d="M12 1L14.8 9.2L23 12L14.8 14.8L12 23L9.2 14.8L1 12L9.2 9.2Z"
                fill={c.color}
              />
            </svg>
          ) : (
            <span
              className="block w-3.5 h-3.5 rounded-full shadow-sm"
              style={{ backgroundColor: c.color }}
            />
          )}
        </span>
      ))}
    </div>
  );
};
