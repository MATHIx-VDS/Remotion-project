import React from 'react';
import * as THREE from 'three';
import {Box, House, canvasTex, cobbleTex, mat, textTex, woodTex, Character} from './kit';

type V3 = [number, number, number];

export const Ground: React.FC<{size?: number; rep?: number}> = ({size = 80, rep = 20}) => (
	<mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
		<planeGeometry args={[size, size]} />
		<meshStandardMaterial map={cobbleTex([rep, rep])} roughness={0.95} />
	</mesh>
);

export const Lamp: React.FC<{position: V3; night?: boolean}> = ({position, night}) => (
	<group position={position}>
		{night && <pointLight position={[0, 2.8, 0]} color="#ffc777" intensity={9} distance={9} decay={1.6} />}
		{night && (
			<mesh position={[0, 3.05, 0]}>
				<boxGeometry args={[0.38, 0.38, 0.38]} />
				<meshBasicMaterial color="#ffe2a0" />
			</mesh>
		)}
		<mesh position={[0, 1.6, 0]} castShadow material={mat('#7fae8a')}>
			<cylinderGeometry args={[0.06, 0.08, 3.2, 12]} />
		</mesh>
		<Box size={[0.5, 0.12, 0.5]} position={[0, 3.25, 0]} color="#7fae8a" />
		<Box size={[0.36, 0.36, 0.36]} position={[0, 3.05, 0]} color="#f6f0dc" r={0.04} />
	</group>
);

const HOUSES: {wall: string; roof: string}[] = [
	{wall: '#f2ead8', roof: '#e07a5f'},
	{wall: '#dbe7f0', roof: '#8fc59a'},
	{wall: '#f5e3a8', roof: '#e07a5f'},
	{wall: '#e9dcef', roof: '#7fa6cf'},
	{wall: '#f2ead8', roof: '#8fc59a'},
	{wall: '#dbe7f0', roof: '#e8a15c'},
];

/** A street lined with houses on both sides, running along -Z. */
export const Street: React.FC<{count?: number; night?: boolean}> = ({count = 6, night}) => (
	<group>
		<Ground />
		{Array.from({length: count}).map((_, i) => (
			<React.Fragment key={i}>
				<House position={[-4.8, 0, 4 - i * 3.3]} rotationY={Math.PI / 2} wall={HOUSES[i % 6].wall} roof={HOUSES[i % 6].roof} night={night} />
				<House position={[4.8, 0, 4 - i * 3.3]} rotationY={-Math.PI / 2} wall={HOUSES[(i + 3) % 6].wall} roof={HOUSES[(i + 3) % 6].roof} night={night} />
			</React.Fragment>
		))}
		<Lamp position={[-2.9, 0, 2]} night={night} />
		<Lamp position={[2.9, 0, -4]} night={night} />
		<Lamp position={[-2.9, 0, -10]} night={night} />
		{/* market awning */}
		<group position={[-3.2, 0, -3]} rotation={[0, Math.PI / 2, 0]}>
			{[...Array(6)].map((_, k) => (
				<Box key={k} size={[0.36, 0.07, 1.02]} position={[-0.92 + k * 0.37, 2.42, 0.4]} rotation={[0.5, 0, 0]} color={k % 2 ? '#ffffff' : '#e05a4f'} r={0.01} />
			))}
		</group>
	</group>
);

// cylinder is Y-up; rotate sign disc to face +Z
export const SignDisc: React.FC<{position: V3; text: string; scale?: number; rotY?: number}> = ({position, text, scale = 1, rotY = 0}) => {
	const tex = canvasTex(`nosign|${text}`, 512, 512, (ctx) => {
		ctx.fillStyle = '#ffffff';
		ctx.fillRect(0, 0, 512, 512);
		ctx.save();
		ctx.translate(256, 256);
		ctx.rotate(Math.PI / 4);
		ctx.fillStyle = '#d6232a';
		ctx.fillRect(-300, -30, 600, 60);
		ctx.restore();
		ctx.font = '900 104px Inter, Arial, sans-serif';
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		ctx.lineWidth = 18;
		ctx.strokeStyle = '#ffffff';
		ctx.strokeText(text, 256, 262);
		ctx.fillStyle = '#111111';
		ctx.fillText(text, 256, 262);
	});
	return (
		<group position={position} scale={scale} rotation={[0, rotY, 0]}>
			<mesh position={[0, 1.6, 0]} castShadow material={mat('#7fae8a')}>
				<cylinderGeometry args={[0.07, 0.07, 3.2, 12]} />
			</mesh>
			<group position={[0, 3.4, 0.1]}>
				<mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
					<cylinderGeometry args={[0.95, 0.95, 0.1, 48]} />
					<meshStandardMaterial color="#d6232a" roughness={0.5} />
				</mesh>
				<mesh position={[0, 0, 0.056]}>
					<circleGeometry args={[0.74, 48]} />
					<meshStandardMaterial map={tex} roughness={0.6} />
				</mesh>
			</group>
		</group>
	);
};

export const SchoolBuilding: React.FC = () => {
	const sign = textTex('ÉCOLE', {bg: '#2f4f8f', fg: '#ffffff', w: 1024, h: 256, font: 170});
	return (
		<group>
			<Ground />
			{/* main building */}
			<Box size={[14, 6, 4]} position={[0, 3, -6]} color="#f0dcb8" r={0.05} />
			<Box size={[14.4, 0.3, 4.4]} position={[0, 6.1, -6]} color="#e07a5f" r={0.05} />
			<Box size={[4, 1.8, 4.2]} position={[0, 7, -6]} color="#f0dcb8" r={0.05} />
			<Box size={[4.4, 0.3, 4.6]} position={[0, 7.95, -6]} color="#e07a5f" r={0.05} />
			{/* clock */}
			<mesh position={[0, 7.05, -3.88]}>
				<circleGeometry args={[0.6, 32]} />
				<meshStandardMaterial color="#ffffff" />
			</mesh>
			<Box size={[0.06, 0.45, 0.02]} position={[0, 7.2, -3.86]} color="#222" r={0.01} />
			<Box size={[0.32, 0.06, 0.02]} position={[0.14, 7.05, -3.86]} color="#222" r={0.01} />
			{/* sign */}
			<mesh position={[0, 5.2, -3.95]}>
				<planeGeometry args={[4.4, 1.1]} />
				<meshStandardMaterial map={sign} roughness={0.5} />
			</mesh>
			{/* windows */}
			{[-5.4, -3.2, 3.2, 5.4].map((x) =>
				[1.8, 3.8].map((y) => (
					<group key={`${x}${y}`}>
						<Box size={[1.2, 1.2, 0.1]} position={[x, y, -3.97]} color="#ffffff" r={0.03} />
						<Box size={[1.0, 1.0, 0.08]} position={[x, y, -3.93]} color="#9cc1de" r={0.02} rough={0.2} />
					</group>
				)),
			)}
			{/* door */}
			<Box size={[2, 2.6, 0.1]} position={[0, 1.3, -3.95]} color="#3f6fb5" r={0.04} />
			<Box size={[0.08, 2.6, 0.12]} position={[0, 1.3, -3.9]} color="#2c4f86" r={0.02} />
			{/* fence */}
			{Array.from({length: 26}).map((_, i) =>
				Math.abs(i - 12.5) < 2 ? null : (
					<Box key={i} size={[0.1, 1.3, 0.1]} position={[-12.5 + i, 0.65, -1]} color="#7fae8a" r={0.03} />
				),
			)}
			<Box size={[9.5, 0.12, 0.12]} position={[-7.75, 1.2, -1]} color="#7fae8a" r={0.03} />
			<Box size={[9.5, 0.12, 0.12]} position={[7.75, 1.2, -1]} color="#7fae8a" r={0.03} />
			<House position={[-11, 0, -7]} wall="#dbe7f0" roof="#8fc59a" />
			<House position={[11, 0, -7]} wall="#f5e3a8" roof="#7fa6cf" />
		</group>
	);
};

export const Classroom: React.FC<{ceilingBreak?: number; noCeiling?: boolean}> = ({ceilingBreak = 0, noCeiling}) => {
	const board = textTex('DEVOIRS :\nexercice 4 p.12', {bg: '#2f5d46', fg: '#f1f1e6', w: 1024, h: 512, font: 80});
	return (
		<group>
			{/* floor */}
			<mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
				<planeGeometry args={[20, 20]} />
				<meshStandardMaterial map={woodTex([4, 4])} roughness={0.8} />
			</mesh>
			{/* walls */}
			<Box size={[16, 5, 0.3]} position={[0, 2.5, -4]} color="#e8ddc8" r={0.02} />
			<Box size={[16, 1.1, 0.32]} position={[0, 0.55, -3.98]} color="#8fc59a" r={0.02} />
			<Box size={[0.3, 5, 16]} position={[-6, 2.5, 2]} color="#e2d6bf" r={0.02} />
			<Box size={[0.3, 5, 16]} position={[6, 2.5, 2]} color="#e2d6bf" r={0.02} />
			{/* windows left wall */}
			{[-1.5, 2.5].map((z) => (
				<group key={z}>
					<Box size={[0.1, 1.6, 1.6]} position={[-5.82, 2.8, z]} color="#ffffff" r={0.02} />
					<Box size={[0.1, 1.4, 1.4]} position={[-5.78, 2.8, z]} color="#bcd9ee" r={0.02} rough={0.2} />
				</group>
			))}
			{/* blackboard */}
			<Box size={[4.4, 2.1, 0.12]} position={[0, 2.6, -3.8]} color="#6b4a2e" r={0.03} />
			<mesh position={[0, 2.6, -3.73]}>
				<planeGeometry args={[4.1, 1.85]} />
				<meshStandardMaterial map={board} roughness={0.9} />
			</mesh>
			{/* door right wall */}
			<Box size={[0.1, 2.6, 1.3]} position={[5.83, 1.3, -2.2]} color="#7a4a2a" r={0.02} />
			{/* back wall */}
			<Box size={[16, 5, 0.3]} position={[0, 2.5, 9.5]} color="#e8ddc8" r={0.02} />
			<Box size={[16, 1.1, 0.32]} position={[0, 0.55, 9.48]} color="#8fc59a" r={0.02} />
			<Box size={[3, 2, 0.1]} position={[-2.5, 2.8, 9.32]} color="#f3b35b" r={0.02} />
			<Box size={[2.4, 1.6, 0.1]} position={[2.6, 2.9, 9.32]} color="#8fb8e0" r={0.02} />
			{/* clock */}
			<mesh position={[3.4, 3.8, -3.83]}>
				<circleGeometry args={[0.35, 32]} />
				<meshStandardMaterial color="#ffffff" />
			</mesh>
			{/* ceiling */}
			{!noCeiling && (
				<group>
					{[-1, 0, 1].map((ix) =>
						[-1, 0, 1].map((iz) => {
							const center = ix === 0 && iz === 0;
							const k = center ? ceilingBreak : Math.abs(ix) + Math.abs(iz) === 1 ? ceilingBreak * 0.15 : 0;
							return (
								<Box
									key={`${ix}${iz}`}
									size={[5.3, 0.25, 5.3]}
									position={[ix * 5.3, 5 + k * 3 + (center ? 0 : 0), iz * 5.3 + 1 + k * (iz + 0.2)]}
									rotation={[k * 0.8, 0, k * 0.5]}
									color="#f4efe4"
									r={0.02}
								/>
							);
						}),
					)}
				</group>
			)}
		</group>
	);
};

export const Desk: React.FC<{position: V3}> = ({position}) => (
	<group position={position}>
		<Box size={[1.3, 0.1, 0.8]} position={[0, 1.0, 0]} color="#c98f55" r={0.03} />
		{[
			[-0.55, -0.32],
			[0.55, -0.32],
			[-0.55, 0.32],
			[0.55, 0.32],
		].map(([x, z], i) => (
			<Box key={i} size={[0.08, 1, 0.08]} position={[x, 0.5, z]} color="#7a7f86" r={0.02} />
		))}
		<Box size={[0.5, 0.04, 0.36]} position={[0.2, 1.07, 0]} color="#ffffff" r={0.01} />
	</group>
);

/** Kid sitting behind a desk. Facing -Z (towards the blackboard) by default. */
export const Student: React.FC<{
	position: V3;
	shirt: string;
	hair: string;
	hairStyle?: 'flat' | 'spiky' | 'bun';
	turn?: number;
	expression?: any;
	skin?: string;
	facing?: number;
	headScale?: number;
	headWobble?: number;
	talk?: number;
	blink?: boolean;
}> = ({position, facing = Math.PI, turn = 0, ...c}) => (
	<group position={position} rotation={[0, facing, 0]}>
		<Desk position={[0, 0, 0.55]} />
		<Character position={[0, -0.45, 0]} rotationY={turn} {...c} />
	</group>
);

export const Cloud: React.FC<{position: V3; s?: number}> = ({position, s = 1}) => (
	<group position={position} scale={s}>
		<Box size={[3, 1, 1.6]} color="#ffffff" r={0.45} shadow={false} />
		<Box size={[1.6, 1.2, 1.4]} position={[-0.5, 0.5, 0]} color="#ffffff" r={0.5} shadow={false} />
		<Box size={[1.4, 1, 1.4]} position={[0.7, 0.35, 0.1]} color="#ffffff" r={0.45} shadow={false} />
	</group>
);

export const MiniTown: React.FC = () => (
	<group>
		<mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
			<planeGeometry args={[200, 200]} />
			<meshStandardMaterial color="#a9c98f" roughness={1} />
		</mesh>
		{Array.from({length: 7}).map((_, i) =>
			Array.from({length: 7}).map((__, j) => {
				const h = HOUSES[(i * 3 + j) % 6];
				return <House key={`${i}${j}`} position={[(i - 3) * 6, 0, (j - 3) * 6]} wall={h.wall} roof={h.roof} rotationY={((i + j) % 2) * Math.PI / 2} />;
			}),
		)}
		{Array.from({length: 7}).map((_, i) => (
			<React.Fragment key={i}>
				<mesh rotation={[-Math.PI / 2, 0, 0]} position={[(i - 3) * 6 + 3, 0.01, 0]} receiveShadow>
					<planeGeometry args={[1.6, 44]} />
					<meshStandardMaterial color="#d9d2c4" />
				</mesh>
				<mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[0, 0.01, (i - 3) * 6 + 3]} receiveShadow>
					<planeGeometry args={[1.6, 44]} />
					<meshStandardMaterial color="#d9d2c4" />
				</mesh>
			</React.Fragment>
		))}
	</group>
);

export const Phone: React.FC<{position: V3; ring: number}> = ({position, ring}) => (
	<group position={position} rotation={[0, 0, Math.sin(ring * 2) * 0.25]}>
		<Box size={[0.32, 0.6, 0.06]} color="#1d1d1f" r={0.05} />
		<mesh position={[0, 0, 0.032]}>
			<planeGeometry args={[0.27, 0.52]} />
			<meshBasicMaterial map={textTex('MAMAN', {bg: '#34c759', fg: '#ffffff', w: 256, h: 512, font: 60})} />
		</mesh>
	</group>
);

export {THREE};
