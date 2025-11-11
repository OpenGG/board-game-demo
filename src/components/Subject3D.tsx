/**
 * Subject3D Component
 * 3D 模型主体组件，支持 GLTF 模型和动画剪辑
 */

import { useRef, useEffect } from 'react';
import { useGLTF, useAnimations } from '@react-three/drei';
import { SubjectEntity } from '../types';
import * as THREE from 'three';

interface Subject3DProps {
  entity: SubjectEntity;
  onRef?: (ref: THREE.Group) => void;
  onAnimationsReady?: (actions: any) => void;
}

export function Subject3D({ entity, onRef, onAnimationsReady }: Subject3DProps) {
  const groupRef = useRef<THREE.Group>(null!);
  const { model, layout } = entity;

  // 加载 GLTF 模型
  const { scene, animations } = useGLTF(model || '/models/default.glb');
  const { actions } = useAnimations(animations, groupRef);

  useEffect(() => {
    if (groupRef.current && onRef) {
      onRef(groupRef.current);
    }
  }, [onRef]);

  useEffect(() => {
    if (actions && onAnimationsReady) {
      onAnimationsReady(actions);
    }
  }, [actions, onAnimationsReady]);

  const [posX, posY, posZ] = layout.position;
  const [rotX, rotY, rotZ] = layout.rotation || [0, 0, 0];
  const [scaleX, scaleY, scaleZ] = layout.scale || [1, 1, 1];

  return (
    <group
      ref={groupRef}
      position={[posX, posY, posZ]}
      rotation={[rotX, rotY, rotZ]}
      scale={[scaleX, scaleY, scaleZ]}
    >
      <primitive object={scene.clone()} />
    </group>
  );
}
