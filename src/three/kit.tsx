import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// ---------- Geometry / material caches ----------
const geoCache = new Map<string, THREE.BufferGeometry>();
export const rbox = (w: number, h: number, d: number, r = 0.08) => {
	const k = `${w}|${h}|${d}|${r}`;
	if (!geoCache.has(k)) {
		geoCache.set(k, new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2, h / 2, d / 2)));
	}
	return geoCache.get(k)!;
};

const matCache = new Map<string, THREE.Material>();
export const mat = (color: string, rough = 0.75) => {
	const k = `${color}|${rough}`;
	if (!matCache.has(k)) {
		matCache.set(k, new THREE.MeshStandardMaterial({color, roughness: rough, metalness: 0}));
	}
	return matCache.get(k)!;
};

type V3 = [number, number, number];

export const Box: React.FC<{
	size: V3;
	position?: V3;
	rotation?: V3;
	color: string;
	r?: number;
	rough?: number;
	shadow?: boolean;
}> = ({size, position, rotation, color, r = 0.06, rough, shadow = true}) => (
	<mesh
		geometry={rbox(size[0], size[1], size[2], r)}
		material={mat(color, rough)}
		position={position}
		rotation={rotation}
		castShadow={shadow}
		receiveShadow
	/>
);

// ---------- Canvas textures (signs, floors, boards) ----------
const texCache = new Map<string, THREE.Texture>();
export const canvasTex = (
	key: string,
	w: number,
	h: number,
	draw: (ctx: CanvasRenderingContext2D) => void,
	repeat?: [number, number],
) => {
	if (texCache.has(key)) return texCache.get(key)!;
	const c = document.createElement('canvas');
	c.width = w;
	c.height = h;
	const ctx = c.getContext('2d')!;
	draw(ctx);
	const t = new THREE.CanvasTexture(c);
	t.colorSpace = THREE.SRGBColorSpace;
	t.anisotropy = 8;
	if (repeat) {
		t.wrapS = t.wrapT = THREE.RepeatWrapping;
		t.repeat.set(repeat[0], repeat[1]);
	}
	texCache.set(key, t);
	return t;
};

export const cobbleTex = (rep: [number, number]) =>
	canvasTex(
		`cobble${rep}`,
		512,
		512,
		(ctx) => {
			ctx.fillStyle = '#cfc8bd';
			ctx.fillRect(0, 0, 512, 512);
			const s = 64;
			for (let y = 0; y < 8; y++) {
				for (let x = 0; x < 8; x++) {
					const off = y % 2 ? s / 2 : 0;
					const shade = 222 + ((x * 7 + y * 13) % 5) * 4;
					ctx.fillStyle = `rgb(${shade},${shade - 4},${shade - 12})`;
					ctx.beginPath();
					ctx.roundRect(x * s + off + 3, y * s + 3, s - 6, s - 6, 10);
					ctx.fill();
				}
			}
		},
		rep,
	);

export const woodTex = (rep: [number, number]) =>
	canvasTex(
		`wood${rep}`,
		512,
		512,
		(ctx) => {
			for (let i = 0; i < 8; i++) {
				const g = 110 + ((i * 37) % 30);
				ctx.fillStyle = `rgb(${g + 40},${g - 5},${g - 50})`;
				ctx.fillRect(0, i * 64, 512, 64);
				ctx.fillStyle = 'rgba(0,0,0,0.25)';
				ctx.fillRect(0, i * 64, 512, 3);
				ctx.fillRect(((i * 173) % 400) + 50, i * 64, 3, 64);
			}
		},
		rep,
	);

export const textTex = (
	text: string,
	opts: {bg: string; fg: string; w?: number; h?: number; font?: number; border?: string},
) =>
	canvasTex(`txt|${text}|${opts.bg}|${opts.fg}|${opts.border}`, opts.w ?? 1024, opts.h ?? 256, (ctx) => {
		const W = opts.w ?? 1024;
		const H = opts.h ?? 256;
		ctx.fillStyle = opts.bg;
		ctx.fillRect(0, 0, W, H);
		if (opts.border) {
			ctx.strokeStyle = opts.border;
			ctx.lineWidth = 24;
			ctx.strokeRect(12, 12, W - 24, H - 24);
		}
		ctx.fillStyle = opts.fg;
		ctx.font = `900 ${opts.font ?? 150}px Inter, Arial, sans-serif`;
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		const lines = text.split('\n');
		const lh = (opts.font ?? 150) * 1.1;
		lines.forEach((l, i) => ctx.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * lh));
	});

// ---------- Character ----------
export type Expression = 'neutral' | 'happy' | 'smug' | 'shocked' | 'worried' | 'angry' | 'panic';

export type CharProps = {
	position?: V3;
	rotationY?: number;
	shirt: string;
	pants?: string;
	skin?: string;
	hair?: string;
	hairStyle?: 'flat' | 'spiky' | 'bun' | 'cap' | 'bald';
	expression?: Expression;
	headScale?: number;
	headWobble?: number; // radians
	walk?: number; // phase, 0 = standing
	armRaise?: number; // 0..1 right arm up
	mustache?: boolean;
	glasses?: boolean;
	blink?: boolean;
	talk?: number; // 0..1 mouth open
	scale?: number;
	children?: React.ReactNode;
};

const Eye: React.FC<{x: number; big: boolean; blink: boolean}> = ({x, big, blink}) => {
	const r = big ? 0.075 : 0.05;
	return (
		<group position={[x, 0.06, 0.301]} scale={[1, blink ? 0.12 : 1, 1]}>
			{big && (
				<mesh position={[0, 0, -0.005]}>
					<circleGeometry args={[r * 1.6, 24]} />
					<meshBasicMaterial color="#ffffff" />
				</mesh>
			)}
			<mesh>
				<circleGeometry args={[r, 24]} />
				<meshBasicMaterial color="#1a1412" />
			</mesh>
			<mesh position={[r * 0.35, r * 0.35, 0.002]}>
				<circleGeometry args={[r * 0.32, 16]} />
				<meshBasicMaterial color="#ffffff" />
			</mesh>
		</group>
	);
};

const Brow: React.FC<{x: number; tilt: number; y: number}> = ({x, tilt, y}) => (
	<mesh position={[x, y, 0.302]} rotation={[0, 0, tilt]}>
		<planeGeometry args={[0.13, 0.028]} />
		<meshBasicMaterial color="#3a2a20" />
	</mesh>
);

const Mouth: React.FC<{expression: Expression; talk: number}> = ({expression, talk}) => {
	const open = expression === 'shocked' || expression === 'panic' ? 1 : talk;
	if (open > 0.15) {
		return (
			<group position={[0, -0.14, 0.302]} scale={[expression === 'panic' ? 1.4 : 1, 0.5 + open * 0.8, 1]}>
				<mesh>
					<circleGeometry args={[0.065, 24]} />
					<meshBasicMaterial color="#3b0d10" />
				</mesh>
				<mesh position={[0, -0.03, 0.001]} scale={[1, 0.5, 1]}>
					<circleGeometry args={[0.04, 16]} />
					<meshBasicMaterial color="#e0566b" />
				</mesh>
			</group>
		);
	}
	if (expression === 'happy' || expression === 'smug') {
		return (
			<mesh position={[expression === 'smug' ? 0.04 : 0, -0.13, 0.302]} rotation={[0, 0, Math.PI + (expression === 'smug' ? 0.25 : 0)]}>
				<ringGeometry args={[0.07, 0.095, 24, 1, 0, Math.PI]} />
				<meshBasicMaterial color="#2a1a14" side={THREE.DoubleSide} />
			</mesh>
		);
	}
	if (expression === 'worried' || expression === 'angry') {
		return (
			<mesh position={[0, -0.17, 0.302]}>
				<ringGeometry args={[0.06, 0.082, 24, 1, 0, Math.PI]} />
				<meshBasicMaterial color="#2a1a14" side={THREE.DoubleSide} />
			</mesh>
		);
	}
	return (
		<mesh position={[0, -0.14, 0.302]}>
			<planeGeometry args={[0.12, 0.024]} />
			<meshBasicMaterial color="#2a1a14" />
		</mesh>
	);
};

export const Character: React.FC<CharProps> = ({
	position = [0, 0, 0],
	rotationY = 0,
	shirt,
	pants = '#3b4f7a',
	skin = '#e8c9a0',
	hair = '#7a4a26',
	hairStyle = 'flat',
	expression = 'neutral',
	headScale = 1,
	headWobble = 0,
	walk = 0,
	armRaise = 0,
	mustache,
	glasses,
	blink = false,
	talk = 0,
	scale = 1,
	children,
}) => {
	const swing = Math.sin(walk) * 0.5;
	const bob = walk ? Math.abs(Math.cos(walk)) * 0.04 : 0;
	const big = expression === 'shocked' || expression === 'panic' || expression === 'happy';
	const browY = expression === 'shocked' || expression === 'panic' ? 0.24 : 0.19;
	const browTilt = expression === 'angry' ? 0.35 : expression === 'worried' || expression === 'panic' ? -0.3 : 0;
	const smugTilt = expression === 'smug' ? 0.2 : 0;

	const head = useMemo(
		() => (
			<group>
				<Box size={[0.6, 0.6, 0.6]} position={[0, 0, 0]} color={skin} r={0.1} />
				{hairStyle === 'flat' && <Box size={[0.64, 0.2, 0.64]} position={[0, 0.27, -0.02]} color={hair} r={0.08} />}
				{hairStyle === 'spiky' && (
					<group position={[0, 0.27, -0.03]}>
						<Box size={[0.64, 0.18, 0.62]} color={hair} r={0.08} />
						{[-0.2, 0, 0.2].map((x, i) => (
							<Box key={i} size={[0.2, 0.2, 0.3]} position={[x, 0.12, 0.08 - i * 0.03]} rotation={[0.3, 0, x * -1.2]} color={hair} r={0.07} />
						))}
					</group>
				)}
				{hairStyle === 'bun' && (
					<group>
						<Box size={[0.64, 0.22, 0.64]} position={[0, 0.26, -0.02]} color={hair} r={0.08} />
						<Box size={[0.64, 0.5, 0.14]} position={[0, 0.0, -0.28]} color={hair} r={0.06} />
						<Box size={[0.24, 0.24, 0.24]} position={[0, 0.42, -0.12]} color={hair} r={0.1} />
					</group>
				)}
				{hairStyle === 'cap' && (
					<group>
						<Box size={[0.66, 0.2, 0.66]} position={[0, 0.3, 0]} color="#1d2a4d" r={0.06} />
						<Box size={[0.5, 0.04, 0.28]} position={[0, 0.22, 0.4]} color="#162038" r={0.02} />
						<Box size={[0.12, 0.1, 0.02]} position={[0, 0.32, 0.335]} color="#d9b23a" r={0.01} />
					</group>
				)}
			</group>
		),
		[skin, hair, hairStyle],
	);

	return (
		<group position={[position[0], position[1] + bob, position[2]]} rotation={[0, rotationY, 0]} scale={scale}>
			{/* legs */}
			<group position={[-0.15, 0.85, 0]} rotation={[swing, 0, 0]}>
				<Box size={[0.26, 0.85, 0.3]} position={[0, -0.42, 0]} color={pants} />
				<Box size={[0.28, 0.12, 0.36]} position={[0, -0.82, 0.03]} color="#8a8a8a" />
			</group>
			<group position={[0.15, 0.85, 0]} rotation={[-swing, 0, 0]}>
				<Box size={[0.26, 0.85, 0.3]} position={[0, -0.42, 0]} color={pants} />
				<Box size={[0.28, 0.12, 0.36]} position={[0, -0.82, 0.03]} color="#8a8a8a" />
			</group>
			{/* torso */}
			<Box size={[0.66, 0.75, 0.36]} position={[0, 1.22, 0]} color={shirt} />
			{/* arms */}
			<group position={[-0.43, 1.52, 0]} rotation={[-swing, 0, -0.08]}>
				<Box size={[0.2, 0.7, 0.24]} position={[0, -0.32, 0]} color={shirt} />
				<Box size={[0.18, 0.14, 0.2]} position={[0, -0.72, 0]} color={skin} />
			</group>
			<group position={[0.43, 1.52, 0]} rotation={[swing - armRaise * 2.6, 0, 0.08 + armRaise * 0.3]}>
				<Box size={[0.2, 0.7, 0.24]} position={[0, -0.32, 0]} color={shirt} />
				<Box size={[0.18, 0.14, 0.2]} position={[0, -0.72, 0]} color={skin} />
			</group>
			{children}
			{/* head – pivot at neck so it inflates upward */}
			<group position={[0, 1.6, 0]} rotation={[0, 0, headWobble + smugTilt * 0.3]} scale={headScale}>
				<group position={[0, 0.3, 0]}>
					{head}
					<Eye x={-0.13} big={big} blink={blink} />
					<Eye x={0.13} big={big} blink={blink} />
					<Brow x={-0.13} tilt={-browTilt + smugTilt} y={browY} />
					<Brow x={0.13} tilt={browTilt} y={browY + smugTilt * 0.1} />
					<Mouth expression={expression} talk={talk} />
					{mustache && <Box size={[0.26, 0.06, 0.04]} position={[0, -0.07, 0.31]} color="#3a2416" r={0.02} shadow={false} />}
					{glasses && (
						<group position={[0, 0.06, 0.31]}>
							{[-0.13, 0.13].map((x) => (
								<mesh key={x} position={[x, 0, 0]}>
									<ringGeometry args={[0.085, 0.105, 24]} />
									<meshBasicMaterial color="#222" />
								</mesh>
							))}
						</group>
					)}
				</group>
			</group>
		</group>
	);
};

// ---------- House ----------
export const House: React.FC<{position: V3; w?: number; h?: number; wall: string; roof: string; rotationY?: number; door?: string; night?: boolean}> = ({
	position,
	w = 3,
	h = 3.2,
	wall,
	roof,
	rotationY = 0,
	door = '#7a4a2a',
	night,
}) => (
	<group position={position} rotation={[0, rotationY, 0]}>
		<Box size={[w, h, 3]} position={[0, h / 2, 0]} color={wall} r={0.04} />
		<mesh position={[0, h + 0.55, 0]} rotation={[0, 0, 0]} castShadow receiveShadow material={mat(roof, 0.8)}>
			<cylinderGeometry args={[0.05, 1.9, 1.1, 4, 1]} />
		</mesh>
		<Box size={[w + 0.3, 0.15, 3.3]} position={[0, h + 0.05, 0]} color={roof} r={0.03} />
		{[-w / 4, w / 4].map((x) => (
			<group key={x}>
				<Box size={[0.6, 0.7, 0.08]} position={[x, h * 0.72, 1.52]} color="#f4f1ea" r={0.02} />
				{night ? (
					<mesh position={[x, h * 0.72, 1.59]}>
						<planeGeometry args={[0.48, 0.58]} />
						<meshBasicMaterial color={(Math.round(position[0] * 7 + position[2] * 3 + x * 5) & 3) === 0 ? '#2a3350' : '#ffd27a'} />
					</mesh>
				) : (
					<Box size={[0.48, 0.58, 0.06]} position={[x, h * 0.72, 1.55]} color="#9cc1de" r={0.02} rough={0.2} />
				)}
			</group>
		))}
		<Box size={[0.7, 1.3, 0.08]} position={[0, 0.65, 1.52]} color={door} r={0.03} />
	</group>
);
