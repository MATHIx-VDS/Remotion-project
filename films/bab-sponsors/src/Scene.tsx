/* Visuel « Partenaire officiel » : une scène, trois formats.
   Reel 9:16 animé (avec son), story 9:16 et post 4:5 fixes (même scène, figée à l'image STILL_FRAME). */
import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion';
import { Beams, Embers, FireGlow, Frame, Grain, Plate, Smoke, Vignette, beatEnv, light } from './components/Arena';
import { Panel, Puff, Shock, panelBox } from './components/Panel';
import { Kicker, MaskLine, Rise, Signature } from './components/Type';
import { C, CUE, DATA, TL, clamp01, sponsorById } from './theme';

export const STILL_FRAME = 420;

type Layout = {
  camDy: number; camZ: [number, number];
  kickerY: number; kickerSize: number;
  titleY: number; titleSize: number;
  panelCy: number; panelSize: number;
  nameY: number; nameSize: number;
  actY: number; actSize: number;
  sigY: number; sigH: number;
};

// Reel et story (1080×1920) : marges sûres d'Instagram (≈ 220 px en haut, 380 px en bas) respectées.
export const TALL: Layout = {
  camDy: 0, camZ: [1.0, 1.055],
  kickerY: 236, kickerSize: 26,
  titleY: 286, titleSize: 164,
  panelCy: 846, panelSize: 452,
  nameY: 1122, nameSize: 70,
  actY: 1202, actSize: 29,
  sigY: 1300, sigH: 176,
};

// Post 4:5 (1080×1350) : même scène, resserrée.
export const POST: Layout = {
  camDy: 150, camZ: [1.0, 1.0],
  kickerY: 74, kickerSize: 22,
  titleY: 112, titleSize: 128,
  panelCy: 566, panelSize: 384,
  nameY: 802, nameSize: 58,
  actY: 870, actSize: 25,
  sigY: 952, sigH: 158,
};

export type SceneProps = { id: string };

export const Scene: React.FC<{ id: string; f: number; L: Layout; audio?: boolean }> = ({ id, f, L, audio }) => {
  const sp = sponsorById(id);
  const v = DATA.visuel;
  const lit = light(f);
  const pulse = beatEnv(f, TL.fps, TL.bpm, CUE.logo);
  const t = f - CUE.logo;
  const z = L.camZ[0] + (L.camZ[1] - L.camZ[0]) * clamp01(f / TL.total) + (t >= 0 ? 0.014 * Math.exp(-t / 7) : 0);
  const shakeAmp = t >= 0 ? 7 * Math.exp(-t / 6) : 0;
  const cam = { z, fx: 810, fy: 1450, dx: shakeAmp * Math.sin(t * 1.9), dy: L.camDy + shakeAmp * 0.8 * Math.cos(t * 2.3), rot: shakeAmp * 0.03 * Math.sin(t * 1.4) };
  const flash = t >= 0 ? Math.exp(-t / 5) : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      {audio && <Audio src={staticFile('audio/partenaire.wav')} />}
      <Frame cam={cam}>
        <Plate src="img/arena.jpg" />
        <Beams f={f} lit={lit} pulse={pulse} />
      </Frame>
      <Smoke f={f} opacity={0.2 * lit} />
      <FireGlow f={f} lit={lit} />
      {/* assombrit le haut et le bas pour la lisibilité du titre et de la signature */}
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(8,8,10,0.55) 0%, rgba(8,8,10,0) 26%, rgba(8,8,10,0) 58%, rgba(8,8,10,0.5) 100%)' }} />
      <Embers f={f} lit={lit} />
      {/* noir de l'allumage des projecteurs */}
      <AbsoluteFill style={{ backgroundColor: '#000', opacity: clamp01(1 - lit) }} />

      <Kicker f={f} at={CUE.kicker} y={L.kickerY} text={v.surtitre} size={L.kickerSize} />
      <MaskLine f={f} at={CUE.title1} y={L.titleY} size={L.titleSize} color={C.ink}>{v.titre[0]}</MaskLine>
      <MaskLine f={f} at={CUE.title2} y={L.titleY + L.titleSize * 0.9} size={L.titleSize} color={C.accent}>{v.titre[1]}</MaskLine>

      <Puff f={f} cx={540} cy={L.panelCy} size={L.panelSize} />
      <Shock f={f} cx={540} cy={L.panelCy} size={L.panelSize} {...panelBox(sp, L.panelSize)} />
      <Panel f={f} sp={sp} cx={540} cy={L.panelCy} size={L.panelSize} />

      {sp.nom && sp.afficherNom && <MaskLine f={f} at={CUE.name} y={L.nameY} size={L.nameSize} color={C.ink} lh={1.05}>{sp.nom}</MaskLine>}
      {sp.activite && (
        <Rise f={f} at={CUE.activity} y={sp.afficherNom ? L.actY : L.nameY + 8} size={sp.afficherNom ? L.actSize : L.actSize * 1.15} color={sp.afficherNom ? C.dim : C.ink}>
          {sp.activite}
        </Rise>
      )}
      <Signature f={f} at={CUE.signature} y={L.sigY} h={L.sigH} merci={v.merci.replace(/ (votre)/, '\n$1')} handle={DATA.club.instagram} />

      <AbsoluteFill style={{ background: 'radial-gradient(60% 40% at 50% 44%, rgba(255,214,170,0.9), rgba(255,140,60,0.35) 60%, rgba(255,120,40,0) 100%)', mixBlendMode: 'screen', opacity: 0.45 * flash }} />
      <Vignette />
      <Grain f={f} />
    </AbsoluteFill>
  );
};

export const Reel: React.FC<SceneProps> = ({ id }) => {
  const f = useCurrentFrame();
  return <Scene id={id} f={f} L={TALL} audio />;
};

export const Story: React.FC<SceneProps> = ({ id }) => <Scene id={id} f={STILL_FRAME} L={TALL} />;
export const Post: React.FC<SceneProps> = ({ id }) => <Scene id={id} f={STILL_FRAME} L={POST} />;
