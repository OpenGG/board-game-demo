/**
 * Page Transitions
 * 页面过渡效果实现
 */

import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import gsap from 'gsap';
import * as THREE from 'three';
import { PageTransition } from '../../types';

interface PageTransitionProps {
  transition: PageTransition;
  groupRef: React.RefObject<THREE.Group>;
  type: 'in' | 'out';
  onComplete?: () => void;
}

/**
 * FadeIn/Out - 淡入淡出
 */
export function useFadeTransition({ groupRef, type, transition, onComplete }: PageTransitionProps) {
  useEffect(() => {
    if (!groupRef.current) return;

    const { duration = 1, ease = 'power2.inOut' } = transition;
    const group = groupRef.current;

    // 设置初始透明度
    group.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach(mat => {
            if (mat.transparent !== false) mat.transparent = true;
          });
        } else if (mesh.material) {
          if (mesh.material.transparent !== false) mesh.material.transparent = true;
        }
      }
    });

    const fromOpacity = type === 'in' ? 0 : 1;
    const toOpacity = type === 'in' ? 1 : 0;

    gsap.fromTo(
      group,
      { opacity: fromOpacity },
      {
        opacity: toOpacity,
        duration,
        ease,
        onComplete,
        onUpdate: function() {
          group.traverse((child) => {
            if ((child as THREE.Mesh).isMesh) {
              const mesh = child as THREE.Mesh;
              if (Array.isArray(mesh.material)) {
                mesh.material.forEach(mat => {
                  mat.opacity = this.progress() * toOpacity + (1 - this.progress()) * fromOpacity;
                });
              } else if (mesh.material) {
                mesh.material.opacity = this.progress() * toOpacity + (1 - this.progress()) * fromOpacity;
              }
            }
          });
        }
      }
    );
  }, [groupRef, type, transition, onComplete]);
}

/**
 * Dissolve - 溶解效果
 */
export function useDissolveTransition({ groupRef, type, transition, onComplete }: PageTransitionProps) {
  useEffect(() => {
    if (!groupRef.current) return;

    const { duration = 1.5 } = transition;
    const group = groupRef.current;

    const meshes: THREE.Mesh[] = [];
    group.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        meshes.push(child as THREE.Mesh);
      }
    });

    // 随机溶解每个元素
    meshes.forEach((mesh, index) => {
      const delay = (Math.random() * duration) / 2;
      const from = type === 'in' ? 0 : 1;
      const to = type === 'in' ? 1 : 0;

      gsap.fromTo(
        mesh.scale,
        { x: from, y: from, z: from },
        {
          x: to,
          y: to,
          z: to,
          duration: duration / 2,
          delay,
          ease: 'power2.out',
          onComplete: index === meshes.length - 1 ? onComplete : undefined,
        }
      );
    });
  }, [groupRef, type, transition, onComplete]);
}

/**
 * Wipe - 擦除效果
 */
export function useWipeTransition({ groupRef, type, transition, onComplete }: PageTransitionProps) {
  useEffect(() => {
    if (!groupRef.current) return;

    const { duration = 1, direction = 'left', ease = 'power2.inOut' } = transition;
    const group = groupRef.current;

    // 根据方向计算擦除
    const offset = direction === 'left' || direction === 'right' ? 10 :
                   direction === 'up' || direction === 'down' ? 10 : 10;

    const from = { x: 0, y: 0 };
    const to = { x: 0, y: 0 };

    if (type === 'out') {
      switch (direction) {
        case 'left':
          to.x = -offset;
          break;
        case 'right':
          to.x = offset;
          break;
        case 'up':
          to.y = offset;
          break;
        case 'down':
          to.y = -offset;
          break;
      }
    } else {
      switch (direction) {
        case 'left':
          from.x = offset;
          break;
        case 'right':
          from.x = -offset;
          break;
        case 'up':
          from.y = -offset;
          break;
        case 'down':
          from.y = offset;
          break;
      }
    }

    gsap.fromTo(
      group.position,
      { x: from.x, y: from.y },
      { x: to.x, y: to.y, duration, ease, onComplete }
    );
  }, [groupRef, type, transition, onComplete]);
}

/**
 * Flip - 翻页效果
 */
export function useFlipTransition({ groupRef, type, transition, onComplete }: PageTransitionProps) {
  useEffect(() => {
    if (!groupRef.current) return;

    const { duration = 1.2, direction = 'left', ease = 'power2.inOut' } = transition;
    const group = groupRef.current;

    const axis = direction === 'up' || direction === 'down' ? 'x' : 'y';
    const fromRotation = type === 'in' ? (direction === 'left' || direction === 'down' ? -Math.PI : Math.PI) : 0;
    const toRotation = type === 'in' ? 0 : (direction === 'left' || direction === 'down' ? Math.PI : -Math.PI);

    gsap.fromTo(
      group.rotation,
      { [axis]: fromRotation },
      { [axis]: toRotation, duration, ease, onComplete }
    );
  }, [groupRef, type, transition, onComplete]);
}

/**
 * CubeRotate - 立方体旋转
 */
export function useCubeRotateTransition({ groupRef, type, transition, onComplete }: PageTransitionProps) {
  useEffect(() => {
    if (!groupRef.current) return;

    const { duration = 1.5, direction = 'left', ease = 'power2.inOut' } = transition;
    const group = groupRef.current;

    const rotationAmount = Math.PI / 2;
    const from = { x: 0, y: 0, z: 0 };
    const to = { x: 0, y: 0, z: 0 };

    if (type === 'out') {
      switch (direction) {
        case 'left':
          to.y = -rotationAmount;
          break;
        case 'right':
          to.y = rotationAmount;
          break;
        case 'up':
          to.x = rotationAmount;
          break;
        case 'down':
          to.x = -rotationAmount;
          break;
      }
    } else {
      switch (direction) {
        case 'left':
          from.y = rotationAmount;
          break;
        case 'right':
          from.y = -rotationAmount;
          break;
        case 'up':
          from.x = -rotationAmount;
          break;
        case 'down':
          from.x = rotationAmount;
          break;
      }
    }

    gsap.fromTo(
      group.rotation,
      from,
      { ...to, duration, ease, onComplete }
    );
  }, [groupRef, type, transition, onComplete]);
}

/**
 * ParticleDissolve - 粒子消散
 */
export function useParticleDissolveTransition({ groupRef, type, transition, onComplete }: PageTransitionProps) {
  useEffect(() => {
    if (!groupRef.current) return;

    const { duration = 2 } = transition;
    const group = groupRef.current;

    const meshes: THREE.Mesh[] = [];
    group.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        meshes.push(child as THREE.Mesh);
      }
    });

    // 粒子飞散效果
    meshes.forEach((mesh, index) => {
      const randomX = (Math.random() - 0.5) * 10;
      const randomY = (Math.random() - 0.5) * 10;
      const randomZ = (Math.random() - 0.5) * 5;
      const randomRotation = Math.random() * Math.PI * 2;

      const delay = (Math.random() * duration) / 3;

      if (type === 'out') {
        gsap.to(mesh.position, {
          x: `+=${randomX}`,
          y: `+=${randomY}`,
          z: `+=${randomZ}`,
          duration: duration / 2,
          delay,
          ease: 'power2.out',
        });

        gsap.to(mesh.rotation, {
          z: randomRotation,
          duration: duration / 2,
          delay,
          ease: 'power2.out',
        });

        gsap.to(mesh.scale, {
          x: 0,
          y: 0,
          z: 0,
          duration: duration / 2,
          delay: delay + duration / 4,
          ease: 'power2.in',
          onComplete: index === meshes.length - 1 ? onComplete : undefined,
        });
      }
    });
  }, [groupRef, type, transition, onComplete]);
}

/**
 * RotateOut - 旋转淡出
 */
export function useRotateOutTransition({ groupRef, type, transition, onComplete }: PageTransitionProps) {
  useEffect(() => {
    if (!groupRef.current) return;

    const { duration = 1, ease = 'power2.inOut' } = transition;
    const group = groupRef.current;

    const fromScale = type === 'in' ? 0.1 : 1;
    const toScale = type === 'in' ? 1 : 0.1;
    const fromRotation = type === 'in' ? Math.PI * 2 : 0;
    const toRotation = type === 'in' ? 0 : -Math.PI * 2;

    gsap.fromTo(
      group.scale,
      { x: fromScale, y: fromScale, z: fromScale },
      { x: toScale, y: toScale, z: toScale, duration, ease }
    );

    gsap.fromTo(
      group.rotation,
      { z: fromRotation },
      { z: toRotation, duration, ease, onComplete }
    );
  }, [groupRef, type, transition, onComplete]);
}

/**
 * ScaleOut - 缩放淡出
 */
export function useScaleOutTransition({ groupRef, type, transition, onComplete }: PageTransitionProps) {
  useEffect(() => {
    if (!groupRef.current) return;

    const { duration = 0.8, ease = 'power2.inOut' } = transition;
    const group = groupRef.current;

    const fromScale = type === 'in' ? 0 : 1;
    const toScale = type === 'in' ? 1 : 0;

    gsap.fromTo(
      group.scale,
      { x: fromScale, y: fromScale, z: fromScale },
      { x: toScale, y: toScale, z: toScale, duration, ease: ease || 'back.inOut(1.7)', onComplete }
    );
  }, [groupRef, type, transition, onComplete]);
}
