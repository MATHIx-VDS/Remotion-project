import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Box, canvasTex, woodTex} from './kit';

type V3 = [number, number, number];

export const NIGHT_BG = '#0b1430';

/** Moon + stars, placed far away. */
export const NightSky: React.FC<{moon?: V3}> = ({moon = [-18, 30, -70]}) => {
	const stars = useMemo(() => {
		const g = new THREE.BufferGeometry();
		const pts: number[] = [];
		let seed = 11;
		const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
		for (let i = 0; i < 700; i++) {
			const th = rnd() * Math.PI * 2;
			const ph = rnd() * Math.PI * 0.45;
			const r = 120;
			pts.push(Math.cos(th) * Math.sin(ph) * r, Math.cos(ph) * r * 0.9 + 5, Math.sin(th) * Math.sin(ph) * r);
		}
		g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
		return g;
	}, []);
	return (
		<group>
			<points geometry={stars}>
				<pointsMaterial color="#ffffff" size={0.45} sizeAttenuation fog={false} />
			</points>
			<mesh position={moon}>
				<sphereGeometry args={[4, 32, 32]} />
				<meshBasicMaterial color="#fff3cf" fog={false} />
			</mesh>
			<mesh position={moon}>
				<sphereGeometry args={[5.5, 32, 32]} />
				<meshBasicMaterial color="#fff3cf" transparent opacity={0.12} fog={false} />
			</mesh>
		</group>
	);
};

const clockTex = () =>
	canvasTex('clock3', 256, 256, (ctx) => {
		ctx.fillStyle = '#fbf7ee';
		ctx.beginPath();
		ctx.arc(128, 128, 124, 0, Math.PI * 2);
		ctx.fill();
		ctx.strokeStyle = '#222';
		ctx.lineWidth = 10;
		ctx.stroke();
		for (let i = 0; i < 12; i++) {
			const a = (i / 12) * Math.PI * 2;
			ctx.fillStyle = '#222';
			ctx.fillRect(128 + Math.cos(a) * 96 - 5, 128 + Math.sin(a) * 96 - 5, 10, 10);
		}
		ctx.lineCap = 'round';
		ctx.lineWidth = 14;
		ctx.beginPath();
		ctx.moveTo(128, 128);
		ctx.lineTo(128 + 62, 128); // hour hand -> 3
		ctx.stroke();
		ctx.lineWidth = 9;
		ctx.beginPath();
		ctx.moveTo(128, 128);
		ctx.lineTo(128, 128 - 92); // minute hand -> 12
		ctx.stroke();
		ctx.fillStyle = '#d6232a';
		ctx.beginPath();
		ctx.arc(128, 128, 12, 0, Math.PI * 2);
		ctx.fill();
	});

/** Armchair facing +Z. */
export const Armchair: React.FC<{position: V3; rotationY?: number}> = ({position, rotationY = 0}) => (
	<group position={position} rotation={[0, rotationY, 0]}>
		<Box size={[1.5, 0.55, 1.3]} position={[0, 0.28, 0]} color="#7a3b3b" r={0.12} />
		<Box size={[1.5, 1.3, 0.35]} position={[0, 0.9, -0.5]} color="#8a4545" r={0.14} />
		<Box size={[0.3, 0.6, 1.3]} position={[-0.68, 0.75, 0]} color="#8a4545" r={0.12} />
		<Box size={[0.3, 0.6, 1.3]} position={[0.68, 0.75, 0]} color="#8a4545" r={0.12} />
	</group>
);

/** Living room. `light` 0 = dark (moonlight only), 1 = lamp on. Stairs on the left, front door on the right. */
export const Salon: React.FC<{light: number}> = ({light}) => {
	const steps = 9;
	return (
		<group>
			<mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
				<planeGeometry args={[24, 24]} />
				<meshStandardMaterial map={woodTex([5, 5])} roughness={0.8} />
			</mesh>
			{/* rug */}
			<Box size={[3.6, 0.03, 2.4]} position={[0.6, 0.015, -0.2]} color="#b5523b" r={0.01} shadow={false} />
			{/* walls */}
			<Box size={[12, 6, 0.3]} position={[0, 3, -4]} color="#e6d3b3" r={0.02} />
			<Box size={[0.3, 6, 14]} position={[-5.5, 3, 2.5]} color="#dccaa8" r={0.02} />
			<Box size={[0.3, 6, 14]} position={[5.5, 3, 2.5]} color="#dccaa8" r={0.02} />
			<Box size={[12, 0.35, 0.32]} position={[0, 0.18, -3.98]} color="#7a5a3c" r={0.02} />
			{/* window with the night outside */}
			<group position={[-1.6, 2.7, -3.83]}>
				<Box size={[1.9, 1.9, 0.08]} color="#f4efe4" r={0.02} />
				<mesh position={[0, 0, 0.05]}>
					<planeGeometry args={[1.6, 1.6]} />
					<meshBasicMaterial color="#14214a" />
				</mesh>
				<mesh position={[0.35, 0.35, 0.06]}>
					<circleGeometry args={[0.22, 32]} />
					<meshBasicMaterial color="#fff3cf" />
				</mesh>
				<Box size={[0.06, 1.6, 0.04]} position={[0, 0, 0.08]} color="#f4efe4" r={0.01} />
				<Box size={[1.6, 0.06, 0.04]} position={[0, 0, 0.08]} color="#f4efe4" r={0.01} />
			</group>
			{/* clock at 3:00 */}
			<mesh position={[1.3, 3.6, -3.83]}>
				<circleGeometry args={[0.45, 48]} />
				<meshStandardMaterial map={clockTex()} roughness={0.6} />
			</mesh>
			{/* picture frames */}
			<Box size={[0.9, 0.7, 0.05]} position={[3.4, 2.8, -3.83]} color="#6b4a2e" r={0.02} />
			<Box size={[0.75, 0.55, 0.05]} position={[3.4, 2.8, -3.8]} color="#8fb8e0" r={0.02} />
			{/* armchair + floor lamp */}
			<Armchair position={[2.4, 0, -2.2]} rotationY={-0.35} />
			<group position={[3.7, 0, -2.9]}>
				<mesh position={[0, 1, 0]} castShadow>
					<cylinderGeometry args={[0.04, 0.04, 2, 12]} />
					<meshStandardMaterial color="#333" />
				</mesh>
				<mesh position={[0, 0.04, 0]}>
					<cylinderGeometry args={[0.3, 0.3, 0.08, 24]} />
					<meshStandardMaterial color="#333" />
				</mesh>
				<mesh position={[0, 2.05, 0]}>
					<cylinderGeometry args={[0.3, 0.45, 0.5, 24, 1, true]} />
					<meshStandardMaterial color="#f3e2b8" emissive="#ffcf7a" emissiveIntensity={light * 0.9} side={THREE.DoubleSide} />
				</mesh>
				{light > 0 && <pointLight position={[0, 1.8, 0.4]} color="#ffd08a" intensity={26 * light} distance={16} decay={1.5} castShadow={false} />}
			</group>
			{/* front fill: warm room light once on, cold moon fill while dark */}
			{light > 0 ? (
				<pointLight position={[0.5, 4.2, 6]} color="#ffdcae" intensity={45 * light} distance={22} decay={1.3} />
			) : (
				<pointLight position={[0.5, 3.5, 7]} color="#7f9be8" intensity={14} distance={20} decay={1.3} />
			)}
			{/* side table + plant */}
			<Box size={[0.7, 0.7, 0.7]} position={[0.9, 0.35, -3.3]} color="#9a6b42" r={0.04} />
			<mesh position={[0.9, 0.95, -3.3]}>
				<cylinderGeometry args={[0.18, 0.14, 0.4, 16]} />
				<meshStandardMaterial color="#c7643c" />
			</mesh>
			<Box size={[0.5, 0.5, 0.5]} position={[0.9, 1.35, -3.3]} color="#4f8a4f" r={0.22} />
			{/* stairs going up along the left wall */}
			{Array.from({length: steps}).map((_, i) => (
				<Box key={i} size={[1.6, 0.35 * (i + 1), 0.55]} position={[-4.55, (0.35 * (i + 1)) / 2, 2.4 - i * 0.55]} color={i % 2 ? '#a77a4f' : '#b5875a'} r={0.02} />
			))}
			<Box size={[0.08, 3.6, 0.08]} position={[-3.72, 1.8 + 0.35, 2.4]} color="#6b4a2e" r={0.02} />
			<mesh position={[-3.72, 2.0 + 1.6, -0.1]} rotation={[0.56, 0, 0]}>
				<boxGeometry args={[0.08, 0.08, 5.6]} />
				<meshStandardMaterial color="#6b4a2e" />
			</mesh>
			{/* front door on the right wall */}
			<Box size={[0.12, 2.6, 1.3]} position={[5.32, 1.3, 2.2]} color="#5b3a26" r={0.03} />
			<Box size={[0.14, 0.12, 0.12]} position={[5.24, 1.3, 1.7]} color="#d9b23a" r={0.03} />
		</group>
	);
};

/** Front of Léo's house at night. The head pokes through the ground-floor window (x = -1.6). */
export const HouseFront: React.FC<{broken: number}> = ({broken}) => (
	<group>
		<mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
			<planeGeometry args={[60, 60]} />
			<meshStandardMaterial color="#3d5a3b" roughness={1} />
		</mesh>
		<Box size={[1.4, 0.04, 8]} position={[1.6, 0.02, 4]} color="#a89f90" r={0.01} />
		<Box size={[9, 6.4, 6]} position={[0, 3.2, -3]} color="#e9dcc4" r={0.05} />
		<mesh position={[0, 7.4, -3]} rotation={[0, Math.PI / 4, 0]} castShadow material={new THREE.MeshStandardMaterial({color: '#b5523b', roughness: 0.8})}>
			<cylinderGeometry args={[0.1, 6.6, 2.4, 4, 1]} />
		</mesh>
		{/* door */}
		<Box size={[1.3, 2.4, 0.1]} position={[1.6, 1.2, 0.02]} color="#5b3a26" r={0.03} />
		{/* windows, lit */}
		{[
			[-1.6, 4.6],
			[1.6, 4.6],
			[3.4, 1.7],
		].map(([x, y]) => (
			<group key={`${x}${y}`}>
				<Box size={[1.4, 1.4, 0.1]} position={[x, y, 0.02]} color="#f4efe4" r={0.03} />
				<mesh position={[x, y, 0.08]}>
					<planeGeometry args={[1.15, 1.15]} />
					<meshBasicMaterial color="#ffd27a" />
				</mesh>
			</group>
		))}
		{/* the broken window: frame bits flying */}
		<group position={[-1.6, 1.7, 0.1]}>
			{broken < 0.05 ? (
				<>
					<Box size={[1.4, 1.4, 0.1]} position={[0, 0, -0.08]} color="#f4efe4" r={0.03} />
					<mesh position={[0, 0, -0.02]}>
						<planeGeometry args={[1.15, 1.15]} />
						<meshBasicMaterial color="#ffd27a" />
					</mesh>
				</>
			) : (
				Array.from({length: 10}).map((_, i) => {
					const a = (i / 10) * Math.PI * 2;
					const d = broken * (2 + (i % 3));
					return (
						<Box
							key={i}
							size={[0.5, 0.12, 0.1]}
							position={[Math.cos(a) * (0.7 + d), Math.sin(a) * (0.7 + d) - broken * broken * 3, 0.3 + d * 0.8]}
							rotation={[d * 2, d, a]}
							color="#f4efe4"
							r={0.02}
						/>
					);
				})
			)}
		</group>
		{/* bushes */}
		<Box size={[1.6, 0.9, 0.9]} position={[-3.6, 0.45, 0.8]} color="#2f5a35" r={0.4} />
		<Box size={[1.2, 0.8, 0.9]} position={[3.9, 0.4, 0.9]} color="#2f5a35" r={0.38} />
	</group>
);

export const GardenWall: React.FC<{position: V3}> = ({position}) => (
	<group position={position}>
		{Array.from({length: 7}).map((_, i) => (
			<Box key={i} size={[1.4, 1.8, 0.5]} position={[-4.2 + i * 1.42, 0.9, 0]} color={i % 2 ? '#a39a8c' : '#988f81'} r={0.05} />
		))}
		<Box size={[10, 0.15, 0.62]} position={[0, 1.86, 0]} color="#7f776b" r={0.04} />
	</group>
);
