# 漫画分镜动态播放器 (Manga Panel Player)

[![Version](https://img.shields.io/badge/version-5.0-blue.svg)](https://github.com/yourusername/manga-panel-player)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

> 一个基于 React、React Three Fiber 和 GSAP 的动态漫画分镜播放器，通过时间轴驱动的动画系统为漫画故事带来沉浸式的视觉体验。

## ✨ 特性

### 核心功能

- **📖 分页播放** - 顺序播放多个分页，支持自动播放和循环
- **⏱️ 事件时间轴** - 基于 JSON 配置的时间轴驱动系统，支持非线性编排
- **🎯 智能激活** - 格子激活状态和视觉高亮提示
- **💫 呼吸动画** - 主体自动呼吸态动画，增强视觉吸引力
- **🎬 丰富过渡** - 7+ 种页面过渡效果（溶解、擦除、翻页、立方体旋转等）
- **📐 灵活布局** - 支持任意布局形式，不局限于规则网格

### 高级功能

- **🎨 2D/3D 混合** - 同时支持 2D 图片和 3D 模型作为主体
- **📷 摄像机动画** - 平滑的摄像机运动和 FOV 变化
- **💡 动态光照** - 实时灯光控制和动画
- **🎭 广告牌效果** - 2D 主体始终面向摄像机
- **🌌 2.5D 视差** - 多层次深度效果
- **🎪 破格显示** - 主体可突破格子边界
- **🔧 完全数据驱动** - 所有内容通过 JSON 配置，无需修改代码

## 🚀 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

访问 http://localhost:3000 查看演示。

### 构建生产版本

```bash
npm run build
```

### 预览生产版本

```bash
npm run preview
```

## 📦 技术栈

### 核心依赖

- **React 18** - UI 框架
- **React Three Fiber** - 3D 渲染引擎
- **Three.js** - 底层 3D 库
- **GSAP** - 动画时间轴引擎
- **TypeScript** - 类型安全
- **Vite** - 构建工具

### 推荐依赖

- **@react-three/drei** - R3F 辅助工具集
- **@react-three/postprocessing** - 后期处理效果
- **zustand** - 状态管理

## 📖 使用说明

### 基本用法

```typescript
import { Player } from './components/Player';
import storyConfig from './data/my-story.json';

function App() {
  return <Player story={storyConfig} debug={true} />;
}
```

### 配置文件结构

一个完整的故事配置包含以下部分：

```json
{
  "version": "5.0",
  "title": "我的故事",
  "settings": {
    "autoPlay": true,
    "loop": false
  },
  "pages": [
    {
      "id": "page_1",
      "entities": [...],  // 实体定义
      "timeline": [...],  // 时间轴事件
      "transitionIn": {...},  // 进场过渡
      "transitionOut": {...}  // 退场过渡
    }
  ]
}
```

### 实体类型 (Entities)

#### 摄像机 (Camera)

```json
{
  "id": "main_camera",
  "type": "Camera",
  "fov": 50,
  "position": [0, 0, 10],
  "lookAt": [0, 0, 0]
}
```

#### 格子 (Panel)

```json
{
  "id": "panel_1",
  "type": "Panel",
  "layout": {
    "position": [0, 0, 0],
    "size": [4, 6]
  },
  "borderColor": "#ffffff",
  "borderWidth": 0.02
}
```

#### 主体 - 2D 图片 (Subject)

```json
{
  "id": "character",
  "type": "Subject",
  "parent": "panel_1",
  "image": "/images/hero.png",
  "billboard": true,
  "layout": {
    "position": [0, 0, 0],
    "size": [3, 5]
  },
  "transparent": true
}
```

#### 主体 - 3D 模型 (Subject)

```json
{
  "id": "character_3d",
  "type": "Subject",
  "parent": "panel_1",
  "model": "/models/hero.glb",
  "layout": {
    "position": [0, 0, 0],
    "scale": [1, 1, 1]
  }
}
```

#### 灯光 (Light)

```json
{
  "id": "key_light",
  "type": "Light",
  "lightType": "directional",
  "color": "#ffffff",
  "intensity": 1.5,
  "position": [5, 5, 5]
}
```

### 时间轴事件 (Timeline Events)

#### Panel 激活

```json
{
  "type": "panel_activate",
  "target": "panel_1",
  "highlightColor": "#ffff00",
  "highlightIntensity": 0.8
}
```

#### Subject 呼吸动画

```json
{
  "type": "subject_breathe",
  "target": "character",
  "amplitude": 0.05,
  "frequency": 1
}
```

#### 摄像机动画

```json
{
  "type": "camera_animate",
  "target": "main_camera",
  "to": {
    "position": [2, 1, 8],
    "fov": 45
  },
  "duration": 2,
  "ease": "power2.inOut"
}
```

#### 并行事件

```json
{
  "type": "parallel",
  "events": [
    { "type": "panel_in", "target": "panel_1", "effect": "flyIn" },
    { "type": "panel_in", "target": "panel_2", "effect": "flyIn" }
  ]
}
```

### 过渡效果 (Transitions)

支持的过渡效果类型：

- `fadeIn` - 淡入淡出
- `dissolve` - 溶解效果
- `wipe` - 擦除效果（支持方向）
- `flip` - 翻页效果
- `cubeRotate` - 立方体旋转
- `particleDissolve` - 粒子消散
- `rotateOut` - 旋转淡出
- `scaleOut` - 缩放淡出

## 🎮 控制面板

在调试模式下 (`debug={true}`)，会显示控制面板：

- **← Prev** - 上一页
- **Next →** - 下一页
- **▶ Play** - 播放/继续
- **⏸ Pause** - 暂停
- **⟳ Reset** - 重置到第一页

## 📚 文档

- [功能详解](./FEATURES.md) - 详细功能说明
- [需求文档](./REQUIREMENTS.md) - 完整需求规格
- [效果说明](./WHAT_TO_SEE.md) - 演示效果指南
- [升级总结](./UPGRADE_SUMMARY.md) - 版本更新记录

## 🎨 示例

项目包含一个完整的演示故事 (`public/demo-story.json`)，展示了：

- 4 个不同风格的分页
- 2D 和 3D 混合内容
- 摄像机动画
- 交替对话场景
- 复杂布局
- 多种过渡效果

## 🔧 开发指南

### 项目结构

```
src/
├── components/          # React 组件
│   ├── Player.tsx       # 主播放器
│   ├── Page.tsx         # 分页组件
│   ├── Panel.tsx        # 格子组件
│   ├── Subject.tsx      # 主体组件
│   ├── Subject2D.tsx    # 2D 主体
│   ├── Subject3D.tsx    # 3D 主体
│   └── transitions/     # 过渡效果
├── engine/              # 核心引擎
│   └── TimelineEngine.ts # 时间轴引擎
├── store/               # 状态管理
│   └── playerStore.ts   # 播放器状态
├── types/               # TypeScript 类型
│   └── index.ts         # 类型定义
└── App.tsx              # 应用入口
```

### 添加新的过渡效果

1. 在 `src/components/transitions/PageTransitions.tsx` 中添加新的 hook
2. 在 `Page.tsx` 中注册新效果
3. 更新 `src/types/index.ts` 中的类型定义

### 添加新的事件类型

1. 在 `src/types/index.ts` 中添加新的事件接口
2. 在 `TimelineEngine.ts` 中实现事件处理
3. 更新文档

## ⚡ 性能优化

### 推荐配置

- 3D 模型面数 < 50k
- 纹理尺寸 ≤ 2048x2048
- 同屏 3D 模型数量 ≤ 5

### 优化建议

- 使用 GLTF/GLB 压缩工具优化模型
- 合理设置灯光数量
- 使用纹理压缩
- 避免过度使用粒子效果

## 🌐 浏览器兼容性

- Chrome 90+
- Firefox 88+
- Edge 90+
- Safari 14+

需要支持 WebGL 2.0。

## 📄 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📧 联系方式

- 项目地址：[GitHub](https://github.com/yourusername/manga-panel-player)
- 问题反馈：[Issues](https://github.com/yourusername/manga-panel-player/issues)

---

**Made with ❤️ using React, Three.js and GSAP**
