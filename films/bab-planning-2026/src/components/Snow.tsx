/* Neige discrète (simples points flous, pas de clipart) en deux couches de profondeur.
   `scroll` : défilement de la caméra en px, pour la parallaxe (la couche lointaine bouge moins). */
import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';

const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const FLAKES = Array.from({ length: 110 }, (_, i) => {
  const near = i % 3 === 0;
  return {
    x: rand(i) * 1080,
    y: rand(i + 100) * 1920,
    r: near ? 3 + rand(i + 200) * 3.5 : 1.2 + rand(i + 200) * 1.8,
    v: near ? 1.1 + rand(i + 300) * 0.8 : 0.45 + rand(i + 300) * 0.4, // px / image
    a: near ? 0.35 + rand(i + 400) * 0.25 : 0.18 + rand(i + 400) * 0.2,
    ph: rand(i + 500) * Math.PI * 2,
    par: near ? 0.32 : 0.12,
  };
});

export const Snow: React.FC<{ scroll?: number; opacity?: number }> = ({ scroll = 0, opacity = 1 }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const span = height + 40;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', opacity }}>
      {FLAKES.map((k, i) => {
        // chute linéaire (mouvement de fond) + légère dérive latérale
        const y = ((((k.y + f * k.v - scroll * k.par) % span) + span) % span) - 20;
        const x = k.x + Math.sin(f / 70 + k.ph) * 14;
        return (
          <div key={i} style={{
            position: 'absolute', left: ((x % width) + width) % width, top: y, width: k.r * 2, height: k.r * 2, borderRadius: '50%',
            background: `rgba(255, 244, 236, ${k.a})`, filter: k.r > 3 ? 'blur(1.2px)' : undefined,
          }} />
        );
      })}
    </AbsoluteFill>
  );
};
