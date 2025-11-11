/**
 * Timeline Engine
 * 基于 GSAP 的时间轴引擎，负责解析和执行事件时间轴
 */

import gsap from 'gsap';
import { TimelineEvent, Entity, CameraEntity } from '../types';
import * as THREE from 'three';

export interface EntityRegistry {
  [id: string]: {
    entity: Entity;
    ref?: any; // React ref 或 Three.js 对象引用
  };
}

export interface TimelineEngineCallbacks {
  onPanelActivate?: (panelId: string, config: any) => void;
  onPanelDeactivate?: (panelId: string) => void;
  onSubjectBreathe?: (subjectId: string, config: any) => void;
  onSubjectStop?: (subjectId: string) => void;
  onSubjectAnimate?: (subjectId: string, config: any) => void;
  onComplete?: () => void;
}

export class TimelineEngine {
  private gsapTimeline: gsap.core.Timeline;
  private entityRegistry: EntityRegistry;
  private callbacks: TimelineEngineCallbacks;

  constructor(
    entities: Entity[],
    callbacks: TimelineEngineCallbacks = {}
  ) {
    this.gsapTimeline = gsap.timeline({
      paused: true,
      onComplete: () => {
        this.callbacks.onComplete?.();
      }
    });

    this.entityRegistry = {};
    this.callbacks = callbacks;

    // 注册所有实体
    entities.forEach(entity => {
      this.entityRegistry[entity.id] = { entity };
    });
  }

  /**
   * 注册实体的 3D 对象引用
   */
  registerRef(entityId: string, ref: any) {
    if (this.entityRegistry[entityId]) {
      this.entityRegistry[entityId].ref = ref;
    }
  }

  /**
   * 构建时间轴
   */
  buildTimeline(events: TimelineEvent[]) {
    this.gsapTimeline.clear();

    events.forEach(event => {
      this.addEvent(event);
    });

    return this.gsapTimeline;
  }

  /**
   * 添加事件到时间轴
   */
  private addEvent(event: TimelineEvent) {
    const { type, duration = 1, delay = 0, ease = 'power2.inOut' } = event;

    switch (type) {
      case 'panel_in':
      case 'panel_out':
        this.addPanelInOutEvent(event as any);
        break;

      case 'panel_activate':
      case 'panel_deactivate':
        this.addPanelActivateEvent(event as any);
        break;

      case 'subject_animate':
        this.addSubjectAnimateEvent(event as any);
        break;

      case 'subject_breathe':
      case 'subject_stop':
        this.addSubjectBreatheEvent(event as any);
        break;

      case 'camera_animate':
        this.addCameraAnimateEvent(event as any);
        break;

      case 'light_animate':
        this.addLightAnimateEvent(event as any);
        break;

      case 'wait':
        this.gsapTimeline.to({}, { duration: event.duration || 1 });
        break;

      case 'parallel':
        this.addParallelEvent(event as any);
        break;

      default:
        console.warn(`Unknown event type: ${type}`);
    }
  }

  /**
   * Panel 进场/退场事件
   */
  private addPanelInOutEvent(event: any) {
    const { target, effect = 'fadeIn', from, duration = 1, ease = 'power2.out' } = event;
    const registryItem = this.entityRegistry[target];

    if (!registryItem?.ref) {
      console.warn(`Panel ref not found: ${target}`);
      return;
    }

    const panelGroup = registryItem.ref;

    switch (effect) {
      case 'fadeIn':
        this.gsapTimeline.fromTo(
          panelGroup,
          { opacity: 0 },
          { opacity: 1, duration, ease }
        );
        break;

      case 'flyIn':
        const flyOffset = this.getFlyOffset(from);
        this.gsapTimeline.fromTo(
          panelGroup.position,
          { x: panelGroup.position.x + flyOffset.x, y: panelGroup.position.y + flyOffset.y },
          { x: panelGroup.position.x, y: panelGroup.position.y, duration, ease }
        );
        break;

      case 'scaleIn':
        this.gsapTimeline.fromTo(
          panelGroup.scale,
          { x: 0.1, y: 0.1, z: 0.1 },
          { x: 1, y: 1, z: 1, duration, ease: 'back.out(1.7)' }
        );
        break;

      case 'slideIn':
        const slideOffset = this.getFlyOffset(from);
        this.gsapTimeline.fromTo(
          panelGroup.position,
          { x: panelGroup.position.x + slideOffset.x, y: panelGroup.position.y + slideOffset.y },
          { x: panelGroup.position.x, y: panelGroup.position.y, duration, ease }
        );
        break;
    }
  }

  /**
   * Panel 激活/取消激活事件
   */
  private addPanelActivateEvent(event: any) {
    const { target, type, highlightColor = '#ffff00', highlightIntensity = 0.5 } = event;

    if (type === 'panel_activate') {
      this.callbacks.onPanelActivate?.(target, { highlightColor, highlightIntensity });
    } else {
      this.callbacks.onPanelDeactivate?.(target);
    }

    // 添加一个极短的占位动画，确保事件在时间轴上有位置
    this.gsapTimeline.to({}, { duration: 0.01 });
  }

  /**
   * Subject 动画事件
   */
  private addSubjectAnimateEvent(event: any) {
    const { target, clipName, loop = 'once', to, duration = 1, ease = 'power2.inOut' } = event;
    const registryItem = this.entityRegistry[target];

    if (!registryItem?.ref) {
      console.warn(`Subject ref not found: ${target}`);
      return;
    }

    // 如果有 clipName，触发 3D 模型动画
    if (clipName) {
      this.callbacks.onSubjectAnimate?.(target, { clipName, loop });
      this.gsapTimeline.to({}, { duration: duration || 2 }); // 占位时间
    }

    // 如果有 to 属性，执行位置/旋转/缩放动画
    if (to) {
      const subjectGroup = registryItem.ref;

      if (to.position) {
        this.gsapTimeline.to(subjectGroup.position, {
          x: to.position[0],
          y: to.position[1],
          z: to.position[2],
          duration,
          ease
        }, '<');
      }

      if (to.rotation) {
        this.gsapTimeline.to(subjectGroup.rotation, {
          x: to.rotation[0],
          y: to.rotation[1],
          z: to.rotation[2],
          duration,
          ease
        }, '<');
      }

      if (to.scale) {
        this.gsapTimeline.to(subjectGroup.scale, {
          x: to.scale[0],
          y: to.scale[1],
          z: to.scale[2],
          duration,
          ease
        }, '<');
      }
    }
  }

  /**
   * Subject 呼吸态事件
   */
  private addSubjectBreatheEvent(event: any) {
    const { target, type, amplitude = 0.05, frequency = 1 } = event;

    if (type === 'subject_breathe') {
      this.callbacks.onSubjectBreathe?.(target, { amplitude, frequency });
    } else {
      this.callbacks.onSubjectStop?.(target);
    }

    this.gsapTimeline.to({}, { duration: 0.01 });
  }

  /**
   * Camera 动画事件
   */
  private addCameraAnimateEvent(event: any) {
    const { target, to, duration = 2, ease = 'power2.inOut' } = event;
    const registryItem = this.entityRegistry[target];

    if (!registryItem?.ref) {
      console.warn(`Camera ref not found: ${target}`);
      return;
    }

    const camera = registryItem.ref;

    // 位置动画
    if (to.position) {
      this.gsapTimeline.to(camera.position, {
        x: to.position[0],
        y: to.position[1],
        z: to.position[2],
        duration,
        ease
      });
    }

    // FOV 动画
    if (to.fov) {
      this.gsapTimeline.to(camera, {
        fov: to.fov,
        duration,
        ease,
        onUpdate: () => {
          camera.updateProjectionMatrix();
        }
      }, '<');
    }

    // LookAt 动画
    if (to.lookAt) {
      const lookAtTarget = typeof to.lookAt === 'string'
        ? this.getLookAtPosition(to.lookAt)
        : new THREE.Vector3(...to.lookAt);

      const lookAtProxy = { x: 0, y: 0, z: 0 };
      camera.getWorldDirection(lookAtProxy);

      this.gsapTimeline.to(lookAtProxy, {
        x: lookAtTarget.x,
        y: lookAtTarget.y,
        z: lookAtTarget.z,
        duration,
        ease,
        onUpdate: () => {
          camera.lookAt(lookAtProxy.x, lookAtProxy.y, lookAtProxy.z);
        }
      }, '<');
    }
  }

  /**
   * Light 动画事件
   */
  private addLightAnimateEvent(event: any) {
    const { target, to, duration = 1, ease = 'power2.inOut' } = event;
    const registryItem = this.entityRegistry[target];

    if (!registryItem?.ref) {
      console.warn(`Light ref not found: ${target}`);
      return;
    }

    const light = registryItem.ref;

    if (to.intensity !== undefined) {
      this.gsapTimeline.to(light, { intensity: to.intensity, duration, ease });
    }

    if (to.position) {
      this.gsapTimeline.to(light.position, {
        x: to.position[0],
        y: to.position[1],
        z: to.position[2],
        duration,
        ease
      }, '<');
    }

    if (to.color) {
      const color = new THREE.Color(to.color);
      this.gsapTimeline.to(light.color, {
        r: color.r,
        g: color.g,
        b: color.b,
        duration,
        ease
      }, '<');
    }
  }

  /**
   * 并行事件
   */
  private addParallelEvent(event: any) {
    const { events } = event;
    const startTime = this.gsapTimeline.time();

    events.forEach((subEvent: TimelineEvent) => {
      this.addEvent(subEvent);
    });

    // 将时间轴指针移回起始位置，确保后续事件从并行组结束后继续
    const endTime = this.gsapTimeline.time();
    this.gsapTimeline.addLabel('parallelEnd', endTime);
  }

  /**
   * 播放时间轴
   */
  play() {
    this.gsapTimeline.play();
  }

  /**
   * 暂停时间轴
   */
  pause() {
    this.gsapTimeline.pause();
  }

  /**
   * 重置时间轴
   */
  reset() {
    this.gsapTimeline.restart();
    this.gsapTimeline.pause();
  }

  /**
   * 跳转到指定时间
   */
  seek(time: number) {
    this.gsapTimeline.seek(time);
  }

  /**
   * 获取当前进度（0-1）
   */
  getProgress(): number {
    return this.gsapTimeline.progress();
  }

  /**
   * 获取总时长
   */
  getDuration(): number {
    return this.gsapTimeline.duration();
  }

  /**
   * 辅助方法：获取飞入偏移量
   */
  private getFlyOffset(from: string = 'left'): { x: number; y: number } {
    const offset = 10;
    switch (from) {
      case 'left': return { x: -offset, y: 0 };
      case 'right': return { x: offset, y: 0 };
      case 'top': return { x: 0, y: offset };
      case 'bottom': return { x: 0, y: -offset };
      default: return { x: -offset, y: 0 };
    }
  }

  /**
   * 辅助方法：获取 LookAt 位置
   */
  private getLookAtPosition(targetId: string): THREE.Vector3 {
    const registryItem = this.entityRegistry[targetId];
    if (registryItem?.ref?.position) {
      return registryItem.ref.position.clone();
    }
    return new THREE.Vector3(0, 0, 0);
  }
}
