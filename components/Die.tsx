import React, { useMemo, useEffect, useRef, useState } from 'react';
import { useFrame, ThreeElements } from '@react-three/fiber';
import { useConvexPolyhedron } from '@react-three/cannon';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { DiceType, MaterialType } from '../types';
import { toConvexProps, getDiceGeometry, getFaceData } from '../utils/geometry';

declare global {
  namespace JSX {
    interface IntrinsicElements extends ThreeElements {}
  }
}

interface DieProps {
  type: DiceType;
  material: MaterialType;
  color: string;
  onRollComplete?: (value: number) => void;
  triggerRoll: number;
}

const Die: React.FC<DieProps> = ({ type, material, color, triggerRoll }) => {
  const geometry = useMemo(() => getDiceGeometry(type), [type]);
  const [vertices, faces] = useMemo(() => toConvexProps(geometry), [geometry]);
  const faceData = useMemo(() => getFaceData(geometry), [geometry]);
  
  const [ref, api] = useConvexPolyhedron(() => ({
    mass: 5,
    args: [vertices, faces],
    position: [0, 5, 0],
    rotation: [Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI],
    material: { friction: 0.2, restitution: 0.9 }, // Higher restitution for more bounce, lower friction
    linearDamping: 0.05, // Lower damping to keep momentum
    angularDamping: 0.05,
  }), useRef<THREE.Mesh>(null));

  useEffect(() => {
    if (triggerRoll > 0 && api) {
      api.wakeUp();
      api.position.set(0, 6, 0);
      api.velocity.set(0, 0, 0);
      api.angularVelocity.set(0, 0, 0);

      const forceMultiplier = 15;
      const spinMultiplier = 20;

      api.velocity.set(
        (Math.random() - 0.5) * 8, // Wider spread
        -15, // Faster drop
        (Math.random() - 0.5) * 8
      );
      
      api.angularVelocity.set(
        (Math.random() - 0.5) * spinMultiplier,
        (Math.random() - 0.5) * spinMultiplier,
        (Math.random() - 0.5) * spinMultiplier
      );
    }
  }, [triggerRoll, api]);

  const getMaterialElement = () => {
      // Adjusted for transparency as requested
      if (material === MaterialType.RESIN) {
          return <meshPhysicalMaterial 
            roughness={0.1} 
            clearcoat={1} 
            clearcoatRoughness={0.1}
            transmission={0.6} // Semi-transparent
            thickness={2}
            ior={1.5} 
            color={color} 
            envMapIntensity={1}
          />;
      }
      if (material === MaterialType.GLASS) {
           return <meshPhysicalMaterial 
            roughness={0.05} 
            transmission={0.95} // Very transparent
            thickness={2}
            color={color}
            ior={1.4}
            envMapIntensity={1.5}
            clearcoat={1}
          />;
      }
      if (material === MaterialType.GOLD) {
          return <meshStandardMaterial 
            metalness={1} 
            roughness={0.1} 
            color={color === '#ffffff' ? '#FFD700' : color} 
            envMapIntensity={2}
          />;
      }
      if (material === MaterialType.CYBER) {
        return <meshPhysicalMaterial 
            color="#222" 
            emissive={color} 
            emissiveIntensity={0.5} 
            roughness={0.2} 
            metalness={0.8}
            transmission={0.2}
            thickness={1}
        />;
      }
      
      return <meshStandardMaterial color={color} />;
  }

  // Adjust text color based on material brightness
  const textColor = material === MaterialType.GOLD || material === MaterialType.CYBER ? '#ffffff' : '#000000';
  
  return (
    <group>
        <mesh ref={ref} geometry={geometry} castShadow receiveShadow>
            {getMaterialElement()}
            {faceData.map((face) => (
                <Text
                    key={face.id}
                    position={face.pos}
                    rotation={face.rot}
                    fontSize={0.4}
                    color={textColor}
                    anchorX="center"
                    anchorY="middle"
                    material-toneMapped={false}
                >
                    {face.id}
                </Text>
            ))}
        </mesh>
    </group>
  );
};

export default Die;