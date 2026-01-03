import React from 'react';
import * as THREE from 'three';
import { ThreeElements } from '@react-three/fiber';
import { Environment, ContactShadows, OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { Physics, usePlane } from '@react-three/cannon';
import Die from './Die';
import { DiceConfig } from '../types';

declare global {
  namespace JSX {
    interface IntrinsicElements extends ThreeElements {}
  }
}

interface SceneProps {
  config: DiceConfig;
  triggerRoll: number;
}

const Floor = () => {
  const [ref] = usePlane(() => ({ 
      rotation: [-Math.PI / 2, 0, 0], 
      position: [0, 0, 0],
      material: { friction: 0.1, restitution: 0.8 } // High restitution for bouncing
  }));
  
  return (
    <mesh ref={ref as React.RefObject<THREE.Mesh>} visible={false}>
      <planeGeometry args={[100, 100]} />
    </mesh>
  );
};

// Invisible wall component to keep dice in view
const Wall = (props: any) => {
  const [ref] = usePlane(() => ({ 
    type: 'Static',
    material: { friction: 0.0, restitution: 1.0 }, // Slick and bouncy walls
    ...props
  }));
  return <mesh ref={ref as React.RefObject<THREE.Mesh>} visible={false} />;
};

const Walls = () => {
  return (
    <>
      {/* Back Wall (at -Z) facing +Z */}
      <Wall position={[0, 0, -15]} rotation={[0, 0, 0]} />
      
      {/* Front Wall (at +Z) facing -Z */}
      <Wall position={[0, 0, 15]} rotation={[Math.PI, 0, 0]} />
      
      {/* Left Wall (at -X) facing +X */}
      <Wall position={[-15, 0, 0]} rotation={[0, Math.PI / 2, 0]} />
      
      {/* Right Wall (at +X) facing -X */}
      <Wall position={[15, 0, 0]} rotation={[0, -Math.PI / 2, 0]} />
    </>
  );
};

const Scene: React.FC<SceneProps> = ({ config, triggerRoll }) => {
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 20, 35]} fov={35} onUpdate={(c) => c.lookAt(0, 1, 0)} />
      
      {/* Controls: Zoom enabled, Rotation enabled, Pan disabled, Max Polar Angle limited to floor */}
      <OrbitControls 
        enablePan={false} 
        enableZoom={true} 
        enableRotate={true}
        minDistance={5}
        maxDistance={40}
        maxPolarAngle={Math.PI / 2} // Restrict camera from going below floor
      />
      
      <ambientLight intensity={0.6} />
      <spotLight 
        position={[10, 20, 10]} 
        angle={0.25} 
        penumbra={1} 
        intensity={200} 
        castShadow 
        shadow-bias={-0.0001}
      />
      <rectAreaLight width={10} height={10} position={[-5, 5, -5]} color={'#ffffff'} intensity={2} />
      <Environment preset="studio" />
      
      <Physics gravity={[0, -30, 0]} allowSleep>
        <Die 
          key={config.type} 
          type={config.type} 
          material={config.material} 
          color={config.color} 
          triggerRoll={triggerRoll} 
        />
        <Floor />
        <Walls />
      </Physics>
      
      <ContactShadows 
        resolution={1024} 
        scale={40} 
        blur={2.5} 
        opacity={0.3} 
        far={10} 
        color="#000000" 
      />
    </>
  );
};

export default Scene;