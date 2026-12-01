import React from 'react';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import timeline from './timeline.json';
import {Bubble, BigNum, Caption, Flash, FontFaces, Tag} from './Overlays';
import {Stage} from './three/Stage';
import {Box, Character, Expression} from './three/kit';
import {Classroom, Cloud, MiniTown, Phone, SchoolBuilding, SignDisc, Street, Student} from './three/Sets';

type V3 = [number, number, number];
type TL = {duration: number; chunks: {id: string; text: string; start: number; end: number}[]; words: {text: string; start: number; end: number}[]; hasAudio: boolean};
const T = timeline as TL;

export const FPS = 30;
export const totalFrames = () => Math.ceil(T.duration * FPS);

const chunk = (id: string) => T.chunks.find((c) => c.id === id)!;
const cs = (id: string) => Math.round(chunk(id).start * FPS);
const ce = (id: string) => Math.round(chunk(id).end * FPS);

// ---------- helpers ----------
const ease = Easing.bezier(0.45, 0, 0.25, 1);
const lerp3 = (f: number, [a, b]: [number, number], from: V3, to: V3): V3 => {
	const k = interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
	return [0, 1, 2].map((i) => from[i] + (to[i] - from[i]) * k) as V3;
};
/** Balloon-style inflate: overshoot + wobble. */
const inflate = (f: number, at: number, from: number, to: number, fps: number) => {
	if (f < at) return {s: from, wob: 0};
	const k = spring({frame: f - at, fps, config: {damping: 5, stiffness: 140, mass: 0.7}});
	const wob = Math.sin((f - at) * 0.9) * 0.12 * Math.exp(-(f - at) / 12);
	return {s: from + (to - from) * k, wob};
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

// ---------- scenes ----------
type SP = {f: number; o: number}; // f = local frame, o = scene start (global)

const SceneTown: React.FC<SP> = ({f, o}) => {
	const {fps} = useVideoConfig();
	const words = T.words.filter((w) => w.start >= chunk('c1').start && w.start < chunk('c1').end + 0.2);
	const cut = Math.round((words.find((w) => /mens/i.test(w.text))?.end ?? 1.6) * FPS) - o + 6;
	const crowd = [
		{x: -2.4, z: 3, sh: '#9ed7a0', hair: '#7a4a26', sp: 1},
		{x: 1.8, z: -2, sh: '#c6a6e6', hair: '#c9a36b', sp: -1},
		{x: -1.2, z: -6, sh: '#8fc0e8', hair: '#3a2a20', sp: 1},
		{x: 2.6, z: 5, sh: '#f5d76e', hair: '#a5683a', sp: -1},
		{x: 0.4, z: -10, sh: '#e98f8f', hair: '#5b3a22', sp: 1},
	];
	if (f < cut) {
		const cam = lerp3(f, [0, cut], [0.2, 7, 12], [0.4, 4.8, 8]);
		return (
			<AbsoluteFill>
				<Stage cam={cam} look={[0.6, 2.2, -2.5]} fov={50}>
					<Street />
					<SignDisc position={[1.5, 0, -1.5]} text={'MENTIR'} scale={0.9} />
					{crowd.map((c, i) => (
						<Character
							key={i}
							position={[c.x, 0, c.z + c.sp * f * 0.035]}
							rotationY={c.sp > 0 ? Math.PI : 0}
							shirt={c.sh}
							hair={c.hair}
							walk={f * 0.28 + i}
							blink={blinkAt(f, i)}
						/>
					))}
					{/* one liar already in the crowd */}
					<Character position={[-3, 0, -1.5 - f * 0.02]} rotationY={Math.PI * 0.85} shirt="#7fb6d9" hair="#222" headScale={2.3} headWobble={Math.sin(f * 0.2) * 0.06} walk={f * 0.2} expression="worried" />
				</Stage>
				<Tag text="RÈGLE N°1" f={f} from={8} />
			</AbsoluteFill>
		);
	}
	const g = f - cut;
	const inf = inflate(g, 10, 1, 2.4, fps);
	const cam = add(lerp3(g, [0, 60], [0.4, 2.4, 4.6], [0.3, 2.9, 6.4]), shake(g, 10, 0.05));
	return (
		<AbsoluteFill>
			<Stage cam={cam} look={[0, 1.9 + (inf.s - 1) * 0.3, 0]} fov={42}>
				<Street />
				<Character position={[0, 0, 0]} shirt="#9ed7a0" hair="#7a4a26" headScale={inf.s} headWobble={inf.wob} expression={g < 10 ? 'smug' : 'shocked'} blink={blinkAt(g)} />
				<Character position={[1.8, 0, -2.5]} rotationY={-0.5} shirt="#c6a6e6" hair="#c9a36b" hairStyle="bun" expression={g > 14 ? 'shocked' : 'neutral'} />
			</Stage>
			<Tag text="MENSONGE = TÊTE XXL" f={g} from={12} />
			<BigNum text="x2" f={g} from={12} x={820} y={560} />
			<Flash f={g} at={10} />
		</AbsoluteFill>
	);
};

const SceneLeoIntro: React.FC<SP> = ({f, o}) => {
	const cam = lerp3(f, [0, 90], [0.4, 2.3, 4.2], [0.25, 2.25, 3.2]);
	const wink = f > cs('c3') - o + 10;
	return (
		<AbsoluteFill>
			<Stage cam={cam} look={[0, 2.1, 0]} fov={36}>
				<Street />
				<Character position={[0, 0, 0]} {...LEO} expression={wink ? 'smug' : 'happy'} blink={blinkAt(f, 2)} armRaise={wink ? 0.35 : 0} />
				<Character position={[-2, 0, -4 + f * 0.03]} shirt="#9ed7a0" hair="#7a4a26" walk={f * 0.28} />
			</Stage>
			<Tag text="LÉO · 18 ANS" f={f} from={4} />
		</AbsoluteFill>
	);
};

const SceneSchool: React.FC<SP> = ({f}) => {
	const cam = lerp3(f, [0, 60], [0, 3.5, 11], [0, 3.2, 8]);
	return (
		<AbsoluteFill>
			<Stage cam={cam} look={[0, 3, -4]} fov={44}>
				<SchoolBuilding />
				<Character position={[0.3, 0, 4.5 - f * 0.06]} rotationY={Math.PI} {...LEO} walk={f * 0.3} />
				<Character position={[-2.5, 0, 0.5 - f * 0.04]} rotationY={Math.PI} shirt="#8fc0e8" hair="#3a2a20" walk={f * 0.3 + 1} />
				<Character position={[3, 0, 1.5 - f * 0.05]} rotationY={Math.PI} shirt="#c6a6e6" hair="#c9a36b" hairStyle="bun" walk={f * 0.3 + 2} />
			</Stage>
			<Tag text="CE MATIN" f={f} from={4} />
		</AbsoluteFill>
	);
};

const CLASS: {x: number; z: number; shirt: string; hair: string; hairStyle?: 'flat' | 'bun' | 'spiky'; skin?: string}[] = [
	{x: -2.4, z: 0.3, shirt: '#9ed7a0', hair: '#7a4a26'},
	{x: 2.4, z: 0.3, shirt: '#c6a6e6', hair: '#c9a36b', hairStyle: 'bun'},
	{x: -2.4, z: 2.5, shirt: '#8fc0e8', hair: '#2a2a2a', skin: '#b98a63'},
	{x: 2.4, z: 2.5, shirt: '#f5d76e', hair: '#a5683a'},
	{x: -2.4, z: 4.7, shirt: '#e98f8f', hair: '#5b3a22', hairStyle: 'bun'},
	{x: 0, z: 4.7, shirt: '#7fd1c4', hair: '#c9a36b'},
	{x: 2.4, z: 4.7, shirt: '#b0b0e8', hair: '#3a2a20', skin: '#8d5f3f'},
];
const LEO_DESK: V3 = [0, 0, 2.5];

const Classmates: React.FC<{f: number; lookAtLeo?: number; shocked?: boolean}> = ({f, lookAtLeo = 0, shocked}) => (
	<>
		{CLASS.map((c, i) => {
			const dx = LEO_DESK[0] - c.x;
			const dz = LEO_DESK[2] - c.z;
			// facing is PI (towards -Z); local turn to face Léo
			const ang = Math.atan2(dx, dz) - Math.PI;
			const turn = Math.atan2(Math.sin(ang), Math.cos(ang));
			return (
				<Student
					key={i}
					position={[c.x, 0, c.z]}
					shirt={c.shirt}
					hair={c.hair}
					hairStyle={c.hairStyle}
					skin={c.skin}
					turn={turn * lookAtLeo}
					expression={shocked ? 'shocked' : 'neutral'}
					blink={blinkAt(f, i)}
				/>
			);
		})}
	</>
);

const SceneTeacher: React.FC<SP> = ({f, o}) => {
	const cam = lerp3(f, [0, 80], [1.0, 2.2, 3.0], [0.7, 2.1, 1.9]);
	const q = cs('c6') - o;
	return (
		<AbsoluteFill>
			<Stage cam={cam} look={[0, 2.0, -2.8]} fov={42} bg="#e8ddc8">
				<Classroom />
				<Character position={[0, 0, -2.8]} shirt="#7b5ea7" pants="#2c2c3a" hair="#3a2a20" hairStyle="bun" glasses expression={f > q ? 'angry' : 'neutral'} talk={speaking(f, cs('c5') - o, ce('c6') - o)} armRaise={f > q ? 0.25 : 0} blink={blinkAt(f, 4)} />
			</Stage>
			<Tag text="LA PROF" f={f} from={4} />
			<Bubble text="T'AS FAIT TES DEVOIRS ?" f={f} from={q} x={540} y={560} tail="center" />
		</AbsoluteFill>
	);
};

/** Léo at his desk, head inflating. */
const LeoDeskShot: React.FC<{
	f: number;
	from: number;
	to: number;
	at: number;
	bubble: string;
	bubbleAt: number;
	tag: string;
	num: string;
	expr: [Expression, Expression];
	ceiling?: boolean;
	o: number;
}> = ({f, from, to, at, bubble, bubbleAt, tag, num, expr, ceiling}) => {
	const {fps} = useVideoConfig();
	const inf = inflate(f, at, from, to, fps);
	const s = inf.s;
	if (ceiling && f >= at + 9) return <RoofBurst g={f - at - 9} />;
	const headTop = 1.15 + 0.6 * s;
	const breakK = ceiling ? interpolate(headTop, [4.3, 5.6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;
	const lookY = ceiling ? interpolate(f - at, [0, 9], [1.15 + 0.3 * from, 3.6], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease}) : 1.15 + 0.3 * s;
	const dist = ceiling ? 2.4 + from * 1.05 : 2.4 + s * 1.05;
	const camY = 1.3 + (ceiling ? from : s) * 0.25;
	const cam = add([0.35, camY, LEO_DESK[2] - dist], shake(f, at, ceiling ? 0.25 : 0.08, ceiling ? 26 : 14));
	return (
		<AbsoluteFill>
			<Stage cam={cam} look={[0, lookY, LEO_DESK[2]]} fov={42} bg="#e8ddc8">
				<Classroom ceilingBreak={breakK} />
				<Student position={LEO_DESK} {...LEO} headScale={s} headWobble={inf.wob} expression={f < at ? expr[0] : expr[1]} talk={speaking(f, bubbleAt, at - 6)} blink={blinkAt(f, 1)} />
				<Student position={[-2.4, 0, 4.7]} shirt="#e98f8f" hair="#5b3a22" hairStyle="bun" turn={f > at ? -0.5 : 0} expression={f > at ? 'shocked' : 'neutral'} />
				<Student position={[2.4, 0, 4.7]} shirt="#b0b0e8" hair="#3a2a20" skin="#8d5f3f" turn={f > at ? 0.5 : 0} expression={f > at ? 'shocked' : 'neutral'} />
			</Stage>
			<Tag text={tag} f={f} from={at + 4} />
			<Bubble text={bubble} f={f} from={bubbleAt} until={at - 1} x={560} y={520} tail="left" />
			<BigNum text={num} f={f} from={at + 3} />
			<Flash f={f} at={at} />
		</AbsoluteFill>
	);
};

const RoofBurst: React.FC<{g: number}> = ({g}) => {
	const {fps} = useVideoConfig();
	const k = spring({frame: g, fps, config: {damping: 7, stiffness: 90, mass: 0.8}});
	const hs = 3 + k * 4.5;
	const rise = -2.6 + k * 3.3;
	const cam = add(lerp3(g, [0, 50], [1.5, 3.5, 13], [1.8, 4.2, 15.5]), shake(g, 0, 0.35, 24));
	const debris = Array.from({length: 14}).map((_, i) => {
		const a = (i / 14) * Math.PI * 2;
		const t = Math.max(0, g) / fps;
		const v = 4 + (i % 4);
		return {p: [-4 + Math.cos(a) * v * t, 6.2 + 9 * t - 9.8 * t * t, -6 + Math.sin(a) * v * t * 0.6] as V3, r: i + t * 6};
	});
	return (
		<AbsoluteFill>
			<Stage cam={cam} look={[-2.2, 6.5, -6]} fov={52} bg="#cfe6f5">
				<SchoolBuilding />
				<Character position={[-4, 3.6 + rise, -6]} {...LEO} headScale={hs} headWobble={Math.sin(g * 0.8) * 0.1 * Math.exp(-g / 14)} expression="panic" />
				{debris.map((d, i) => (
					<Box key={i} size={[0.5, 0.18, 0.5]} position={d.p} rotation={[d.r, d.r * 0.7, 0]} color={i % 3 ? '#e07a5f' : '#f0dcb8'} />
				))}
				<Character position={[3.5, 0, 2]} rotationY={-0.4} shirt="#8fc0e8" hair="#2a2a2a" skin="#b98a63" expression="shocked" />
				<Character position={[-7, 0, 1]} rotationY={0.5} shirt="#c6a6e6" hair="#c9a36b" hairStyle="bun" expression="shocked" />
			</Stage>
			<Tag text="MENSONGE N°3" f={g} from={2} />
			<BigNum text="x10" f={g} from={6} />
			<Flash f={g} at={0} />
		</AbsoluteFill>
	);
};

const SceneClassWide: React.FC<SP> = ({f}) => {
	const cam = lerp3(f, [0, 70], [0, 4.3, -3.6], [0, 3.9, -3.0]);
	const turn = interpolate(f, [4, 14], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
	return (
		<AbsoluteFill>
			<Stage cam={cam} look={[0, 1.2, 3.2]} fov={64} bg="#e8ddc8">
				<Classroom />
				<Classmates f={f} lookAtLeo={turn} shocked={f > 10} />
				<Student position={LEO_DESK} {...LEO} headScale={1.9} headWobble={Math.sin(f * 0.25) * 0.05} expression="worried" blink={blinkAt(f, 1)} />
			</Stage>
		</AbsoluteFill>
	);
};

const SceneDirector: React.FC<SP> = ({f, o}) => {
	const walkK = interpolate(f, [0, 30], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.quad)});
	const x = 6.6 - walkK * 2.2;
	const cam = lerp3(f, [0, 70], [1.2, 2.1, 1.6], [1.6, 2.1, 0.8]);
	const q = cs('c13') - o;
	return (
		<AbsoluteFill>
			<Stage cam={cam} look={[4.6, 2.0, -2.2]} fov={36} bg="#e8ddc8">
				<Classroom />
				<Character position={[x, 0, -2.2]} rotationY={-Math.PI / 2 + 0.5} shirt="#2f3e5c" pants="#232b3d" hair="#9a9a9a" mustache walk={walkK < 1 ? f * 0.3 : 0} expression={f > q ? 'worried' : 'angry'} talk={speaking(f, q, ce('c13') - o)} blink={blinkAt(f, 3)} scale={1.08} />
			</Stage>
			<Tag text="LE DIRECTEUR" f={f} from={4} />
			<Bubble text="TOUT VA BIEN, LÉO ?" f={f} from={q} x={600} y={540} tail="right" />
		</AbsoluteFill>
	);
};

const SceneSky: React.FC<SP> = ({f, o}) => {
	const {fps} = useVideoConfig();
	const ring = cs('c17') - o;
	const q = cs('c18') - o;
	const ans = cs('c19') - o;
	const pop = ce('c19') - o + 8;
	const inf = inflate(f, pop, 6, 8.5, fps);
	const bob = Math.sin(f * 0.07) * 0.4;
	const leoPos: V3 = [0, 22 + bob + f * 0.01, 0];
	const camA = f * 0.004;
	const cam = add([Math.sin(camA + 0.5) * 19, 31 + f * 0.01, Math.cos(camA + 0.5) * 19], shake(f, pop, 0.5, 18));
	const end = pop + 22;
	return (
		<AbsoluteFill>
			<Stage cam={cam} look={[0, 21.5 + f * 0.01, 0]} fov={50} bg="#9fd3f0" fog={[45, 130]} sun={[10, 40, 10]}>
				<MiniTown />
				<Cloud position={[-8, 26, -6]} s={1.6} />
				<Cloud position={[9, 20, -10]} s={2} />
				<Cloud position={[-6, 31, -12]} s={1.3} />
				<Cloud position={[-10, 18, 8]} s={1.8} />
				<group position={leoPos} rotation={[0, camA + 0.5 - 0.25, Math.sin(f * 0.05) * 0.08]}>
					<Character {...LEO} headScale={inf.s} headWobble={inf.wob} expression={f < ring ? 'happy' : f < ans ? 'shocked' : f < pop ? 'smug' : 'panic'} walk={Math.sin(f * 0.15) * 0.6} blink={blinkAt(f, 1)} armRaise={f > ring ? 0.55 : 0}>
						{f > ring && <Phone position={[0.55, 2.05, 0.35]} ring={f < q ? f : 0} />}
					</Character>
				</group>
			</Stage>
			<Tag text={f < ring ? 'MAINTENANT' : f < pop ? 'APPEL : MAMAN' : 'MENSONGE N°4'} f={f} from={f < ring ? 4 : f < pop ? ring : pop + 3} />
			<Bubble text="T'ES OÙ ?" f={f} from={q} until={ans - 2} x={540} y={520} phone />
			<Bubble text="À LA BIBLIOTHÈQUE." f={f} from={ans} until={pop - 1} x={540} y={520} tail="left" />
			<BigNum text="x20" f={f} from={pop + 3} />
			<Flash f={f} at={pop} />
			{f > end && (
				<AbsoluteFill style={{background: '#000', opacity: interpolate(f - end, [0, 6], [0, 1], {extrapolateRight: 'clamp'}), justifyContent: 'center', alignItems: 'center'}}>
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
	{start: 'c2', render: (p) => <SceneLeoIntro {...p} />},
	{start: 'c4', render: (p) => <SceneSchool {...p} />},
	{start: 'c5', render: (p) => <SceneTeacher {...p} />},
	{
		start: 'c7',
		render: (p) => (
			<LeoDeskShot {...p} from={1} to={1.9} at={ce('c7') - p.o + 4} bubble="OUI !" bubbleAt={cs('c7') - p.o + 8} tag="MENSONGE N°1" num="x2" expr={['smug', 'shocked']} />
		),
	},
	{start: 'c9', render: (p) => <SceneClassWide {...p} />},
	{
		start: 'c10',
		render: (p) => (
			<LeoDeskShot {...p} from={1.9} to={3} at={ce('c10') - p.o + 4} bubble="C'EST UNE ALLERGIE." bubbleAt={cs('c10') - p.o + 12} tag="MENSONGE N°2" num="x3" expr={['worried', 'panic']} />
		),
	},
	{start: 'c12', render: (p) => <SceneDirector {...p} />},
	{
		start: 'c14',
		render: (p) => (
			<LeoDeskShot {...p} ceiling from={3} to={4.5} at={ce('c14') - p.o + 4} bubble="SUPER BIEN !" bubbleAt={cs('c14') - p.o + 12} tag="MENSONGE N°3" num="x10" expr={['worried', 'panic']} />
		),
	},
	{start: 'c16', render: (p) => <SceneSky {...p} />},
];

const currentWord = (t: number) => {
	for (let i = 0; i < T.words.length; i++) {
		const w = T.words[i];
		const next = T.words[i + 1];
		const until = next ? Math.min(next.start, w.end + 0.35) : w.end + 0.35;
		if (t >= w.start && t < until) return {w, i};
	}
	return null;
};

/** Sound effects, timed from the voice timeline (in frames). */
const sfxList = (): {file: string; at: number; vol: number}[] => {
	const mensEnd = T.words.find((w) => w.start >= chunk('c1').start && /mens/i.test(w.text))?.end ?? 1.6;
	const townPop = Math.round(mensEnd * FPS) + 6 + 10;
	const list = [
		{file: 'inflate.wav', at: townPop - 2, vol: 0.55},
		{file: 'pop.wav', at: townPop + 8, vol: 0.5},
		{file: 'ring.wav', at: cs('c17'), vol: 0.35},
	];
	for (const id of ['c2', 'c4', 'c5', 'c7', 'c9', 'c10', 'c12', 'c14', 'c16']) list.push({file: 'whoosh.wav', at: cs(id) - 3, vol: 0.35});
	for (const id of ['c7', 'c10']) {
		list.push({file: 'inflate.wav', at: ce(id) + 2, vol: 0.6});
		list.push({file: 'pop.wav', at: ce(id) + 12, vol: 0.5});
	}
	list.push({file: 'inflate.wav', at: ce('c14') + 2, vol: 0.6});
	list.push({file: 'crash.wav', at: ce('c14') + 9, vol: 0.75});
	list.push({file: 'inflate.wav', at: ce('c19') + 6, vol: 0.65});
	list.push({file: 'pop.wav', at: ce('c19') + 16, vol: 0.6});
	return list;
};

export const TeteGonfle: React.FC = () => {
	const frame = useCurrentFrame();
	const {durationInFrames} = useVideoConfig();
	const starts = SCENES.map((s, i) => (i === 0 ? 0 : cs(s.start)));
	let idx = starts.findIndex((s, i) => frame >= s && (i === starts.length - 1 || frame < starts[i + 1]));
	if (idx < 0) idx = 0;
	const o = starts[idx];
	const cw = currentWord(frame / FPS);
	const isEnd = idx === SCENES.length - 1 && frame > ce('c19') + 30;
	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			<FontFaces />
			{SCENES[idx].render({f: frame - o, o})}
			{!isEnd && <Caption word={cw ? cw.w.text : null} age={cw ? frame - Math.round(cw.w.start * FPS) : 0} />}
			{T.hasAudio && <Audio src={staticFile('voix.wav')} />}
			<Audio src={staticFile('sfx/music.wav')} volume={(f) => interpolate(f, [0, 10, durationInFrames - 40, durationInFrames - 10], [0, 0.11, 0.11, 0], {extrapolateRight: 'clamp'})} />
			{sfxList().map((s, i) => (
				<Sequence key={i} from={Math.max(0, s.at)} durationInFrames={Math.max(1, durationInFrames - Math.max(0, s.at))}>
					<Audio src={staticFile(`sfx/${s.file}`)} volume={s.vol} />
				</Sequence>
			))}
		</AbsoluteFill>
	);
};
