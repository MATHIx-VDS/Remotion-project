import React, {useLayoutEffect} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {useVideoConfig} from 'remotion';
import * as THREE from 'three';

type V3 = [number, number, number];

const Rig: React.FC<{pos: V3; look: V3; fov: number; roll: number}> = ({pos, look, fov, roll}) => {
	const {camera} = useThree();
	useLayoutEffect(() => {
		const cam = camera as THREE.PerspectiveCamera;
		cam.position.set(...pos);
		cam.up.set(Math.sin(roll), Math.cos(roll), 0);
		cam.lookAt(...look);
		cam.fov = fov;
		cam.updateProjectionMatrix();
	});
	return null;
};

export const Stage: React.FC<{
	cam: V3;
	look: V3;
	fov?: number;
	roll?: number;
	bg?: string;
	sun?: V3;
	children: React.ReactNode;
	fog?: [number, number];
}> = ({cam, look, fov = 38, roll = 0, bg = '#d9e6ef', sun = [6, 12, 8], children, fog}) => {
	const {width, height} = useVideoConfig();
	return (
		<ThreeCanvas
			width={width}
			height={height}
			shadows={{type: THREE.PCFSoftShadowMap}}
			gl={{antialias: true}}
			style={{backgroundColor: bg}}
			camera={{fov, position: cam, near: 0.1, far: 300}}
		>
			<color attach="background" args={[bg]} />
			{fog && <fog attach="fog" args={[bg, fog[0], fog[1]]} />}
			<Rig pos={cam} look={look} fov={fov} roll={roll} />
			<hemisphereLight args={['#ffffff', '#b9a68c', 1.35]} />
			<directionalLight
				position={sun}
				intensity={2.1}
				castShadow
				shadow-mapSize-width={2048}
				shadow-mapSize-height={2048}
				shadow-camera-left={-14}
				shadow-camera-right={14}
				shadow-camera-top={14}
				shadow-camera-bottom={-14}
				shadow-camera-near={0.5}
				shadow-camera-far={60}
				shadow-bias={-0.0004}
				shadow-radius={6}
			/>
			{children}
		</ThreeCanvas>
	);
};
