/**
 * Panel Component
 * 格子组件，包含边框、背景和子主体
 */

import { useRef, useEffect, useState } from 'react';
import { PanelEntity, SubjectEntity } from '../types';
import { Subject } from './Subject';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

interface PanelProps {
  entity: PanelEntity;
  subjects: SubjectEntity[]; // 属于该 Panel 的主体列表
  onRef?: (ref: THREE.Group) => void;
  onSubjectRef?: (subjectId: string, ref: THREE.Group) => void;
  isActive?: boolean; // 是否处于激活状态
  highlightColor?: string;
  highlightIntensity?: number;
}

export function Panel({
  entity,
  subjects,
  onRef,
  onSubjectRef,
  isActive = false,
  highlightColor = '#ffff00',
  highlightIntensity = 0.5,
}: PanelProps) {
  const groupRef = useRef<THREE.Group>(null!);
  const borderRef = useRef<THREE.LineSegments>(null!);
  const bgRef = useRef<THREE.Mesh>(null!);

  const [subjectAnimations, setSubjectAnimations] = useState<{ [id: string]: any }>({});

  useEffect(() => {
    if (groupRef.current && onRef) {
      onRef(groupRef.current);
    }
  }, [onRef]);

  const { layout, borderColor = '#ffffff', borderWidth = 0.02, backgroundColor, backgroundOpacity = 0.1 } = entity;
  const [posX, posY, posZ] = layout.position;
  const [width, height] = layout.size;
  const [rotX, rotY, rotZ] = layout.rotation || [0, 0, 0];

  // 激活状态下的边框发光效果
  useFrame(() => {
    if (borderRef.current && isActive) {
      const color = new THREE.Color(highlightColor);
      const material = borderRef.current.material as THREE.LineBasicMaterial;
      material.color.lerp(color, highlightIntensity * 0.1);
    }
  });

  return (
    <group
      ref={groupRef}
      position={[posX, posY, posZ]}
      rotation={[rotX, rotY, rotZ]}
    >
      {/* 背景 */}
      {backgroundColor && (
        <mesh ref={bgRef} position={[0, 0, -0.01]}>
          <planeGeometry args={[width, height]} />
          <meshBasicMaterial
            color={backgroundColor}
            transparent
            opacity={backgroundOpacity}
          />
        </mesh>
      )}

      {/* 边框 */}
      <lineSegments ref={borderRef}>
        <edgesGeometry args={[new THREE.PlaneGeometry(width, height)]} />
        <lineBasicMaterial
          color={isActive ? highlightColor : borderColor}
          linewidth={borderWidth}
        />
      </lineSegments>

      {/* 激活状态的额外发光效果 */}
      {isActive && (
        <mesh position={[0, 0, -0.005]}>
          <planeGeometry args={[width + 0.1, height + 0.1]} />
          <meshBasicMaterial
            color={highlightColor}
            transparent
            opacity={highlightIntensity * 0.3}
          />
        </mesh>
      )}

      {/* 渲染所有属于该 Panel 的 Subjects */}
      {subjects.map((subject) => (
        <Subject
          key={subject.id}
          entity={subject}
          onRef={(ref) => onSubjectRef?.(subject.id, ref)}
          onAnimationsReady={(actions) => {
            setSubjectAnimations((prev) => ({ ...prev, [subject.id]: actions }));
          }}
        />
      ))}
    </group>
  );
}
