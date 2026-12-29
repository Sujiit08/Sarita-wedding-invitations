import React from 'react';

interface PetalSpec {
  x: string;
  size: string;
  period: string;
  phase: string;
  drift: string;
  kind: 'rose' | 'marigold' | 'leaf';
}

const PETALS: PetalSpec[] = [
  { x: '4%', size: '14px', period: '14s', phase: '-2s', drift: '22px', kind: 'rose' },
  { x: '11%', size: '11px', period: '17s', phase: '-9s', drift: '-18px', kind: 'marigold' },
  { x: '8%', size: '12px', period: '19s', phase: '-13s', drift: '26px', kind: 'leaf' },
  { x: '86%', size: '14px', period: '15s', phase: '-4s', drift: '-24px', kind: 'rose' },
  { x: '92%', size: '12px', period: '18s', phase: '-11s', drift: '-16px', kind: 'marigold' },
  { x: '89%', size: '12px', period: '20s', phase: '-6s', drift: '18px', kind: 'leaf' },
  { x: '16%', size: '10px', period: '22s', phase: '-15s', drift: '20px', kind: 'rose' },
  { x: '80%', size: '10px', period: '21s', phase: '-8s', drift: '-22px', kind: 'marigold' },
];

export function FallingGarden() {
  return (
    <div className="falling-garden" aria-hidden="true">
      {PETALS.map((p, idx) => (
        <span
          key={idx}
          className="fall-path"
          style={
            {
              '--x': p.x,
              '--size': p.size,
              '--period': p.period,
              '--phase': p.phase,
              '--drift': p.drift,
            } as React.CSSProperties
          }
        >
          <span className="falling-piece">
            {p.kind === 'rose' && (
              <svg viewBox="0 0 24 24" className="w-full h-full block">
                <path
                  d="M12 3 C18 6 21 12 16 18 C12 22 6 20 5 14 C4 8 8 4 12 3Z"
                  fill="#d96b4a"
                  opacity="0.88"
                />
                <path d="M12 5 C15 8 15 13 11 17" fill="none" stroke="#f7b295" strokeWidth="1" opacity="0.7" />
              </svg>
            )}
            {p.kind === 'marigold' && (
              <svg viewBox="0 0 24 24" className="w-full h-full block">
                <circle cx="12" cy="12" r="8" fill="#ea9528" opacity="0.9" />
                <circle cx="12" cy="12" r="4.5" fill="#f7c84d" opacity="0.9" />
              </svg>
            )}
            {p.kind === 'leaf' && (
              <svg viewBox="0 0 24 24" className="w-full h-full block">
                <path
                  d="M4 18 C8 8 16 4 21 5 C18 14 12 20 4 18Z"
                  fill="#7b9154"
                  opacity="0.82"
                />
              </svg>
            )}
          </span>
        </span>
      ))}
    </div>
  );
}
