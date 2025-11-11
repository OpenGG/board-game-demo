/**
 * Player Component
 * 主播放器组件，管理整个故事的播放流程
 */

import { useState, useEffect, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment } from '@react-three/drei';
import { Story } from '../types';
import { Page } from './Page';
import { usePlayerStore } from '../store/playerStore';

interface PlayerProps {
  story: Story;
  debug?: boolean; // 调试模式，显示控制器
}

export function Player({ story, debug = false }: PlayerProps) {
  const {
    currentPageIndex,
    isPlaying,
    isPaused,
    setCurrentPageIndex,
    nextPage,
    play,
    pause,
    reset,
  } = usePlayerStore((state) => ({
    currentPageIndex: state.currentPageIndex,
    isPlaying: state.isPlaying,
    isPaused: state.isPaused,
    setCurrentPageIndex: state.setCurrentPageIndex,
    nextPage: state.nextPage,
    play: state.play,
    pause: state.pause,
    reset: state.reset,
  }));

  const [transitionState, setTransitionState] = useState<{
    type: 'in' | 'out' | null;
    pageIndex: number | null;
  }>({ type: null, pageIndex: null });

  const currentPage = story.pages[currentPageIndex];
  const totalPages = story.pages.length;

  // 初始化播放器
  useEffect(() => {
    usePlayerStore.setState({ totalPages });

    // 自动播放
    if (story.settings?.autoPlay) {
      play();
    }
  }, [story, totalPages, play]);

  // 当前页时间轴完成后的处理
  const handleTimelineComplete = useCallback(() => {
    const holdDuration = currentPage.holdDuration || 2;

    // 停留指定时间后退场
    setTimeout(() => {
      if (currentPageIndex < totalPages - 1) {
        // 开始退场动画
        setTransitionState({ type: 'out', pageIndex: currentPageIndex });
      } else {
        // 最后一页，循环或停止
        if (story.settings?.loop) {
          setCurrentPageIndex(0);
        }
      }
    }, holdDuration * 1000);
  }, [currentPageIndex, totalPages, currentPage, story.settings, setCurrentPageIndex]);

  // 退场动画完成后的处理
  const handleTransitionOutComplete = useCallback(() => {
    // 进入下一页
    nextPage();
    setTransitionState({ type: 'in', pageIndex: currentPageIndex + 1 });
  }, [nextPage, currentPageIndex]);

  // 进场动画完成后的处理
  const handleTransitionInComplete = useCallback(() => {
    setTransitionState({ type: null, pageIndex: null });
  }, []);

  return (
    <div style={{ width: '100vw', height: '100vh', background: story.settings?.backgroundColor || '#000' }}>
      <Canvas
        camera={{ position: [0, 0, 10], fov: 50 }}
        gl={{ antialias: true, alpha: true }}
      >
        {/* 环境光 */}
        <ambientLight
          color={story.settings?.ambientLightColor || '#ffffff'}
          intensity={story.settings?.ambientLightIntensity || 0.5}
        />

        {/* 渲染当前页 */}
        {story.pages.map((page, index) => {
          const isActive = index === currentPageIndex;
          const isTransitioning = transitionState.pageIndex === index;
          const transitionType = isTransitioning ? transitionState.type : undefined;

          // 只渲染当前页和正在过渡的页
          if (!isActive && !isTransitioning) return null;

          return (
            <Page
              key={page.id}
              page={page}
              isActive={isActive && !isTransitioning}
              transitionType={transitionType!}
              onTransitionComplete={
                transitionType === 'in'
                  ? handleTransitionInComplete
                  : transitionType === 'out'
                  ? handleTransitionOutComplete
                  : undefined
              }
              onTimelineComplete={isActive ? handleTimelineComplete : undefined}
            />
          );
        })}

        {/* 环境贴图（可选） */}
        {/* <Environment preset="sunset" /> */}

        {/* 调试模式：轨道控制器 */}
        {debug && <OrbitControls />}
      </Canvas>

      {/* 控制面板（调试模式） */}
      {debug && (
        <div
          style={{
            position: 'fixed',
            bottom: 20,
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'rgba(0, 0, 0, 0.8)',
            color: '#fff',
            padding: '15px 25px',
            borderRadius: 10,
            display: 'flex',
            gap: 15,
            alignItems: 'center',
            zIndex: 1000,
            fontFamily: 'monospace',
          }}
        >
          <button
            onClick={() => usePlayerStore.getState().prevPage()}
            disabled={currentPageIndex === 0}
            style={{
              padding: '8px 16px',
              background: '#444',
              border: 'none',
              color: '#fff',
              borderRadius: 5,
              cursor: currentPageIndex === 0 ? 'not-allowed' : 'pointer',
              opacity: currentPageIndex === 0 ? 0.5 : 1,
            }}
          >
            ← Prev
          </button>

          <span>
            Page {currentPageIndex + 1} / {totalPages}
          </span>

          <button
            onClick={() => usePlayerStore.getState().nextPage()}
            disabled={currentPageIndex === totalPages - 1}
            style={{
              padding: '8px 16px',
              background: '#444',
              border: 'none',
              color: '#fff',
              borderRadius: 5,
              cursor: currentPageIndex === totalPages - 1 ? 'not-allowed' : 'pointer',
              opacity: currentPageIndex === totalPages - 1 ? 0.5 : 1,
            }}
          >
            Next →
          </button>

          <div style={{ width: 1, height: 30, background: '#666' }} />

          {!isPlaying || isPaused ? (
            <button
              onClick={play}
              style={{
                padding: '8px 16px',
                background: '#4CAF50',
                border: 'none',
                color: '#fff',
                borderRadius: 5,
                cursor: 'pointer',
              }}
            >
              ▶ Play
            </button>
          ) : (
            <button
              onClick={pause}
              style={{
                padding: '8px 16px',
                background: '#FF9800',
                border: 'none',
                color: '#fff',
                borderRadius: 5,
                cursor: 'pointer',
              }}
            >
              ⏸ Pause
            </button>
          )}

          <button
            onClick={reset}
            style={{
              padding: '8px 16px',
              background: '#f44336',
              border: 'none',
              color: '#fff',
              borderRadius: 5,
              cursor: 'pointer',
            }}
          >
            ⟳ Reset
          </button>
        </div>
      )}

      {/* 页面标题（可选） */}
      <div
        style={{
          position: 'fixed',
          top: 20,
          left: 20,
          color: '#fff',
          fontSize: 24,
          fontWeight: 'bold',
          textShadow: '2px 2px 4px rgba(0,0,0,0.8)',
          zIndex: 1000,
          fontFamily: 'sans-serif',
        }}
      >
        {story.title}
      </div>
    </div>
  );
}
