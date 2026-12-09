import { useEffect, useRef } from 'react';
import './ConfettiHearts.css';

const COLORS = [
  '#e0536f',
  '#f48fb1',
  '#f8bbd0',
  '#d9a466',
  '#c93152',
  '#ffe4e8',
];

function drawHeart(ctx, size) {
  const topCurveHeight = size * 0.3;
  ctx.beginPath();
  ctx.moveTo(0, topCurveHeight);
  ctx.bezierCurveTo(0, 0, -size / 2, 0, -size / 2, topCurveHeight);
  ctx.bezierCurveTo(-size / 2, (size + topCurveHeight) / 2, 0, (size + topCurveHeight) / 1.4, 0, size);
  ctx.bezierCurveTo(0, (size + topCurveHeight) / 1.4, size / 2, (size + topCurveHeight) / 2, size / 2, topCurveHeight);
  ctx.bezierCurveTo(size / 2, 0, 0, 0, 0, topCurveHeight);
  ctx.closePath();
  ctx.fill();
}

export function ConfettiHearts({ burstKey }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!burstKey) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId = null;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const count = width < 600 ? 75 : 115;
    const particles = Array.from({ length: count }, (_, idx) => {
      const fromLeft = idx % 2 === 0;
      const originX = width * (0.25 + Math.random() * 0.5);
      const originY = height * (0.35 + Math.random() * 0.22);
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.65;
      const speed = 5 + Math.random() * 9.5;

      return {
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed + (fromLeft ? -0.6 : 0.6),
        vy: Math.sin(angle) * speed - 1.5,
        gravity: 0.14 + Math.random() * 0.08,
        drag: 0.985,
        size: 7 + Math.random() * 8,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.14,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.04 + Math.random() * 0.04,
        color: COLORS[idx % COLORS.length],
        isHeart: idx % 3 !== 0,
        alpha: 1,
      };
    });

    const startTime = performance.now();

    const render = (now) => {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, width, height);

      let activeCount = 0;

      for (const p of particles) {
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.swayPhase += p.swaySpeed;
        p.x += p.vx + Math.sin(p.swayPhase) * 0.6;
        p.y += p.vy;
        p.rotation += p.rotationSpeed;

        if (elapsed > 2600) {
          p.alpha = Math.max(0, p.alpha - 0.015);
        }

        if (p.alpha <= 0 || p.y > height + 40) {
          continue;
        }

        activeCount += 1;
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;

        if (p.isHeart) {
          drawHeart(ctx, p.size);
        } else {
          ctx.fillRect(-p.size * 0.45, -p.size * 0.25, p.size * 0.9, p.size * 0.5);
        }

        ctx.restore();
      }

      if (activeCount > 0 && elapsed < 5200) {
        animationFrameId = window.requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    animationFrameId = window.requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', resize);
      if (animationFrameId) {
        window.cancelAnimationFrame(animationFrameId);
      }
    };
  }, [burstKey]);

  return <canvas ref={canvasRef} className="confetti-canvas" aria-hidden="true" />;
}
