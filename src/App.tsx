/**
 * App Component
 * 应用入口，加载配置并启动播放器
 */

import { useState, useEffect } from 'react';
import { Player } from './components/Player';
import { Story } from './types';

function App() {
  const [story, setStory] = useState<Story | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // 加载示例配置
    fetch('/demo-story.json')
      .then((res) => {
        if (!res.ok) {
          throw new Error('Failed to load story configuration');
        }
        return res.json();
      })
      .then((data) => {
        setStory(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error loading story:', err);
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div
        style={{
          width: '100vw',
          height: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#1a1a2e',
          color: '#fff',
          fontFamily: 'sans-serif',
          fontSize: 24,
        }}
      >
        <div>
          <div
            style={{
              width: 50,
              height: 50,
              border: '4px solid #333',
              borderTop: '4px solid #00ffff',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              margin: '0 auto 20px',
            }}
          />
          <div>Loading...</div>
        </div>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (error || !story) {
    return (
      <div
        style={{
          width: '100vw',
          height: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#1a1a2e',
          color: '#ff6b6b',
          fontFamily: 'monospace',
          fontSize: 18,
          flexDirection: 'column',
          gap: 20,
        }}
      >
        <div style={{ fontSize: 48 }}>⚠️</div>
        <div>Error: {error || 'Failed to load story'}</div>
        <button
          onClick={() => window.location.reload()}
          style={{
            padding: '10px 20px',
            background: '#444',
            border: 'none',
            color: '#fff',
            borderRadius: 5,
            cursor: 'pointer',
            fontSize: 16,
          }}
        >
          Reload
        </button>
      </div>
    );
  }

  return <Player story={story} debug={true} />;
}

export default App;
