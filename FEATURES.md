# 功能详解 (Features)

本文档详细说明漫画分镜动态播放器的所有功能特性。

## 目录

- [核心播放系统](#核心播放系统)
- [时间轴引擎](#时间轴引擎)
- [实体系统](#实体系统)
- [动画系统](#动画系统)
- [过渡效果](#过渡效果)
- [布局系统](#布局系统)

---

## 核心播放系统

### 1. 分页播放 (Page Flow)

#### 功能描述
- 顺序播放多个分页
- 每个分页独立的进场/退场动画
- 自动过渡到下一页
- 支持循环播放

#### 配置示例
```json
{
  "settings": {
    "autoPlay": true,
    "loop": true
  }
}
```

#### 播放流程
1. 页面进场动画 → 2. 时间轴播放 → 3. 停留 → 4. 退场动画 → 5. 下一页

---

## 时间轴引擎

### 2. 事件时间轴 (Event Timeline)

#### 核心概念
- **顺序执行**：事件按数组顺序依次执行
- **非线性编排**：可以重复激活同一个格子
- **并行支持**：通过 `parallel` 事件实现多个动作同时执行

#### 支持的事件类型

##### 2.1 Panel 事件

**panel_in** - 格子进场
```json
{
  "type": "panel_in",
  "target": "panel_id",
  "effect": "flyIn",
  "from": "left",
  "duration": 1,
  "ease": "power2.out"
}
```

**panel_out** - 格子退场
```json
{
  "type": "panel_out",
  "target": "panel_id",
  "effect": "fadeOut",
  "duration": 0.5
}
```

**panel_activate** - 激活格子（高亮）
```json
{
  "type": "panel_activate",
  "target": "panel_id",
  "highlightColor": "#ffff00",
  "highlightIntensity": 0.6
}
```

**panel_deactivate** - 取消激活
```json
{
  "type": "panel_deactivate",
  "target": "panel_id"
}
```

##### 2.2 Subject 事件

**subject_animate** - 主体动画
```json
{
  "type": "subject_animate",
  "target": "subject_id",
  "clipName": "wave",  // 3D 模型动画剪辑
  "loop": "once",
  "to": {  // 位置/旋转/缩放动画
    "position": [1, 0, 0],
    "rotation": [0, 0.5, 0],
    "scale": [1.2, 1.2, 1.2]
  },
  "duration": 2,
  "ease": "power2.inOut"
}
```

**subject_breathe** - 呼吸动画
```json
{
  "type": "subject_breathe",
  "target": "subject_id",
  "amplitude": 0.05,  // 呼吸幅度
  "frequency": 1      // 呼吸频率 (Hz)
}
```

**subject_stop** - 停止动画
```json
{
  "type": "subject_stop",
  "target": "subject_id"
}
```

##### 2.3 Camera 事件

**camera_animate** - 摄像机动画
```json
{
  "type": "camera_animate",
  "target": "camera_id",
  "to": {
    "position": [0, 2, 10],
    "lookAt": [0, 0, 0],  // 或实体 ID
    "fov": 45
  },
  "duration": 2,
  "ease": "sine.inOut"
}
```

##### 2.4 Light 事件

**light_animate** - 灯光动画
```json
{
  "type": "light_animate",
  "target": "light_id",
  "to": {
    "intensity": 2,
    "color": "#ff6347",
    "position": [5, 10, 5]
  },
  "duration": 1.5
}
```

##### 2.5 控制事件

**wait** - 等待
```json
{
  "type": "wait",
  "duration": 2
}
```

**parallel** - 并行执行
```json
{
  "type": "parallel",
  "events": [
    { "type": "panel_in", "target": "panel_1", "effect": "flyIn" },
    { "type": "panel_in", "target": "panel_2", "effect": "flyIn" }
  ]
}
```

---

## 实体系统

### 3. 实体类型 (Entities)

#### 3.1 Camera (摄像机)

控制 3D 场景的视角和视野。

**属性**：
- `fov` - 视野角度 (Field of View)
- `position` - 摄像机位置 [x, y, z]
- `lookAt` - 观察目标点或实体 ID
- `near` / `far` - 近/远裁剪面

**特性**：
- 可通过时间轴动画移动
- 支持 FOV 动画（缩放效果）
- 支持 LookAt 动画（视线追踪）

#### 3.2 Panel (格子)

漫画分镜的基本单位。

**属性**：
- `layout` - 布局配置
  - `position` - 位置 [x, y, z]
  - `size` - 尺寸 [width, height]
  - `rotation` - 旋转 [rx, ry, rz]
- `borderColor` - 边框颜色
- `borderWidth` - 边框宽度
- `backgroundColor` - 背景颜色
- `backgroundOpacity` - 背景透明度

**特性**：
- 支持激活状态高亮
- 可包含多个 Subject
- 支持 3D 空间定位

#### 3.3 Subject (主体)

格子内的核心视觉元素，支持 2D 和 3D 两种类型。

**共用属性**：
- `parent` - 所属 Panel ID
- `layout` - 布局配置
- `transparent` - 是否透明
- `opacity` - 透明度
- `emissive` - 自发光颜色
- `emissiveIntensity` - 自发光强度
- `metalness` - 金属度
- `roughness` - 粗糙度

**2D 特有属性**：
- `image` - 图片路径 (PNG/JPG/SVG)
- `billboard` - 广告牌效果
- `size` - 尺寸 [width, height]

**3D 特有属性**：
- `model` - 模型路径 (GLB/GLTF)
- `scale` - 缩放 [x, y, z]

**特性**：
- 2D 图片支持透明通道
- 2D 图片可接收 3D 光照
- 广告牌模式始终面向摄像机
- 支持多层次 Z 轴深度（视差效果）
- 可突破 Panel 边界显示（破格）

#### 3.4 Light (灯光)

场景照明系统。

**灯光类型**：
- `ambient` - 环境光（全局照明）
- `directional` - 方向光（太阳光）
- `point` - 点光源
- `spot` - 聚光灯

**属性**：
- `color` - 颜色
- `intensity` - 强度
- `position` - 位置
- `castShadow` - 是否投射阴影

**特性**：
- 支持实时动画
- 可动态改变颜色和强度
- 支持多光源

---

## 动画系统

### 4. 激活状态 (Active State)

#### 功能
当格子被激活时：
- 边框高亮
- 额外的发光效果
- 可自定义高亮颜色和强度

#### 视觉效果
- 边框颜色变化
- 半透明发光层
- 平滑过渡动画

### 5. 呼吸动画 (Breathing Animation)

#### 功能
为激活的主体添加微妙的循环动画，模拟"呼吸"效果。

#### 实现方式
- 轻微的缩放变化 (scale)
- 可配置幅度和频率
- 使用 GSAP 的 yoyo 重复模式

#### 参数
- `amplitude` - 呼吸幅度 (0.01-0.1 推荐)
- `frequency` - 呼吸频率 (0.5-2 Hz 推荐)

---

## 过渡效果

### 6. 页面过渡 (Page Transitions)

#### 6.1 fadeIn / fadeOut
- 淡入淡出效果
- 最简单平滑的过渡
- 适用于大多数场景

#### 6.2 dissolve
- 元素随机溶解
- 像素化消失效果
- 适合梦幻/魔法场景

#### 6.3 wipe
- 方向性擦除
- 支持上下左右四个方向
- 适合场景切换

配置：
```json
{
  "type": "wipe",
  "duration": 1,
  "direction": "left"
}
```

#### 6.4 flip
- 3D 翻页效果
- 支持水平/垂直翻转
- 模拟真实翻书

配置：
```json
{
  "type": "flip",
  "duration": 1.2,
  "direction": "left"
}
```

#### 6.5 cubeRotate
- 立方体旋转过渡
- 四个旋转方向
- 强烈的 3D 空间感

配置：
```json
{
  "type": "cubeRotate",
  "duration": 1.5,
  "direction": "left"
}
```

#### 6.6 particleDissolve
- 粒子化消散
- 元素飞散成粒子
- 随机方向和旋转
- 适合爆炸/消失场景

#### 6.7 rotateOut
- 旋转同时缩小淡出
- 螺旋式消失效果
- 适合时空转换

#### 6.8 scaleOut
- 缩放到中心点消失
- 或从中心点放大出现
- 适合聚焦/爆发场景

---

## 布局系统

### 7. 灵活布局 (Flexible Layout)

#### 坐标系统
- 使用 3D 坐标系统
- X 轴：左右（正值向右）
- Y 轴：上下（正值向上）
- Z 轴：前后（正值向外）

#### 布局方式

**全屏单格**
```json
{
  "layout": {
    "position": [0, 0, 0],
    "size": [10, 10]
  }
}
```

**规则网格 (2x2)**
```json
// 左上
{ "position": [-2.5, 2.5, 0], "size": [4, 4] }
// 右上
{ "position": [2.5, 2.5, 0], "size": [4, 4] }
// 左下
{ "position": [-2.5, -2.5, 0], "size": [4, 4] }
// 右下
{ "position": [2.5, -2.5, 0], "size": [4, 4] }
```

**不规则布局**
```json
// 顶部宽幅
{ "position": [0, 3, 0], "size": [8, 3] }
// 左下小格
{ "position": [-3, -2, 0], "size": [3, 4] }
// 右下小格
{ "position": [3, -2, 0], "size": [3, 4] }
```

**重叠布局**
```json
// 背景层
{ "position": [0, 0, -0.5], "size": [8, 8] }
// 前景层
{ "position": [0, 0, 0], "size": [6, 6] }
```

#### 2.5D 视差效果

通过设置不同的 Z 轴深度实现视差：

```json
{
  "entities": [
    // 背景层（远）
    { "id": "bg", "layout": { "position": [0, 0, -0.5] } },

    // 中间层
    { "id": "character", "layout": { "position": [0, 0, 0] } },

    // 前景层（近）
    { "id": "fg", "layout": { "position": [0, 0, 0.3] } }
  ]
}
```

当摄像机移动时，不同深度的层会产生不同的视差移动速度。

---

## 高级特性

### 8. 破格显示 (Border Breaking)

Subject 可以在视觉上突破 Panel 的边界限制。

**实现方式**：
- Subject 是 Panel 的子对象，但可以通过 position 超出 Panel 边界
- 使用更大的 size 或 scale
- 配合 Z 轴前移到 Panel 前方

**示例**：
```json
{
  "id": "breaking_character",
  "type": "Subject",
  "parent": "panel_1",
  "layout": {
    "position": [0, 0, 0.5],  // Z 轴前移
    "size": [6, 8]  // 大于 Panel 尺寸
  }
}
```

### 9. 交替对话 (Alternating Dialogue)

通过时间轴的非线性特性实现对话场景：

```json
{
  "timeline": [
    // A 说话
    { "type": "panel_activate", "target": "panel_a" },
    { "type": "subject_breathe", "target": "character_a" },
    { "type": "camera_animate", "target": "camera", "to": { "lookAt": "panel_a" } },
    { "type": "wait", "duration": 2 },
    { "type": "panel_deactivate", "target": "panel_a" },
    { "type": "subject_stop", "target": "character_a" },

    // B 回应
    { "type": "panel_activate", "target": "panel_b" },
    { "type": "subject_breathe", "target": "character_b" },
    { "type": "camera_animate", "target": "camera", "to": { "lookAt": "panel_b" } },
    { "type": "wait", "duration": 2 },

    // A 再次说话
    { "type": "panel_deactivate", "target": "panel_b" },
    { "type": "subject_stop", "target": "character_b" },
    { "type": "panel_activate", "target": "panel_a" },
    { "type": "subject_breathe", "target": "character_a" }
  ]
}
```

---

## 性能优化建议

### 资源优化
- 使用压缩的 GLTF/GLB 模型
- 图片尺寸控制在 2048x2048 以下
- 避免过多的实时阴影
- 合理使用灯光数量 (≤ 5)

### 动画优化
- 使用 GSAP 的 ease 函数优化性能
- 避免同时运行过多动画
- 使用 will-change CSS 属性（自动应用）

### 渲染优化
- Three.js 自动批处理
- R3F 的自动优化
- 按需渲染（仅当有变化时）

---

**下一步**: 查看 [需求文档](./REQUIREMENTS.md) 了解完整的技术规格
