/**
 * Subject Component
 * 主体组件统一入口，自动根据 entity 类型选择 2D 或 3D 渲染
 */

import { SubjectEntity } from '../types';
import { Subject2D } from './Subject2D';
import { Subject3D } from './Subject3D';
import * as THREE from 'three';

interface SubjectProps {
  entity: SubjectEntity;
  onRef?: (ref: THREE.Group) => void;
  onAnimationsReady?: (actions: any) => void;
}

export function Subject({ entity, onRef, onAnimationsReady }: SubjectProps) {
  // 根据是否有 model 字段决定使用 3D 还是 2D
  if (entity.model) {
    return <Subject3D entity={entity} onRef={onRef} onAnimationsReady={onAnimationsReady} />;
  }

  if (entity.image) {
    return <Subject2D entity={entity} onRef={onRef} />;
  }

  // 如果都没有，返回一个占位符
  console.warn(`Subject ${entity.id} has no model or image`);
  return null;
}
