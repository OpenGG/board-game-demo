/**
 * Page Component
 * 分页组件，管理该页面的所有实体和时间轴
 */

import { useRef, useEffect, useState, useMemo } from 'react';
import { PerspectiveCamera } from '@react-three/drei';
import { Page as PageType, PanelEntity, SubjectEntity, CameraEntity, LightEntity } from '../types';
import { Panel } from './Panel';
import { TimelineEngine } from '../engine/TimelineEngine';
import * as THREE from 'three';
import {
  useFadeTransition,
  useDissolveTransition,
  useWipeTransition,
  useFlipTransition,
  useCubeRotateTransition,
  useParticleDissolveTransition,
  useRotateOutTransition,
  useScaleOutTransition,
} from './transitions/PageTransitions';

interface PageProps {
  page: PageType;
  isActive: boolean;
  transitionType?: 'in' | 'out';
  onTransitionComplete?: () => void;
  onTimelineComplete?: () => void;
}

export function Page({ page, isActive, transitionType, onTransitionComplete, onTimelineComplete }: PageProps) {
  const groupRef = useRef<THREE.Group>(null!);
  const cameraRef = useRef<THREE.PerspectiveCamera>(null!);

  const [entityRefs, setEntityRefs] = useState<{ [id: string]: any }>({});
  const [activePanels, setActivePanels] = useState<Set<string>>(new Set());
  const [breathingSubjects, setBreathingSubjects] = useState<Set<string>>(new Set());
  const [timelineEngine, setTimelineEngine] = useState<TimelineEngine | null>(null);

  // 分离不同类型的实体
  const { panels, subjects, cameras, lights } = useMemo(() => {
    const panels: PanelEntity[] = [];
    const subjects: SubjectEntity[] = [];
    const cameras: CameraEntity[] = [];
    const lights: LightEntity[] = [];

    page.entities.forEach((entity) => {
      switch (entity.type) {
        case 'Panel':
          panels.push(entity as PanelEntity);
          break;
        case 'Subject':
          subjects.push(entity as SubjectEntity);
          break;
        case 'Camera':
          cameras.push(entity as CameraEntity);
          break;
        case 'Light':
          lights.push(entity as LightEntity);
          break;
      }
    });

    return { panels, subjects, cameras, lights };
  }, [page.entities]);

  const mainCamera = cameras[0]; // 使用第一个摄像机作为主摄像机

  // 为每个 Panel 分组其 Subjects
  const panelSubjectsMap = useMemo(() => {
    const map: { [panelId: string]: SubjectEntity[] } = {};
    panels.forEach((panel) => {
      map[panel.id] = subjects.filter((subject) => subject.parent === panel.id);
    });
    return map;
  }, [panels, subjects]);

  // 初始化 Timeline Engine
  useEffect(() => {
    if (!isActive) return;

    const engine = new TimelineEngine(page.entities, {
      onPanelActivate: (panelId, config) => {
        setActivePanels((prev) => new Set(prev).add(panelId));
      },
      onPanelDeactivate: (panelId) => {
        setActivePanels((prev) => {
          const next = new Set(prev);
          next.delete(panelId);
          return next;
        });
      },
      onSubjectBreathe: (subjectId, config) => {
        setBreathingSubjects((prev) => new Set(prev).add(subjectId));
      },
      onSubjectStop: (subjectId) => {
        setBreathingSubjects((prev) => {
          const next = new Set(prev);
          next.delete(subjectId);
          return next;
        });
      },
      onComplete: () => {
        onTimelineComplete?.();
      },
    });

    // 注册所有实体的引用
    Object.entries(entityRefs).forEach(([id, ref]) => {
      engine.registerRef(id, ref);
    });

    // 注册摄像机引用
    if (cameraRef.current && mainCamera) {
      engine.registerRef(mainCamera.id, cameraRef.current);
    }

    // 构建并播放时间轴
    engine.buildTimeline(page.timeline);
    setTimelineEngine(engine);

    return () => {
      // 清理
    };
  }, [isActive, page, entityRefs, mainCamera, onTimelineComplete]);

  // 当 entityRefs 更新时，重新注册
  useEffect(() => {
    if (timelineEngine) {
      Object.entries(entityRefs).forEach(([id, ref]) => {
        timelineEngine.registerRef(id, ref);
      });

      if (cameraRef.current && mainCamera) {
        timelineEngine.registerRef(mainCamera.id, cameraRef.current);
      }
    }
  }, [entityRefs, timelineEngine, mainCamera]);

  // 播放时间轴
  useEffect(() => {
    if (isActive && timelineEngine && transitionType === undefined) {
      // 等待进场动画完成后再播放时间轴
      setTimeout(() => {
        timelineEngine.play();
      }, (page.transitionIn?.duration || 1) * 1000);
    }
  }, [isActive, timelineEngine, transitionType, page.transitionIn]);

  // 处理引用注册
  const handleEntityRef = (entityId: string, ref: any) => {
    setEntityRefs((prev) => ({ ...prev, [entityId]: ref }));
  };

  // 应用页面过渡效果
  const transition = transitionType === 'in' ? page.transitionIn : page.transitionOut;

  if (transition && transitionType) {
    switch (transition.type) {
      case 'fadeIn':
        useFadeTransition({
          groupRef,
          type: transitionType,
          transition,
          onComplete: onTransitionComplete,
        });
        break;
      case 'dissolve':
        useDissolveTransition({
          groupRef,
          type: transitionType,
          transition,
          onComplete: onTransitionComplete,
        });
        break;
      case 'wipe':
        useWipeTransition({
          groupRef,
          type: transitionType,
          transition,
          onComplete: onTransitionComplete,
        });
        break;
      case 'flip':
        useFlipTransition({
          groupRef,
          type: transitionType,
          transition,
          onComplete: onTransitionComplete,
        });
        break;
      case 'cubeRotate':
        useCubeRotateTransition({
          groupRef,
          type: transitionType,
          transition,
          onComplete: onTransitionComplete,
        });
        break;
      case 'particleDissolve':
        useParticleDissolveTransition({
          groupRef,
          type: transitionType,
          transition,
          onComplete: onTransitionComplete,
        });
        break;
      case 'rotateOut':
        useRotateOutTransition({
          groupRef,
          type: transitionType,
          transition,
          onComplete: onTransitionComplete,
        });
        break;
      case 'scaleOut':
        useScaleOutTransition({
          groupRef,
          type: transitionType,
          transition,
          onComplete: onTransitionComplete,
        });
        break;
    }
  }

  return (
    <>
      {/* 摄像机 */}
      {mainCamera && (
        <PerspectiveCamera
          ref={cameraRef}
          makeDefault
          fov={mainCamera.fov}
          position={mainCamera.position}
          near={mainCamera.near || 0.1}
          far={mainCamera.far || 1000}
        />
      )}

      {/* 灯光 */}
      {lights.map((light) => {
        switch (light.lightType) {
          case 'ambient':
            return (
              <ambientLight
                key={light.id}
                color={light.color || '#ffffff'}
                intensity={light.intensity || 0.5}
              />
            );
          case 'directional':
            return (
              <directionalLight
                key={light.id}
                ref={(ref) => handleEntityRef(light.id, ref)}
                color={light.color || '#ffffff'}
                intensity={light.intensity || 1}
                position={light.position || [5, 5, 5]}
                castShadow={light.castShadow || false}
              />
            );
          case 'point':
            return (
              <pointLight
                key={light.id}
                ref={(ref) => handleEntityRef(light.id, ref)}
                color={light.color || '#ffffff'}
                intensity={light.intensity || 1}
                position={light.position || [0, 5, 0]}
                castShadow={light.castShadow || false}
              />
            );
          case 'spot':
            return (
              <spotLight
                key={light.id}
                ref={(ref) => handleEntityRef(light.id, ref)}
                color={light.color || '#ffffff'}
                intensity={light.intensity || 1}
                position={light.position || [0, 5, 0]}
                castShadow={light.castShadow || false}
              />
            );
          default:
            return null;
        }
      })}

      {/* 页面内容组 */}
      <group ref={groupRef} visible={isActive || transitionType !== undefined}>
        {panels.map((panel) => (
          <Panel
            key={panel.id}
            entity={panel}
            subjects={panelSubjectsMap[panel.id] || []}
            onRef={(ref) => handleEntityRef(panel.id, ref)}
            onSubjectRef={handleEntityRef}
            isActive={activePanels.has(panel.id)}
          />
        ))}
      </group>
    </>
  );
}
