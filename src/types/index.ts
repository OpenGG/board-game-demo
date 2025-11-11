/**
 * Manga Panel Player - Type Definitions
 * 漫画分镜动态播放器 - 类型定义
 */

import { Vector3 } from 'three';

// ============================================================================
// Core Entities (实体定义)
// ============================================================================

export type EntityType = 'Camera' | 'Panel' | 'Subject' | 'Light';

export interface BaseEntity {
  id: string;
  type: EntityType;
}

// Camera Entity (摄像机实体)
export interface CameraEntity extends BaseEntity {
  type: 'Camera';
  fov: number;
  position: [number, number, number];
  lookAt: [number, number, number] | string; // 可以是坐标或实体ID
  near?: number;
  far?: number;
}

// Panel Entity (格子实体)
export interface PanelEntity extends BaseEntity {
  type: 'Panel';
  layout: {
    position: [number, number, number]; // x, y, z (标准化坐标 0-1 或 3D 坐标)
    size: [number, number]; // width, height (标准化坐标 0-1 或绝对尺寸)
    rotation?: [number, number, number]; // rx, ry, rz (弧度)
  };
  borderColor?: string;
  borderWidth?: number;
  backgroundColor?: string;
  backgroundOpacity?: number;
}

// Subject Entity (主体实体 - 2D 或 3D)
export interface SubjectEntity extends BaseEntity {
  type: 'Subject';
  parent: string; // 所属 Panel ID

  // 2D 图片主体
  image?: string; // 图片路径
  billboard?: boolean; // 是否广告牌效果（始终面向摄像机）

  // 3D 模型主体
  model?: string; // 模型路径 (GLTF/GLB)

  // 通用布局
  layout: {
    position: [number, number, number]; // 相对于 Panel 的位置
    size?: [number, number]; // 仅用于 2D
    rotation?: [number, number, number];
    scale?: [number, number, number];
  };

  // 材质和渲染
  transparent?: boolean;
  opacity?: number;
  emissive?: string; // 自发光颜色
  emissiveIntensity?: number;
  metalness?: number;
  roughness?: number;
}

// Light Entity (灯光实体)
export interface LightEntity extends BaseEntity {
  type: 'Light';
  lightType: 'ambient' | 'directional' | 'point' | 'spot';
  color?: string;
  intensity?: number;
  position?: [number, number, number];
  target?: [number, number, number] | string;
  castShadow?: boolean;
}

export type Entity = CameraEntity | PanelEntity | SubjectEntity | LightEntity;

// ============================================================================
// Timeline Events (时间轴事件)
// ============================================================================

export type EventType =
  | 'panel_in'           // 格子进场
  | 'panel_out'          // 格子退场
  | 'panel_activate'     // 格子激活（高亮）
  | 'panel_deactivate'   // 格子取消激活
  | 'subject_animate'    // 主体动画（3D 模型动作）
  | 'subject_breathe'    // 主体呼吸态
  | 'subject_stop'       // 停止主体动画
  | 'camera_animate'     // 摄像机动画
  | 'light_animate'      // 灯光动画
  | 'wait'               // 等待
  | 'parallel';          // 并行事件组

export interface BaseEvent {
  type: EventType;
  duration?: number; // 持续时间（秒）
  delay?: number; // 延迟时间（秒）
  ease?: string; // GSAP 缓动函数
}

// Panel 进场/退场事件
export interface PanelInOutEvent extends BaseEvent {
  type: 'panel_in' | 'panel_out';
  target: string; // Panel ID
  effect?: 'fadeIn' | 'flyIn' | 'scaleIn' | 'slideIn'; // 效果类型
  from?: 'left' | 'right' | 'top' | 'bottom'; // 方向（用于 flyIn/slideIn）
}

// Panel 激活/取消激活事件
export interface PanelActivateEvent extends BaseEvent {
  type: 'panel_activate' | 'panel_deactivate';
  target: string; // Panel ID
  highlightColor?: string; // 高亮颜色
  highlightIntensity?: number; // 高亮强度
}

// Subject 动画事件
export interface SubjectAnimateEvent extends BaseEvent {
  type: 'subject_animate';
  target: string; // Subject ID
  clipName?: string; // 3D 模型动画剪辑名称
  loop?: 'once' | 'repeat' | 'pingpong';
  to?: {
    position?: [number, number, number];
    rotation?: [number, number, number];
    scale?: [number, number, number];
    opacity?: number;
  };
}

// Subject 呼吸态事件
export interface SubjectBreatheEvent extends BaseEvent {
  type: 'subject_breathe' | 'subject_stop';
  target: string; // Subject ID
  amplitude?: number; // 呼吸幅度
  frequency?: number; // 呼吸频率
}

// Camera 动画事件
export interface CameraAnimateEvent extends BaseEvent {
  type: 'camera_animate';
  target: string; // Camera ID
  to: {
    position?: [number, number, number];
    lookAt?: [number, number, number] | string; // 坐标或实体ID
    fov?: number;
  };
}

// Light 动画事件
export interface LightAnimateEvent extends BaseEvent {
  type: 'light_animate';
  target: string; // Light ID
  to: {
    intensity?: number;
    color?: string;
    position?: [number, number, number];
  };
}

// Wait 事件
export interface WaitEvent extends BaseEvent {
  type: 'wait';
  duration: number;
}

// Parallel 事件（并行执行多个事件）
export interface ParallelEvent extends BaseEvent {
  type: 'parallel';
  events: TimelineEvent[]; // 并行执行的事件列表
}

export type TimelineEvent =
  | PanelInOutEvent
  | PanelActivateEvent
  | SubjectAnimateEvent
  | SubjectBreatheEvent
  | CameraAnimateEvent
  | LightAnimateEvent
  | WaitEvent
  | ParallelEvent;

// ============================================================================
// Page Definition (分页定义)
// ============================================================================

export type PageTransitionType =
  | 'fadeIn'           // 淡入
  | 'dissolve'         // 溶解
  | 'wipe'             // 擦除
  | 'flip'             // 翻页
  | 'cubeRotate'       // 立方体旋转
  | 'particleDissolve' // 粒子消散
  | 'rotateOut'        // 旋转淡出
  | 'scaleOut';        // 缩放淡出

export interface PageTransition {
  type: PageTransitionType;
  duration?: number; // 过渡持续时间（秒）
  direction?: 'up' | 'down' | 'left' | 'right'; // 方向（用于 wipe, cubeRotate）
  ease?: string; // GSAP 缓动函数
}

export interface Page {
  id: string;
  name?: string; // 页面名称（用于调试）

  // 实体定义（"演员"）
  entities: Entity[];

  // 时间轴定义（"剧本"）
  timeline: TimelineEvent[];

  // 进场过渡
  transitionIn?: PageTransition;

  // 退场过渡
  transitionOut?: PageTransition;

  // 页面停留时间（时间轴播放完成后）
  holdDuration?: number; // 默认 2 秒
}

// ============================================================================
// Story Definition (故事定义)
// ============================================================================

export interface Story {
  version: string; // 配置版本
  title: string; // 故事标题
  author?: string; // 作者
  description?: string; // 描述

  // 分页列表
  pages: Page[];

  // 全局设置
  settings?: {
    autoPlay?: boolean; // 自动播放
    loop?: boolean; // 循环播放
    backgroundColor?: string; // 背景颜色
    ambientLightColor?: string; // 环境光颜色
    ambientLightIntensity?: number; // 环境光强度
  };
}

// ============================================================================
// Player State (播放器状态)
// ============================================================================

export interface PlayerState {
  currentPageIndex: number;
  isPlaying: boolean;
  isPaused: boolean;
  progress: number; // 0-1
  totalPages: number;
}

// ============================================================================
// Utility Types (工具类型)
// ============================================================================

export type Vector3Tuple = [number, number, number];
export type Vector2Tuple = [number, number];

export interface LayoutConfig {
  position: Vector3Tuple;
  size?: Vector2Tuple;
  rotation?: Vector3Tuple;
  scale?: Vector3Tuple;
}
