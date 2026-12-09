/* Particules : confettis orange, explosion de craie, poussière dans la lumière, gouttes de sueur, fumée.
   Tout est déterministe (random(seed) de Remotion) : chaque image se calcule seule, sans état. */
import React from 'react';
import { AbsoluteFill, Img, random, staticFile, useCurrentFrame } from 'remotion';
import { C, H, W } from '../theme';

const mix = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const rgb = (c: number[]) => `rgb(${c[0]},${c[1]},${c[2]})`;

/** Confettis orange qui tombent devant la caméra (coordonnées vidéo), lâchés à `at`. */
export const Confetti: React.FC<{ at: number; count?: number; seed?: string }> = ({ at, count = 120, seed = 'cf' }) => {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < 0) return null;
  const pieces = [];
  for (let i = 0; i < count; i++) {
    const r = (k: string) => random(`${seed}-${i}-${k}`);
    const near = r('near') < 0.14; // quelques morceaux tout près de l'objectif : gros et flous
    const size = near ? 40 + r('s') * 26 : 13 + r('s') * 15;
    const speed = (near ? 9 : 3.6) + r('v') * (near ? 6 : 3.4);
    // une partie est déjà dans le cadre au moment du « clac », le reste arrive d'en haut
    const y0 = r('in') < 0.45 ? -50 + r('y') * (H * 0.55) : -80 - r('y') * 1500;
    const kick = 6 + r('k') * 10; // éjection vers le bas au départ, freinée par l'air
    const y = y0 + speed * t + kick * 14 * (1 - Math.exp(-t / 14));
    if (y > H + 80) continue;
    const swayA = 18 + r('sa') * 46;
    const swayW = 0.05 + r('sw') * 0.07;
    const x = -40 + r('x') * (W + 80) + swayA * Math.sin(t * swayW + r('p') * 6.28) + (r('dx') - 0.5) * t * 0.8;
    const flipV = 0.12 + r('fl') * 0.22;
    const ang = t * flipV + r('a0') * 6.28;
    const tilt = Math.abs(Math.cos(ang));
    const rz = r('rz') * 360 + t * (r('rs') - 0.5) * 6;
    const col = rgb(mix([150, 52, 8], r('c') < 0.82 ? [255, 122, 36] : [255, 196, 120], 0.35 + 0.65 * tilt));
    pieces.push(
      <div
        key={i}
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: size,
          height: size * 0.58,
          backgroundColor: col,
          transform: `translate(${x}px, ${y}px) rotate(${rz}deg) scaleY(${0.15 + 0.85 * tilt})`,
          filter: near ? `blur(${3 + r('b') * 4}px)` : undefined,
          opacity: near ? 0.85 : 1,
          boxShadow: near ? undefined : '0 0 6px rgba(255,110,20,0.35)',
        }}
      />,
    );
  }
  return <AbsoluteFill style={{ pointerEvents: 'none' }}>{pieces}</AbsoluteFill>;
};

/** Explosion de craie depuis un point d'impact (coordonnées image), éjection autour de `dir` (degrés). */
export const ChalkBurst: React.FC<{
  at: number; x: number; y: number; dir?: number; spread?: number; count?: number; power?: number; seed?: string;
}> = ({ at, x, y, dir = 180, spread = 150, count = 150, power = 1, seed = 'ch' }) => {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < 0 || t > 160) return null;
  const items = [];
  // nuages : grosses bouffées douces qui gonflent et se dissipent
  for (let i = 0; i < 9; i++) {
    const r = (k: string) => random(`${seed}-cl-${i}-${k}`);
    const a = ((dir + (r('a') - 0.5) * spread * 0.8) * Math.PI) / 180;
    const d = (60 + r('d') * 240) * power * (1 - Math.exp(-t / 16));
    const s = (120 + r('s') * 200) * power * (0.35 + 0.9 * (1 - Math.exp(-t / 22)));
    const op = 0.4 * Math.exp(-t / (40 + r('l') * 35)) * Math.min(1, t / 2);
    items.push(
      <div
        key={`c${i}`}
        style={{
          position: 'absolute',
          left: x + Math.cos(a) * d - s,
          top: y + Math.sin(a) * d - s - t * 0.4,
          width: s * 2,
          height: s * 2,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(238,232,222,0.9) 0%, rgba(238,232,222,0.35) 40%, rgba(238,232,222,0) 70%)',
          opacity: op,
          filter: 'blur(10px)',
        }}
      />,
    );
  }
  // grains : éclats rapides freinés par l'air, légère chute
  for (let i = 0; i < count; i++) {
    const r = (k: string) => random(`${seed}-${i}-${k}`);
    const a = ((dir + (r('a') - 0.5) * spread) * Math.PI) / 180;
    const v = (6 + Math.pow(r('v'), 1.6) * 34) * power;
    const tau = 9 + r('t') * 14;
    const travel = v * tau * (1 - Math.exp(-t / tau));
    const px = x + Math.cos(a) * travel;
    const py = y + Math.sin(a) * travel + 0.03 * t * t * (0.4 + r('g'));
    const life = 40 + r('l') * 80;
    if (t > life) continue;
    const op = Math.pow(1 - t / life, 1.4) * (0.55 + 0.45 * r('o'));
    const s = 3 + r('s') * 7;
    const vel = (v * Math.exp(-t / tau)) / 2; // étirement dans le sens du mouvement tant que ça va vite
    items.push(
      <div
        key={i}
        style={{
          position: 'absolute',
          left: px,
          top: py,
          width: s + vel,
          height: s,
          borderRadius: s,
          backgroundColor: 'rgba(242,238,230,1)',
          opacity: op,
          transform: `rotate(${(Math.atan2(Math.sin(a) * v, Math.cos(a) * v) * 180) / Math.PI}deg)`,
          filter: s > 8 ? 'blur(1.5px)' : undefined,
        }}
      />,
    );
  }
  return <>{items}</>;
};

/** Gouttes de sueur projetées (coordonnées image). */
export const Sweat: React.FC<{ at: number; x: number; y: number; dir?: number; count?: number; seed?: string }> = ({
  at, x, y, dir = -10, count = 16, seed = 'sw',
}) => {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < 0 || t > 50) return null;
  const items = [];
  for (let i = 0; i < count; i++) {
    const r = (k: string) => random(`${seed}-${i}-${k}`);
    const a = ((dir + (r('a') - 0.5) * 70) * Math.PI) / 180;
    const v = 14 + r('v') * 22;
    const px = x + (r('ox') - 0.5) * 160 + Math.cos(a) * v * t;
    const py = y + (r('oy') - 0.5) * 120 + Math.sin(a) * v * t + 0.45 * t * t;
    const s = 4 + r('s') * 6;
    items.push(
      <div
        key={i}
        style={{
          position: 'absolute',
          left: px,
          top: py,
          width: s * 3.2,
          height: s,
          borderRadius: s,
          background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,250,240,0.95))',
          transform: `rotate(${(Math.atan2(Math.sin(a) * v + 0.9 * t, Math.cos(a) * v) * 180) / Math.PI}deg)`,
          opacity: Math.max(0, 1 - t / 40),
          boxShadow: '0 0 6px rgba(255,255,255,0.5)',
        }}
      />,
    );
  }
  return <>{items}</>;
};

/** Poussière qui flotte dans la lumière (coordonnées du conteneur), scintillement lent. */
export const Motes: React.FC<{
  count?: number; box: [number, number, number, number]; seed?: string; size?: number; color?: string; drift?: number; opacity?: number;
}> = ({ count = 70, box, seed = 'mt', size = 5, color = 'rgba(255,236,210,1)', drift = 0.4, opacity = 0.8 }) => {
  const f = useCurrentFrame();
  const [x0, y0, w, h] = box;
  const items = [];
  for (let i = 0; i < count; i++) {
    const r = (k: string) => random(`${seed}-${i}-${k}`);
    const px = x0 + ((r('x') * w + Math.sin(f * 0.01 + r('p') * 6) * 40 + f * (r('vx') - 0.5) * drift) % w + w) % w;
    const py = y0 + ((r('y') * h - f * drift * (0.3 + r('vy')) + Math.cos(f * 0.013 + r('q') * 6) * 30) % h + h) % h;
    const s = size * (0.4 + r('s') * 1.2);
    const tw = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(f * (0.03 + r('w') * 0.05) + r('ph') * 6.28), 2);
    items.push(
      <div
        key={i}
        style={{
          position: 'absolute',
          left: px,
          top: py,
          width: s,
          height: s,
          borderRadius: '50%',
          backgroundColor: color,
          opacity: opacity * tw,
          filter: s > size ? `blur(${(s - size) * 0.6}px)` : undefined,
        }}
      />,
    );
  }
  return <>{items}</>;
};

/** Fumée : deux nappes qui dérivent lentement en sens contraires (coordonnées vidéo). */
export const Smoke: React.FC<{ opacity?: number; speed?: number; tint?: string; y?: number }> = ({
  opacity = 0.25, speed = 1, tint, y = 0,
}) => {
  const f = useCurrentFrame();
  const layer = (k: number, dir: number, scale: number, op: number) => (
    <Img
      src={staticFile('img/smoke.png')}
      style={{
        position: 'absolute',
        left: -W * 0.25,
        top: -H * 0.15 + y,
        width: W * 1.5,
        height: H * 1.3,
        opacity: op,
        transform: `translate(${dir * f * 0.5 * speed}px, ${-f * 0.18 * speed * k}px) scale(${scale + f * 0.0002}) rotate(${dir * 8}deg)`,
        mixBlendMode: 'screen',
        filter: tint,
      }}
    />
  );
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', opacity }}>
      {layer(1, 1, 1.0, 1)}
      {layer(1.6, -1, 1.25, 0.7)}
    </AbsoluteFill>
  );
};

/** Lueur orange (lumière de fond de couloir, néon), additive. */
export const Glow: React.FC<{ x: number; y: number; r: number; opacity: number; color?: string }> = ({ x, y, r, opacity, color = C.orangeHot }) => (
  <div
    style={{
      position: 'absolute',
      left: x - r,
      top: y - r,
      width: r * 2,
      height: r * 2,
      borderRadius: '50%',
      background: `radial-gradient(circle, ${color} 0%, rgba(255,120,30,0.35) 35%, rgba(255,100,20,0) 70%)`,
      opacity,
      mixBlendMode: 'screen',
      pointerEvents: 'none',
    }}
  />
);

/** Rampe de vitesse (ralenti) : temps « vécu » après `t` images, la vitesse passant par les paliers donnés.
    keys = [[image, vitesse], …], interpolation linéaire entre les paliers. */
export const ramp = (keys: [number, number][]) => (t: number) => {
  const speed = (x: number) => {
    if (x <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      if (x <= keys[i][0]) {
        const [a, va] = keys[i - 1];
        const [b, vb] = keys[i];
        return va + ((vb - va) * (x - a)) / (b - a);
      }
    }
    return keys[keys.length - 1][1];
  };
  let te = 0;
  for (let k = 0; k < Math.floor(t); k++) te += speed(k + 0.5);
  return te + (t - Math.floor(t)) * speed(t);
};

/** Gerbe de gouttes (sueur, eau) depuis un point (coordonnées image), balistique, avec ralenti éventuel. */
export const Spray: React.FC<{
  at: number; x: number; y: number; dir: number; spread: number; count?: number; speed?: [number, number]; gravity?: number;
  size?: [number, number]; life?: number; warp?: (t: number) => number; seed?: string; color?: string; jitter?: number; blur?: number;
}> = ({
  at, x, y, dir, spread, count = 80, speed = [12, 40], gravity = 0.5, size = [3, 9], life = 70, warp = (t) => t, seed = 'sp',
  color = '255,250,240', jitter = 40, blur,
}) => {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < 0) return null;
  const te = warp(t);
  const rate = warp(t + 0.5) - warp(t - 0.5 < 0 ? 0 : t - 0.5); // vitesse apparente du temps (pour le flou de bougé)
  if (te > life) return null;
  const items = [];
  for (let i = 0; i < count; i++) {
    const r = (k: string) => random(`${seed}-${i}-${k}`);
    const a = ((dir + (r('a') - 0.5) * spread) * Math.PI) / 180;
    const v = speed[0] + Math.pow(r('v'), 1.3) * (speed[1] - speed[0]);
    const vx = Math.cos(a) * v;
    const vy = Math.sin(a) * v;
    const g = gravity * (0.6 + 0.8 * r('g'));
    const px = x + (r('ox') - 0.5) * jitter + vx * te;
    const py = y + (r('oy') - 0.5) * jitter + vy * te + 0.5 * g * te * te;
    const ivy = vy + g * te;
    const s = size[0] + r('s') * (size[1] - size[0]);
    const streak = Math.min(90, Math.hypot(vx, ivy) * rate * 0.9);
    const ang = (Math.atan2(ivy, vx) * 180) / Math.PI;
    const op = Math.max(0, 1 - te / (life * (0.6 + 0.4 * r('l'))));
    if (op <= 0) continue;
    items.push(
      <div
        key={i}
        style={{
          position: 'absolute',
          left: px - (s + streak) / 2,
          top: py - s / 2,
          width: s + streak,
          height: s,
          borderRadius: s,
          background: `linear-gradient(90deg, rgba(${color},0) 0%, rgba(${color},0.9) 70%, rgba(${color},1) 100%)`,
          transform: `rotate(${ang}deg)`,
          opacity: op * (0.55 + 0.45 * r('o')),
          boxShadow: s > 6 ? `0 0 ${s}px rgba(${color},0.45)` : undefined,
          filter: blur ? `blur(${blur}px)` : undefined,
        }}
      />,
    );
  }
  return <>{items}</>;
};

/** Pluie fine (coordonnées vidéo) : traits clairs inclinés, plusieurs profondeurs. */
export const Rain: React.FC<{ count?: number; opacity?: number; seed?: string }> = ({ count = 140, opacity = 0.5, seed = 'rain' }) => {
  const f = useCurrentFrame();
  const items = [];
  for (let i = 0; i < count; i++) {
    const r = (k: string) => random(`${seed}-${i}-${k}`);
    const near = r('n') < 0.2;
    const v = near ? 70 + r('v') * 20 : 38 + r('v') * 18;
    const len = near ? 120 + r('l') * 60 : 50 + r('l') * 40;
    const span = H + 400;
    const y = ((r('y') * span + f * v) % span) - 200;
    const x = r('x') * (W + 200) - 100 - (y * 0.12);
    items.push(
      <div
        key={i}
        style={{
          position: 'absolute',
          left: x,
          top: y,
          width: near ? 3 : 2,
          height: len,
          background: 'linear-gradient(180deg, rgba(230,225,215,0), rgba(230,225,215,0.9))',
          transform: 'rotate(7deg)',
          opacity: (near ? 0.35 : 0.22) * (0.6 + 0.4 * r('o')),
          filter: near ? 'blur(1.5px)' : undefined,
        }}
      />,
    );
  }
  return <AbsoluteFill style={{ pointerEvents: 'none', opacity }}>{items}</AbsoluteFill>;
};
