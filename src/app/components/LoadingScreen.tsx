import { useEffect, useState } from 'react';

export function LoadingScreen() {
  const [dots, setDots] = useState('');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const dotInterval = setInterval(() => {
      setDots(d => (d.length >= 3 ? '' : d + '.'));
    }, 400);

    const progressInterval = setInterval(() => {
      setProgress(p => Math.min(p + Math.random() * 15, 95));
    }, 150);

    return () => {
      clearInterval(dotInterval);
      clearInterval(progressInterval);
    };
  }, []);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: '#0a0a0a',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 32,
      }}
    >
      <div style={{ textAlign: 'center' }}>
        <h1
          style={{
            color: '#fff',
            fontSize: 36,
            fontWeight: 700,
            letterSpacing: '-0.02em',
            marginBottom: 8,
          }}
        >
          동상이몽
        </h1>
        <p style={{ color: '#888', fontSize: 14 }}>세계로 접속하는 중{dots}</p>
      </div>

      <div
        style={{
          width: 280,
          height: 2,
          background: '#222',
          borderRadius: 999,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${progress}%`,
            background: 'linear-gradient(90deg, #6366f1, #a855f7)',
            borderRadius: 999,
            transition: 'width 0.15s ease',
          }}
        />
      </div>

      <p style={{ color: '#555', fontSize: 12 }}>{Math.round(progress)}%</p>
    </div>
  );
}
