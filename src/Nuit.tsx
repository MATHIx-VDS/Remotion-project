import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import timeline from './timeline_nuit.json';
import {Bubble, BigNum, Caption, Flash, FontFaces, Tag} from './Overlays';
import {Stage} from './three/Stage';
import {Box, Character, Expression} from './three/kit';
import {Street} from './three/Sets';
import {GardenWall, HouseFront, NIGHT_BG, NightSky, Salon} from './three/NightSets';

// Night episode: voice only (no music, no sound effects).

type V3 = [number, number, number];
type TL = {duration: number; chunks: {id: string; text: string; start: number; end: number}[]; words: {text: string; start: number; end: number}[]; hasAudio: boolean};
const T = timeline as TL;

export const FPS_NUIT = 30;
export const totalFramesNuit = () => Math.ceil(T.duration * FPS_NUIT);
const FPS = FPS_NUIT;

const chunk = (id: string) => T.chunks.find((c) => c.id === id)!;
const cs = (id: string) => Math.round(chunk(id).start * FPS);
const ce = (id: string) => Math.round(chunk(id).end * FPS);
const wordStart = (id: string, re: RegExp) => {
	const c = chunk(id);
	const w = T.words.find((x) => x.start >= c.start - 0.01 && x.start <= c.end && re.test(x.text));
	return Math.round((w ? w.start : c.start) * FPS);
};

const ease = Easing.bezier(0.45, 0, 0.25, 1);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const lerp3 = (f: number, [a, b]: [number, number], from: V3, to: V3): V3 => {
	const k = interpolate(f, [a, b], [0, 1], {...clamp, easing: ease});
	return [0, 1, 2].map((i) => from[i] + (to[i] - from[i]) * k) as V3;
};
const inflate = (f: number, at: number, from: number, to: number, fps: number) => {
	if (f < at) return {s: from, wob: 0};
	const k = spring({frame: f - at, fps, config: {damping: 5, stiffness: 140, mass: 0.7}});
	return {s: from + (to - from) * k, wob: Math.sin((f - at) * 0.9) * 0.12 * Math.exp(-(f - at) / 12)};
};
const speaking = (f: number, a: number, b: number) => (f >= a && f <= b ? (Math.sin(f * 1.4) + 1) / 2 : 0);
const shake = (f: number, at: number, amp = 0.08, len = 14): V3 => {
	const k = f - at;
	if (k < 0 || k > len) return [0, 0, 0];
	const d = amp * (1 - k / len);
	return [Math.sin(k * 7.1) * d, Math.cos(k * 9.3) * d, 0];
};
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const blinkAt = (f: number, seed = 0) => (f + seed * 17) % 83 < 3;

const LEO = {shirt: '#f08a3c', pants: '#34466e', hair: '#5b3a22', hairStyle: 'spiky' as const, skin: '#e9c39b'};
const PAPA = {shirt: '#5f7fbf', pants: '#46598a', hair: '#6b5a4a', mustache: true, skin: '#e2bd94'};
const MAMAN = {shirt: '#e7a6c1', pants: '#c98aa8', hair: '#3a2a20', hairStyle: 'bun' as const, skin: '#e9c39b'};
const INDOOR_BG = '#121a2e';

type SP = {f: number; o: number};

// ---------- 1. night street + rule ----------
const SceneTown: React.FC<SP> = ({f, o}) => {
	const {fps} = useVideoConfig();
	const cut = wordStart('c1', /^ta$/i) - o - 4;
	if (f < cut) {
		const cam = lerp3(f, [0, cut], [0.2, 7, 12], [0.4, 4.6, 8]);
		return (
			<AbsoluteFill>
				<Stage cam={cam} look={[0.4, 2.4, -3]} fov={50} bg={NIGHT_BG} night sun={[-8, 14, -6]}>
					<NightSky />
					<Street night />
					<Character position={[-1.2, 0, -3 + f * 0.03]} shirt="#7fb6d9" hair="#222" walk={f * 0.25} />
					<Character position={[1.6, 0, -6 + f * 0.02]} shirt="#c6a6e6" hair="#c9a36b" hairStyle="bun" walk={f * 0.25 + 2} />
				</Stage>
				<Tag text="RÈGLE N°1" f={f} from={8} />
			</AbsoluteFill>
		);
	}
	const g = f - cut;
	const inf = inflate(g, 12, 1, 2.4, fps);
	const cam = add(lerp3(g, [0, 60], [0.4, 2.4, 4.6], [0.3, 2.9, 6.4]), shake(g, 12, 0.05));
	return (
		<AbsoluteFill>
			<Stage cam={cam} look={[0, 1.9 + (inf.s - 1) * 0.3, 0]} fov={42} bg={NIGHT_BG} night sun={[-8, 14, -6]}>
				<NightSky />
				<Street night />
				<Character position={[0, 0, 0]} shirt="#7fb6d9" hair="#222" headScale={inf.s} headWobble={inf.wob} expression={g < 12 ? 'smug' : 'shocked'} blink={blinkAt(g)} />
			</Stage>
			<Tag text="MENSONGE = TÊTE XXL" f={g} from={14} />
			<BigNum text="x2" f={g} from={14} x={820} y={560} />
		</AbsoluteFill>
	);
};

// ---------- 2. Léo intro, at night ----------
const SceneIntro: React.FC<SP> = ({f}) => {
	const cam = lerp3(f, [0, 70], [0.4, 2.3, 4.2], [0.25, 2.25, 3.2]);
	return (
		<AbsoluteFill>
			<Stage cam={cam} look={[0, 2.1, 0]} fov={36} bg={NIGHT_BG} night sun={[-8, 14, -6]}>
				<NightSky />
				<Street night />
				<Character position={[0, 0, 0]} {...LEO} expression="smug" blink={blinkAt(f, 2)} />
			</Stage>
			<Tag text="LÉO · 18 ANS" f={f} from={4} />
		</AbsoluteFill>
	);
};

// ---------- 3. jumping over the garden wall ----------
const SceneWall: React.FC<SP> = ({f}) => {
	const k = interpolate(f, [6, 36], [0, 1], clamp);
	const y = Math.sin(k * Math.PI) * 2.0;
	const z = -1.6 + k * 3.2;
	const cam = lerp3(f, [0, 60], [5.5, 2.4, 9], [4.8, 2.4, 8]);
	return (
		<AbsoluteFill>
			<Stage cam={cam} look={[0, 2.1, 0]} fov={50} bg={NIGHT_BG} night sun={[-8, 14, -6]}>
				<NightSky moon={[-30, 30, -60]} />
				<mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
					<planeGeometry args={[60, 60]} />
					<meshStandardMaterial color="#344d33" roughness={1} />
				</mesh>
				<GardenWall position={[0, 0, 0]} />
				<Character position={[0, y, z]} rotationY={0.2} {...LEO} walk={k < 1 ? f * 0.35 : f * 0.3} armRaise={k > 0.1 && k < 0.9 ? 0.9 : 0} expression="happy" blink={blinkAt(f, 2)} />
				<pointLight position={[-2, 3.8, 3]} color="#ffc777" intensity={22} distance={14} decay={1.4} />
				<pointLight position={[6, 4, 9]} color="#8fa8f0" intensity={18} distance={20} decay={1.3} />
			</Stage>
			<Tag text="CETTE NUIT" f={f} from={4} dark />
		</AbsoluteFill>
	);
};

// ---------- 4/5. tiptoeing in the dark living room, then the light ----------
const SceneTiptoe: React.FC<SP> = ({f, o}) => {
	const on = wordStart('c5', /allume/i) - o;
	const light = f >= on ? 1 : 0;
	const walkF = Math.min(f, on);
	const x = 3.6 - walkF * 0.025;
	const camA = lerp3(f, [0, on], [1.2, 2.4, 6.6], [0.6, 2.3, 5.8]);
	const cam = f < on ? camA : add(lerp3(f - on, [0, 40], camA, [1.0, 2.2, 5.0]), shake(f, on, 0.04, 10));
	const dadExpr: Expression = f > on + 6 ? 'angry' : 'neutral';
	return (
		<AbsoluteFill>
			<Stage cam={cam} look={[1.2, 1.6, -1]} fov={46} bg={INDOOR_BG} night ambient={light ? 2.2 : 1.1} sun={[-4, 7, -12]}>
				<Salon light={light} />
				<Character position={[x, 0, 0.6]} rotationY={-Math.PI / 2 + 0.75} {...LEO} walk={f < on ? walkF * 0.12 : 0} expression={f < on ? 'worried' : 'panic'} blink={blinkAt(f, 2)} />
				<group position={[2.4, 0, -2.2]} rotation={[0, -0.35, 0]}>
					<Character position={[0, -0.25, 0]} {...PAPA} expression={dadExpr} blink={blinkAt(f, 5)} />
					<Box size={[1.1, 0.45, 0.4]} position={[0, 0.78, 0.45]} color="#7a3b3b" r={0.1} />
				</group>
			</Stage>
			<Tag text="3H DU MATIN" f={f} from={4} dark />
			<Flash f={f} at={on} color="#ffe2a0" />
		</AbsoluteFill>
	);
};

const Dad: React.FC<{f: number; expr: Expression; talk: number}> = ({f, expr, talk}) => (
	<group position={[2.4, 0, -2.2]} rotation={[0, -0.35, 0]}>
		<Character position={[0, -0.25, 0]} {...PAPA} expression={expr} talk={talk} blink={blinkAt(f, 5)} />
		<Box size={[1.1, 0.45, 0.4]} position={[0, 0.78, 0.45]} color="#7a3b3b" r={0.1} />
	</group>
);

// ---------- 6/7 & 10. dad in the armchair ----------
const SceneDad: React.FC<SP & {bubble?: {text: string; id: string}; tag?: string; expr: Expression}> = ({f, o, bubble, tag, expr}) => {
	const cam = lerp3(f, [0, 70], [0.6, 2.0, 1.4], [1.0, 1.95, 0.6]);
	const q = bubble ? cs(bubble.id) - o : 9999;
	return (
		<AbsoluteFill>
			<Stage cam={cam} look={[2.4, 1.6, -2.2]} fov={38} bg={INDOOR_BG} night ambient={2.2} sun={[-4, 7, -12]}>
				<Salon light={1} />
				<Dad f={f} expr={expr} talk={bubble ? speaking(f, q, ce(bubble.id) - o) : 0} />
			</Stage>
			{tag && <Tag text={tag} f={f} from={4} />}
			{bubble && <Bubble text={bubble.text} f={f} from={q} x={540} y={600} tail="center" />}
		</AbsoluteFill>
	);
};

// ---------- 11. close-up on the sneakers ----------
const SceneShoes: React.FC<SP> = ({f, o}) => {
	const cam = lerp3(f, [0, 50], [1.1, 1.1, 3.6], [0.8, 0.9, 2.9]);
	return (
		<AbsoluteFill>
			<Stage cam={cam} look={[0, 0.35, 0]} fov={42} bg={INDOOR_BG} night ambient={2.2} sun={[-4, 7, -12]}>
				<Salon light={1} />
				<group position={[0, 0, 0]}>
					<Character position={[0, 0, 0]} {...LEO} />
					{/* big white sneakers */}
					<Box size={[0.36, 0.2, 0.52]} position={[-0.15, 0.1, 0.06]} color="#ffffff" r={0.08} />
					<Box size={[0.36, 0.2, 0.52]} position={[0.15, 0.1, 0.06]} color="#ffffff" r={0.08} />
					<Box size={[0.37, 0.06, 0.53]} position={[-0.15, 0.03, 0.06]} color="#d6232a" r={0.02} />
					<Box size={[0.37, 0.06, 0.53]} position={[0.15, 0.03, 0.06]} color="#d6232a" r={0.02} />
				</group>
			</Stage>
			<Tag text="LES CHAUSSURES" f={f} from={4} />
			<Bubble text="POURQUOI T'AS TES CHAUSSURES ?" f={f} from={cs('c11') - o} x={540} y={600} tail="right" />
		</AbsoluteFill>
	);
};

// ---------- Léo close-up, head inflating ----------
const LeoShot: React.FC<SP & {from: number; to: number; at: number; bubble: string; bubbleAt: number; tag: string; num: string; expr: [Expression, Expression]; window?: boolean}> = ({
	f,
	from,
	to,
	at,
	bubble,
	bubbleAt,
	tag,
	num,
	expr,
	window,
}) => {
	const {fps} = useVideoConfig();
	if (window && f >= at + 9) return <WindowBurst g={f - at - 9} />;
	const inf = inflate(f, at, from, window ? from + 1.2 : to, fps);
	const s = inf.s;
	const dist = 2.4 + (window ? from : s) * 1.05;
	const cam = add([-0.4, 1.4 + (window ? from : s) * 0.25, dist], shake(f, at, 0.08, 14));
	return (
		<AbsoluteFill>
			<Stage cam={cam} look={[0, 1.75 + 0.3 * s, 0]} fov={42} bg={INDOOR_BG} night ambient={2.2} sun={[-4, 7, -12]}>
				<Salon light={1} />
				<Character position={[0, 0, 0.6]} {...LEO} headScale={s} headWobble={inf.wob} expression={f < at ? expr[0] : expr[1]} talk={speaking(f, bubbleAt, at - 6)} blink={blinkAt(f, 1)} />
			</Stage>
			<Tag text={tag} f={f} from={at + 4} />
			<Bubble text={bubble} f={f} from={bubbleAt} until={at - 1} x={560} y={520} tail="left" />
			<BigNum text={num} f={f} from={at + 3} />
			<Flash f={f} at={at} />
		</AbsoluteFill>
	);
};

// ---------- head bursts out of the window (outside view) ----------
const WindowBurst: React.FC<{g: number}> = ({g}) => {
	const {fps} = useVideoConfig();
	const k = spring({frame: g, fps, config: {damping: 7, stiffness: 90, mass: 0.8}});
	const hs = 3 + k * 3.2;
	const broken = interpolate(g, [0, 18], [0, 1], clamp);
	const cam = add(lerp3(g, [0, 60], [1.4, 3.2, 10], [1.6, 3.4, 12]), shake(g, 0, 0.3, 22));
	return (
		<AbsoluteFill>
			<Stage cam={cam} look={[-0.6, 3.2, -1]} fov={50} bg={NIGHT_BG} night sun={[-8, 14, 6]}>
				<NightSky moon={[20, 34, -60]} />
				<HouseFront broken={broken} />
				<Character position={[-1.6, 1.7 - 1.6 - 0.3 * hs, -0.2 - 0.3 * hs + 0.9 * k]} {...LEO} headScale={hs} headWobble={Math.sin(g * 0.8) * 0.1 * Math.exp(-g / 14)} expression="panic" />
				<pointLight position={[-1.6, 2.2, 2.5]} color="#ffd27a" intensity={10} distance={10} decay={1.6} />
				<pointLight position={[4, 4, 6]} color="#9fb6ff" intensity={6} distance={20} decay={1.2} />
			</Stage>
			<Tag text="MENSONGE N°3" f={g} from={2} />
			<BigNum text="x10" f={g} from={6} />
			<Flash f={g} at={0} />
		</AbsoluteFill>
	);
};

// ---------- 14/15. mum on the stairs ----------
const SceneMum: React.FC<SP> = ({f, o}) => {
	const k = interpolate(f, [0, 40], [0, 1], {...clamp, easing: Easing.out(Easing.quad)});
	const step = 7 - k * 3; // walks down a few steps
	const cam = lerp3(f, [0, 70], [0.2, 2.9, 6.8], [-0.4, 2.9, 6.0]);
	const q = cs('c15') - o;
	return (
		<AbsoluteFill>
			<Stage cam={cam} look={[-4.0, 2.7, 0.6]} fov={48} bg={INDOOR_BG} night ambient={2.2} sun={[-4, 7, -12]}>
				<Salon light={1} />
				<Character position={[-4.55, 0.35 * (step + 1), 2.4 - step * 0.55]} rotationY={0.25} {...MAMAN} walk={k < 1 ? f * 0.2 : 0} expression={f > q ? 'angry' : 'worried'} talk={speaking(f, q, ce('c15') - o)} blink={blinkAt(f, 3)} />
			</Stage>
			<Tag text="MAMAN" f={f} from={4} />
			<Bubble text="C'EST QUOI CE BRUIT ?" f={f} from={q} x={540} y={520} tail="left" />
		</AbsoluteFill>
	);
};

// ---------- 18-20. the phone buzzes ----------
const ScenePhone: React.FC<SP> = ({f, o}) => {
	const {fps} = useVideoConfig();
	const buzz = cs('c18') - o;
	const msg = cs('c20') - o;
	const end = ce('c20') - o + 22;
	const g = f + 60; // keep the window shot moving
	const cam: V3 = add(lerp3(g, [0, 200], [1.6, 3.4, 12], [1.2, 3.6, 10.5]), [0, 0, 0]);
	const slide = spring({frame: f - buzz, fps, config: {damping: 14, stiffness: 160}});
	const vib = f >= buzz && f < buzz + 24 ? Math.sin(f * 3.1) * 8 : 0;
	return (
		<AbsoluteFill>
			<Stage cam={cam} look={[-0.6, 3.3, -1]} fov={50} bg={NIGHT_BG} night sun={[-8, 14, 6]}>
				<NightSky moon={[20, 34, -60]} />
				<HouseFront broken={1} />
				<Character position={[-1.6, 1.7 - 1.6 - 0.3 * 6.2, -0.2 - 0.3 * 6.2 + 0.9]} {...LEO} headScale={6.2} headWobble={Math.sin(f * 0.15) * 0.03} expression={f > msg + 20 ? 'panic' : f > buzz ? 'worried' : 'shocked'} blink={blinkAt(f, 1)} />
				<pointLight position={[-1.6, 2.2, 2.5]} color="#ffd27a" intensity={10} distance={10} decay={1.6} />
				<pointLight position={[4, 4, 6]} color="#9fb6ff" intensity={6} distance={20} decay={1.2} />
			</Stage>
			{f >= buzz && (
				<div
					style={{
						position: 'absolute',
						left: 60,
						right: 60,
						top: 150 + (1 - slide) * -260,
						transform: `translateX(${vib}px)`,
						background: 'rgba(30,30,34,0.92)',
						borderRadius: 40,
						padding: '28px 32px',
						display: 'flex',
						gap: 24,
						alignItems: 'center',
						boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
						fontFamily: 'InterX, Inter, sans-serif',
					}}
				>
					<div style={{width: 92, height: 92, borderRadius: 22, background: '#34c759', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 900, fontSize: 52}}>
						K
					</div>
					<div style={{color: '#fff', minWidth: 0}}>
						<div style={{fontWeight: 900, fontSize: 44}}>Karim</div>
						<div style={{fontWeight: 800, fontSize: 44, opacity: 0.92, lineHeight: 1.15}}>{f >= msg ? "T'es bien rentré ? La soirée était folle !" : '1 nouveau message'}</div>
					</div>
				</div>
			)}
			<Tag text="03:07" f={f} from={buzz} dark />
			{f > end && (
				<AbsoluteFill style={{background: '#000', opacity: interpolate(f - end, [0, 6], [0, 1], clamp), justifyContent: 'center', alignItems: 'center'}}>
					<div style={{fontFamily: 'InterX, Inter, sans-serif', fontWeight: 900, fontSize: 84, color: '#ffd43b'}}>À SUIVRE...</div>
				</AbsoluteFill>
			)}
		</AbsoluteFill>
	);
};

// ---------- scene list ----------
type SceneDef = {start: string; render: (p: SP) => React.ReactNode};
const SCENES: SceneDef[] = [
	{start: 'c1', render: (p) => <SceneTown {...p} />},
	{start: 'c2', render: (p) => <SceneIntro {...p} />},
	{start: 'c3', render: (p) => <SceneWall {...p} />},
	{start: 'c4', render: (p) => <SceneTiptoe {...p} />},
	{start: 'c6', render: (p) => <SceneDad {...p} tag="PAPA" expr="angry" bubble={{text: "TU ÉTAIS OÙ ?", id: 'c7'}} />},
	{
		start: 'c8',
		render: (p) => <LeoShot {...p} from={1} to={1.9} at={ce('c8') - p.o + 4} bubble="AUX TOILETTES." bubbleAt={cs('c8') - p.o + 10} tag="MENSONGE N°1" num="x2" expr={['worried', 'shocked']} />,
	},
	{start: 'c10', render: (p) => <SceneDad {...p} expr="angry" />},
	{start: 'c11', render: (p) => <SceneShoes {...p} />},
	{
		start: 'c12',
		render: (p) => <LeoShot {...p} from={1.9} to={3} at={ce('c12') - p.o + 4} bubble="JE SUIS SOMNAMBULE." bubbleAt={cs('c12') - p.o + 10} tag="MENSONGE N°2" num="x3" expr={['smug', 'panic']} />,
	},
	{start: 'c14', render: (p) => <SceneMum {...p} />},
	{
		start: 'c16',
		render: (p) => <LeoShot {...p} window from={3} to={6} at={ce('c16') - p.o + 4} bubble="RIEN, MAMAN." bubbleAt={cs('c16') - p.o + 10} tag="MENSONGE N°3" num="x10" expr={['worried', 'panic']} />,
	},
	{start: 'c18', render: (p) => <ScenePhone {...p} />},
];

const currentWord = (t: number) => {
	for (let i = 0; i < T.words.length; i++) {
		const w = T.words[i];
		const next = T.words[i + 1];
		const until = next ? Math.min(next.start, w.end + 0.35) : w.end + 0.35;
		if (t >= w.start && t < until) return w;
	}
	return null;
};

export const LaNuit: React.FC = () => {
	const frame = useCurrentFrame();
	const starts = SCENES.map((s, i) => (i === 0 ? 0 : cs(s.start)));
	let idx = starts.findIndex((s, i) => frame >= s && (i === starts.length - 1 || frame < starts[i + 1]));
	if (idx < 0) idx = 0;
	const o = starts[idx];
	const w = currentWord(frame / FPS);
	const isEnd = frame > ce('c20') + 22;
	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			<FontFaces />
			{SCENES[idx].render({f: frame - o, o})}
			{!isEnd && <Caption word={w ? w.text : null} age={w ? frame - Math.round(w.start * FPS) : 0} />}
			{T.hasAudio && <Audio src={staticFile('voix_nuit.wav')} />}
		</AbsoluteFill>
	);
};
