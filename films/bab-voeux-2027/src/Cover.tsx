/* Couverture du Reel (image fixe 1080×1920) : le panneau ROUND 2027 sous les confettis.
   Les textes restent dans le cadre 3:4 central, celui que montre la grille du profil Instagram. */
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Frame, Plate } from './components/Camera';
import { Confetti, Smoke } from './components/Particles';
import { head } from './components/Slam';
import { Grain, Vignette } from './components/Atmosphere';
import { C, COPY, FLIP, FONT } from './theme';

const poly = (pts: number[][], dx = 0, dy = 0) => `polygon(${pts.map(([x, y]) => `${x + dx}px ${y + dy}px`).join(', ')})`;

export const Cover: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#000' }}>
    <Frame cam={{ z: 1.1, fx: 830, fy: 1090 }}>
      <Plate src="img/p1c.jpg" />
      <Plate src="img/p2.jpg" style={{ clipPath: poly(FLIP.p1.poly, -17, 3), transform: 'translate(17px, -3px)' }} />
    </Frame>
    <Smoke opacity={0.2} />
    <Confetti at={-70} count={160} seed="cover" />
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 26%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.8) 78%, rgba(0,0,0,0.9) 100%)' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center' }}>
      <div style={head(168)}>
        {COPY.bonne} {COPY.annee}
      </div>
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1180, textAlign: 'center' }}>
      <div style={head(150, C.orange)}>
        {COPY.gala[0]} {COPY.gala[1]}
      </div>
      <div style={{ fontFamily: FONT.body, fontWeight: 800, fontSize: 46, color: C.white, textTransform: 'uppercase', marginTop: 26, letterSpacing: '0.08em' }}>
        {COPY.club}
      </div>
    </div>
    <Vignette strength={0.5} />
    <Grain opacity={0.06} />
  </AbsoluteFill>
);
