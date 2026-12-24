import React, { useEffect, useRef } from 'react';

const COLORS = ['#38bdf8', '#fb7185', '#fde047', '#4ade80', '#a78bfa', '#2dd4bf', '#fb923c'];

export default function ConfettiCanvas({ burstKey = 0 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!burstKey) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();

    const pieces = Array.from({ length: 110 }, (_, i) => ({
      x: canvas.width * (0.15 + Math.random() * 0.7),
      y: -20 - Math.random() * 140,
      w: 8 + Math.random() * 8,
      h: 5 + Math.random() * 6,
      vx: (Math.random() - 0.5) * 6,
      vy: 3 + Math.random() * 5.5,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.22,
      color: COLORS[i % COLORS.length],
    }));

    let rafId = 0;
    let frames = 0;

    const draw = () => {
      frames += 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      let active = 0;
      pieces.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.08;
        p.rot += p.vrot;

        if (p.y < canvas.height + 30) {
          active += 1;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        }
      });

      if (active > 0 && frames < 240) {
        rafId = requestAnimationFrame(draw);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [burstKey]);

  return <canvas ref={canvasRef} className="confetti-canvas" />;
}
