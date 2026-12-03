/* Icônes au trait fin (pas de clipart) : le trait se dessine, puis l'icône flotte doucement. */
import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { C, EXPO_OUT, SOFT } from '../theme';

export type IconName = 'heart' | 'calendar' | 'clock' | 'pin' | 'tag' | 'whisk';

const SHAPES: Record<IconName, React.ReactNode> = {
  heart: <path pathLength={1} d="M12 20.3s-7.4-4.5-9.2-9.1C1.5 7.9 3.4 4.6 6.8 4.6c2.1 0 3.6 1.2 5.2 3.2 1.6-2 3.1-3.2 5.2-3.2 3.4 0 5.3 3.3 4 6.6-1.8 4.6-9.2 9.1-9.2 9.1z" />,
  calendar: <>
    <rect pathLength={1} x="3" y="5" width="18" height="16" rx="2.2" />
    <path pathLength={1} d="M3 10h18" /><path pathLength={1} d="M8 3v4" /><path pathLength={1} d="M16 3v4" />
  </>,
  clock: <><circle pathLength={1} cx="12" cy="12" r="9" /><path pathLength={1} d="M12 7v5l3.4 2.1" /></>,
  pin: <><path pathLength={1} d="M12 21.2s-6.6-6.1-6.6-11.3A6.6 6.6 0 0 1 12 3.3a6.6 6.6 0 0 1 6.6 6.6c0 5.2-6.6 11.3-6.6 11.3z" /><circle pathLength={1} cx="12" cy="9.9" r="2.4" /></>,
  tag: <><path pathLength={1} d="M3.2 11.6V4.2a1 1 0 0 1 1-1h7.4l9.2 9.2a1 1 0 0 1 0 1.4l-7 7a1 1 0 0 1-1.4 0z" /><circle pathLength={1} cx="7.9" cy="7.9" r="1.5" /></>,
  whisk: <><path pathLength={1} d="M12 21.5v-6.2" /><path pathLength={1} d="M12 15.3c-3.2 0-4.6-3.6-4.6-6.7S9.2 2.5 12 2.5s4.6 3 4.6 6.1-1.4 6.7-4.6 6.7z" /><path pathLength={1} d="M12 15.3c-1.3 0-1.9-3.4-1.9-6.5s.8-6.3 1.9-6.3 1.9 3.2 1.9 6.3-.6 6.5-1.9 6.5z" /></>,
};

export const LineIcon: React.FC<{
  name: IconName; y: number; size?: number; start: number; exit?: number; color?: string; stroke?: number; beat?: boolean;
}> = ({ name, y, size = 110, start, exit, color = C.orange, stroke = 1.15, beat }) => {
  const f = useCurrentFrame();
  const draw = SOFT(interpolate(f, [start, start + 34], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const out = exit === undefined ? 0 : EXPO_OUT(interpolate(f, [exit, exit + 16], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const float = Math.sin(((f - start) / 90) * Math.PI) * 6;
  // battement doux (deux pulsations par seconde et demie), seulement une fois le trait dessiné
  const pulse = beat ? 1 + 0.05 * Math.max(0, Math.sin(((f - start) / 45) * Math.PI)) ** 6 * draw : 1;
  return (
    <div style={{
      position: 'absolute', left: (1080 - size) / 2, top: y, width: size, height: size,
      opacity: Math.min(1, draw * 3) * (1 - out), transform: `translateY(${float - out * 20}px) scale(${pulse})`,
      filter: `drop-shadow(0 0 18px ${color}55)`,
    }}>
      <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
        <g style={{ strokeDasharray: 1, strokeDashoffset: 1 - draw }}>
          {SHAPES[name]}
        </g>
      </svg>
    </div>
  );
};
