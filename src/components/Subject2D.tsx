/**
 * Subject2D Component
 * 2D 图片主体组件，支持光照、透明度、广告牌效果
 */

import { useRef, useEffect } from 'react';
import { useTexture } from '@react-three/drei';
import { Billboard } from '@react-three/drei';
import { SubjectEntity } from '../types';
import * as THREE from 'three';

interface Subject2DProps {
  entity: SubjectEntity;
  onRef?: (ref: THREE.Group) => void;
}

export function Subject2D({ entity, onRef }: Subject2DProps) {
  const groupRef = useRef<THREE.Group>(null!);
  const { image, layout, transparent = true, opacity = 1, billboard = false } = entity;

  // 加载纹理
  const texture = useTexture(image || '/placeholder.png');

  useEffect(() => {
    if (groupRef.current && onRef) {
      onRef(groupRef.current);
    }
  }, [onRef]);

  const [posX, posY, posZ] = layout.position;
  const [width, height] = layout.size || [1, 1];
  const [rotX, rotY, rotZ] = layout.rotation || [0, 0, 0];
  const [scaleX, scaleY, scaleZ] = layout.scale || [1, 1, 1];

  const meshContent = (
    <>
      <planeGeometry args={[width, height]} />
      <meshStandardMaterial
        map={texture}
        transparent={transparent}
        opacity={opacity}
        side={THREE.DoubleSide}
        alphaTest={0.1}
        emissive={entity.emissive ? new THREE.Color(entity.emissive) : undefined}
        emissiveIntensity={entity.emissiveIntensity || 0}
        metalness={entity.metalness || 0}
        roughness={entity.roughness || 1}
      />
    </>
  );

  if (billboard) {
    return (
      <group
        ref={groupRef}
        position={[posX, posY, posZ]}
        rotation={[rotX, rotY, rotZ]}
        scale={[scaleX, scaleY, scaleZ]}
      >
        <Billboard follow={true} lockX={false} lockY={false} lockZ={false}>
          <mesh>
            {meshContent}
          </mesh>
        </Billboard>
      </group>
    );
  }

  return (
    <group
      ref={groupRef}
      position={[posX, posY, posZ]}
      rotation={[rotX, rotY, rotZ]}
      scale={[scaleX, scaleY, scaleZ]}
    >
      <mesh>
        {meshContent}
      </mesh>
    </group>
  );
}
