import React from 'react';
import {AbsoluteFill, interpolate, spring, staticFile, useVideoConfig} from 'remotion';

export const FontFaces: React.FC = () => (
	<style>{`
@font-face { font-family: 'InterX'; font-weight: 900; src: url('${staticFile('Inter-Black.otf')}') format('opentype'); }
@font-face { font-family: 'InterX'; font-weight: 800; src: url('${staticFile('Inter-ExtraBold.otf')}') format('opentype'); }
`}</style>
);

const stroke = (px: number, color = '#000') =>
	Array.from({length: 16})
		.map((_, i) => {
			const a = (i / 16) * Math.PI * 2;
			return `${(Math.cos(a) * px).toFixed(1)}px ${(Math.sin(a) * px).toFixed(1)}px 0 ${color}`;
		})
		.join(',');

/** One word at a time, centred, white with black outline (as in the reference video). */
export const Caption: React.FC<{word: string | null; age: number}> = ({word, age}) => {
	const {fps} = useVideoConfig();
	if (!word) return null;
	const s = spring({frame: age, fps, config: {damping: 14, stiffness: 260}, from: 0.75, to: 1});
	return (
		<AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', top: '58%'}}>
			<div
				style={{
					fontFamily: 'InterX, Inter, sans-serif',
					fontWeight: 800,
					fontSize: 78,
					color: '#fff',
					textShadow: `${stroke(4.5)}, 0 6px 14px rgba(0,0,0,0.35)`,
					transform: `scale(${s})`,
					letterSpacing: -0.5,
					whiteSpace: 'nowrap',
				}}
			>
				{word}
			</div>
		</AbsoluteFill>
	);
};

/** Small yellow label, top-left ("LÉO · 18 ANS"). */
export const Tag: React.FC<{text: string; f: number; from?: number; dark?: boolean}> = ({text, f, from = 0, dark}) => {
	const {fps} = useVideoConfig();
	const k = f - from;
	if (k < 0) return null;
	const s = spring({frame: k, fps, config: {damping: 13, stiffness: 220}});
	return (
		<div
			style={{
				position: 'absolute',
				left: 58,
				top: 330,
				transform: `scale(${s})`,
				transformOrigin: 'left center',
				background: dark ? '#1b1b1b' : '#ffd43b',
				color: dark ? '#fff' : '#111',
				border: `4px solid ${dark ? '#fff' : '#111'}`,
				borderRadius: 12,
				padding: '6px 16px',
				fontFamily: 'InterX, Inter, sans-serif',
				fontWeight: 900,
				fontSize: 40,
				letterSpacing: 0.5,
			}}
		>
			{text}
		</div>
	);
};

/** Comic speech bubble. */
export const Bubble: React.FC<{text: string; f: number; from: number; x?: number; y?: number; tail?: 'left' | 'right' | 'center'; until?: number; phone?: boolean}> = ({
	text,
	f,
	from,
	x = 540,
	y = 560,
	tail = 'center',
	until = Infinity,
	phone,
}) => {
	const {fps} = useVideoConfig();
	const k = f - from;
	if (k < 0 || f > until) return null;
	const s = spring({frame: k, fps, config: {damping: 11, stiffness: 240}});
	const tx = tail === 'left' ? '22%' : tail === 'right' ? '78%' : '50%';
	return (
		<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -100%) scale(${s})`, transformOrigin: `${tx} 100%`}}>
			<div
				style={{
					position: 'relative',
					background: phone ? '#34c759' : '#fff',
					color: phone ? '#fff' : '#111',
					border: '5px solid #111',
					borderRadius: 34,
					padding: '18px 34px',
					fontFamily: 'InterX, Inter, sans-serif',
					fontWeight: 900,
					fontSize: 56,
					whiteSpace: 'nowrap',
					boxShadow: '0 8px 0 rgba(0,0,0,0.18)',
				}}
			>
				{text}
				<div
					style={{
						position: 'absolute',
						left: tx,
						bottom: -30,
						width: 0,
						height: 0,
						marginLeft: -18,
						borderLeft: '18px solid transparent',
						borderRight: '18px solid transparent',
						borderTop: `30px solid #111`,
					}}
				/>
				<div
					style={{
						position: 'absolute',
						left: tx,
						bottom: -20,
						width: 0,
						height: 0,
						marginLeft: -11,
						borderLeft: '11px solid transparent',
						borderRight: '11px solid transparent',
						borderTop: `20px solid ${phone ? '#34c759' : '#fff'}`,
					}}
				/>
			</div>
		</div>
	);
};

/** Big yellow outlined number ("x2"), like the "3" in the reference. */
export const BigNum: React.FC<{text: string; f: number; from: number; x?: number; y?: number; dur?: number}> = ({text, f, from, x = 800, y = 420, dur = 40}) => {
	const {fps} = useVideoConfig();
	const k = f - from;
	if (k < 0 || k > dur) return null;
	const s = spring({frame: k, fps, config: {damping: 8, stiffness: 200}});
	const o = interpolate(k, [dur - 8, dur], [1, 0], {extrapolateLeft: 'clamp'});
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				transform: `translate(-50%,-50%) scale(${s}) rotate(${-8 + Math.sin(k / 3) * 3}deg)`,
				opacity: o,
				fontFamily: 'InterX, Inter, sans-serif',
				fontWeight: 900,
				fontSize: 190,
				color: '#ffd43b',
				textShadow: `${stroke(9)}, 0 12px 0 rgba(0,0,0,0.25)`,
			}}
		>
			{text}
		</div>
	);
};

export const Flash: React.FC<{f: number; at: number; color?: string}> = ({f, at, color = '#fff'}) => {
	const o = interpolate(f - at, [0, 2, 8], [0, 0.75, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	if (o <= 0) return null;
	return <AbsoluteFill style={{background: color, opacity: o}} />;
};
