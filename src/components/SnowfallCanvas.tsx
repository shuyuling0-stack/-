import React, { useEffect, useRef } from 'react';

interface SnowfallCanvasProps {
  active: boolean;
  starBurstActive?: boolean;
  contained?: boolean;
}

interface Flake {
  x: number;
  y: number;
  size: number;
  speedY: number;
  drift: number;
  color: string;
}

export const SnowfallCanvas: React.FC<SnowfallCanvasProps> = ({
  active,
  starBurstActive = false,
  contained = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;

    const updateSize = () => {
      if (contained && canvas.parentElement) {
        canvas.width = canvas.parentElement.clientWidth || 600;
        canvas.height = canvas.parentElement.clientHeight || 420;
      } else {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }
    };

    updateSize();

    let ro: ResizeObserver | null = null;
    if (contained && canvas.parentElement && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(updateSize);
      ro.observe(canvas.parentElement);
    }
    window.addEventListener('resize', updateSize);

    const flakeCount = contained ? 42 : 56;
    const flakes: Flake[] = Array.from({ length: flakeCount }, () => ({
      x: Math.random() * (canvas.width || 600),
      y: Math.random() * (canvas.height || 420),
      size: Math.random() > 0.65 ? 4 : 3,
      speedY: 0.65 + Math.random() * 1.15,
      drift: (Math.random() - 0.5) * 0.35,
      color: Math.random() > 0.8 ? '#FFD166' : Math.random() > 0.4 ? '#FFF8E8' : '#A6E1FA',
    }));

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (active || starBurstActive) {
        const count = starBurstActive ? flakes.length : Math.floor(flakes.length * 0.8);
        for (let i = 0; i < count; i++) {
          const f = flakes[i];
          f.y += f.speedY * (starBurstActive ? 1.8 : 1);
          f.x += f.drift;

          if (f.y > canvas.height + 8) {
            f.y = -6;
            f.x = Math.random() * canvas.width;
          }
          if (f.x < -8) f.x = canvas.width + 6;
          if (f.x > canvas.width + 8) f.x = -6;

          const px = Math.round(f.x / 2) * 2;
          const py = Math.round(f.y / 2) * 2;
          ctx.fillStyle = starBurstActive && i % 2 === 0 ? '#FFD166' : f.color;
          ctx.globalAlpha = starBurstActive ? 0.95 : 0.78;
          ctx.fillRect(px, py, f.size, f.size);
        }
      }

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', updateSize);
      ro?.disconnect();
    };
  }, [active, starBurstActive, contained]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`${
        contained ? 'absolute inset-0 w-full h-full' : 'fixed inset-0'
      } pointer-events-none z-10 pixelated`}
    />
  );
};
