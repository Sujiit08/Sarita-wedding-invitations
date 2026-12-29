import React, { useEffect, useRef } from 'react';
import { BrassTempleBell, CornerFloralSpray, TempleBellArch } from './OrnamentalSvgs';
import { playBellChime } from '../utils/templeAudio';

interface SkyAtmosphereProps {
  openingSignal: number;
}

interface Bird {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  phase: number;
}

interface BellState {
  angle: number;
  velocity: number;
  hover: number;
  tap: number;
  tapUntil: number;
}

const random = (low: number, high: number) => low + Math.random() * (high - low);
const within = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n));

export function SkyAtmosphere({ openingSignal }: SkyAtmosphereProps) {
  const birdsCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const flagCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const bellBtnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const bellSlotRefs = useRef<(HTMLDivElement | null)[]>([]);

  const bellsState = useRef<BellState[]>(
    [0, 1, 2, 3].map(() => ({ angle: 0, velocity: 0, hover: 0, tap: 0, tapUntil: 0 }))
  );
  const aimRef = useRef({ x: 0, y: 0 });
  const gustTargetRef = useRef(0);

  // Give bells an initial swinging arrival nudge when the temple doors open
  useEffect(() => {
    if (openingSignal <= 0) return;
    const t = window.setTimeout(() => {
      bellsState.current.forEach((b, i) => {
        b.velocity += (i % 2 ? -1 : 1) * random(65, 95);
      });
    }, 350);
    return () => window.clearTimeout(t);
  }, [openingSignal]);

  const scatterPetals = (bellIndex: number) => {
    const slot = bellSlotRefs.current[bellIndex];
    if (!slot) return;
    for (let i = 0; i < 3; i++) {
      const petal = document.createElement('span');
      petal.className = 'loose-petal';
      petal.setAttribute('aria-hidden', 'true');
      slot.appendChild(petal);
      const dx = (bellIndex < 2 ? 1 : -1) * random(10, 44) + random(-14, 14);
      const anim = petal.animate(
        [
          { opacity: 0.92, transform: 'translate3d(0,0,0) rotate(0deg)' },
          {
            opacity: 0.85,
            transform: `translate3d(${dx * 0.5}px, ${random(38, 72)}px, 0) rotate(${random(-40, 40)}deg)`,
            offset: 0.5,
          },
          {
            opacity: 0,
            transform: `translate3d(${dx}px, ${random(95, 145)}px, 0) rotate(${random(-90, 90)}deg)`,
          },
        ],
        { duration: 1350 + random(0, 450), easing: 'cubic-bezier(.2,.6,.3,1)', fill: 'forwards' }
      );
      anim.finished.catch(() => {}).finally(() => petal.remove());
    }
  };

  const handleRingBell = (index: number, direction: number) => {
    const bell = bellsState.current[index];
    bell.tap = direction * 18;
    bell.tapUntil = performance.now() + 200;
    bell.velocity += direction * 75;
    playBellChime(index);
    scatterPetals(index);
  };

  // Animation loop for 3D bird flock, waving saffron flag, and swinging bells
  useEffect(() => {
    const sky = birdsCanvasRef.current;
    const cloth = flagCanvasRef.current;
    if (!sky || !cloth) return;
    const bCtx = sky.getContext('2d');
    const cCtx = cloth.getContext('2d');
    if (!bCtx || !cCtx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const flock: Bird[] = Array.from({ length: 16 }, () => ({
      x: random(-160, 160),
      y: random(-90, 90),
      z: random(-120, 120),
      vx: random(-0.9, 0.9),
      vy: random(-0.4, 0.4),
      vz: random(-0.6, 0.6),
      phase: random(0, Math.PI * 2),
    }));

    const sizeCanvas = (canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(canvas.clientWidth * ratio));
      const h = Math.max(1, Math.round(canvas.clientHeight * ratio));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      }
    };

    const drawFlag = (time: number, gust: number) => {
      const w = cloth.clientWidth;
      const h = cloth.clientHeight;
      if (w < 2 || h < 2) return;
      cCtx.clearRect(0, 0, w, h);

      const phase = time * 3.1;
      const amp = 1.6 + gust * 1.4;
      const len = w * 0.88;
      const topH = h * 0.68;

      cCtx.beginPath();
      cCtx.moveTo(1, 2);
      for (let i = 1; i <= 14; i++) {
        const u = i / 14;
        const yWave = Math.sin(7 * u - phase) * amp * u;
        cCtx.lineTo(1 + len * u, 2 + (topH * 0.52) * u + yWave);
      }
      for (let i = 14; i >= 0; i--) {
        const u = i / 14;
        const yWave = Math.sin(7 * u - phase) * amp * u;
        cCtx.lineTo(1 + len * u, topH - (topH * 0.46) * u + yWave);
      }
      cCtx.closePath();

      const grad = cCtx.createLinearGradient(0, 0, len, topH);
      grad.addColorStop(0, '#c84b18');
      grad.addColorStop(0.5, '#ef7b24');
      grad.addColorStop(1, '#f49a33');
      cCtx.fillStyle = grad;
      cCtx.fill();

      // Subtle pole shadow line
      cCtx.strokeStyle = '#7a3514';
      cCtx.lineWidth = 1.4;
      cCtx.beginPath();
      cCtx.moveTo(1, 1);
      cCtx.lineTo(1, h - 1);
      cCtx.stroke();
    };

    const advanceFlock = (dt: number) => {
      for (const bird of flock) {
        let cx = 0,
          cy = 0,
          cz = 0,
          ax = 0,
          ay = 0,
          az = 0,
          sx = 0,
          sy = 0,
          sz = 0,
          count = 0;

        for (const other of flock) {
          const dx = bird.x - other.x;
          const dy = bird.y - other.y;
          const dz = bird.z - other.z;
          const distSq = dx * dx + dy * dy + dz * dz;
          if (!distSq || distSq >= 5400) continue;
          cx += other.x;
          cy += other.y;
          cz += other.z;
          ax += other.vx;
          ay += other.vy;
          az += other.vz;
          count++;
          if (distSq < 560) {
            sx += dx / distSq;
            sy += dy / distSq;
            sz += dz / distSq;
          }
        }

        let fx = 0,
          fy = 0,
          fz = 0;
        if (count) {
          cx = cx / count - bird.x;
          cy = cy / count - bird.y;
          cz = cz / count - bird.z;
          const c = 1.1 / (Math.hypot(cx, cy, cz) || 1);
          const a = 0.45 / (Math.hypot(ax, ay, az) || 1);
          const s = 1.4 / (Math.hypot(sx, sy, sz) || 1);
          fx = cx * c + ax * a + sx * s;
          fy = cy * c + ay * a + sy * s;
          fz = cz * c + az * a + sz * s;
        }

        // Pull gently toward sky center / pointer aim
        fx += (aimRef.current.x - bird.x) * 0.008;
        fy += (aimRef.current.y - bird.y) * 0.01;
        fz += -bird.z * 0.006;

        bird.vx += fx * dt * 20;
        bird.vy += fy * dt * 20;
        bird.vz += fz * dt * 16;

        const speed = Math.hypot(bird.vx, bird.vy, bird.vz) || 1;
        const maxSpeed = 42;
        if (speed > maxSpeed) {
          bird.vx = (bird.vx / speed) * maxSpeed;
          bird.vy = (bird.vy / speed) * maxSpeed;
          bird.vz = (bird.vz / speed) * maxSpeed;
        }

        bird.x += bird.vx * dt;
        bird.y += bird.vy * dt;
        bird.z += bird.vz * dt;
        bird.phase += dt * 7.5;
      }
    };

    const drawFlock = () => {
      const w = sky.clientWidth;
      const h = sky.clientHeight;
      bCtx.clearRect(0, 0, w, h);
      bCtx.strokeStyle = 'rgba(110, 56, 26, 0.56)';
      bCtx.lineCap = 'round';

      for (const bird of flock) {
        const perspective = 280 / (340 + bird.z);
        const px = w * 0.5 + bird.x * perspective * 1.1;
        const py = h * 0.48 + bird.y * perspective * 0.9;
        const wing = Math.sin(bird.phase) * 4.5 * perspective;
        const span = 6.2 * perspective;
        if (px < -20 || px > w + 20 || py < -20 || py > h + 20) continue;

        bCtx.lineWidth = Math.max(0.85, 1.45 * perspective);
        bCtx.beginPath();
        bCtx.moveTo(px - span, py + wing);
        bCtx.quadraticCurveTo(px - span * 0.45, py - wing * 0.5, px, py);
        bCtx.quadraticCurveTo(px + span * 0.45, py - wing * 0.5, px + span, py + wing);
        bCtx.stroke();
      }
    };

    let rafId = 0;
    let prev = 0;
    let elapsed = 0;
    let gust = 0;

    const tick = (now: number) => {
      const dt = prev ? within((now - prev) / 1000, 0, 0.05) : 1 / 60;
      prev = now;
      if (!reducedMotion) elapsed += dt;

      // Update bell spring physics
      bellsState.current.forEach((bell, idx) => {
        const btn = bellBtnRefs.current[idx];
        if (!btn) return;
        const rest = 4.2 * Math.sin((elapsed * Math.PI * 2) / (3.9 + idx * 0.34) + idx * 1.7);
        const target = rest + (now < bell.tapUntil ? bell.tap : bell.hover);
        bell.velocity += (((target - bell.angle) * 38 - bell.velocity * 5.8) * dt) / (idx === 3 ? 1.85 : 1.5);
        bell.angle = within(bell.angle + bell.velocity * dt, -18, 18);
        btn.style.transform = `rotate(${reducedMotion ? 0 : bell.angle.toFixed(2)}deg)`;
      });

      if (!reducedMotion) advanceFlock(dt);
      drawFlock();

      gust += (gustTargetRef.current - gust) * (1 - Math.exp(-4 * dt));
      drawFlag(elapsed, gust);

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handleMove = (e: PointerEvent) => {
      if (reducedMotion || e.pointerType !== 'mouse') return;
      const r = sky.getBoundingClientRect();
      if (r.width && r.height) {
        aimRef.current = {
          x: within(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1) * 140,
          y: within(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1) * 65,
        };
      }
    };

    sizeCanvas(sky, bCtx);
    sizeCanvas(cloth, cCtx);
    const ro = new ResizeObserver(() => {
      sizeCanvas(sky, bCtx);
      sizeCanvas(cloth, cCtx);
    });
    ro.observe(sky);
    ro.observe(cloth);
    window.addEventListener('pointermove', handleMove, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('pointermove', handleMove);
    };
  }, []);

  return (
    <>
      <canvas ref={birdsCanvasRef} className="hero-birds-canvas" aria-hidden="true" />

      {/* Waving saffron temple flag pinned to the main spire */}
      <div
        className="hero-flag-wrap"
        onPointerEnter={() => {
          gustTargetRef.current = 1;
        }}
        onPointerLeave={() => {
          gustTargetRef.current = 0;
        }}
        onClick={() => {
          gustTargetRef.current = 1;
          window.setTimeout(() => {
            gustTargetRef.current = 0;
          }, 900);
        }}
        aria-hidden="true"
      >
        <canvas ref={flagCanvasRef} className="hero-flag-canvas" />
      </div>

      {/* Carved Floral Bell Arch & Corner Sprays */}
      <div className="bell-frame">
        <TempleBellArch />
        <div className="arch-spray spray-left">
          <CornerFloralSpray />
        </div>
        <div className="arch-spray spray-right">
          <CornerFloralSpray />
        </div>
      </div>

      {/* 4 Interactive Swinging Brass Temple Bells */}
      {[0, 1, 2, 3].map((idx) => (
        <div
          key={idx}
          ref={(el) => {
            bellSlotRefs.current[idx] = el;
          }}
          className={`temple-bell-slot bell-slot-${idx + 1}`}
        >
          <button
            ref={(el) => {
              bellBtnRefs.current[idx] = el;
            }}
            type="button"
            className="ring-bell"
            aria-label={`Ring temple bell ${idx + 1}`}
            onPointerDown={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              handleRingBell(idx, e.clientX < r.left + r.width / 2 ? -1 : 1);
            }}
            onClick={(e) => {
              if (e.detail === 0) handleRingBell(idx, idx % 2 ? 1 : -1);
            }}
          >
            <BrassTempleBell className="ring-bell-svg" />
          </button>
        </div>
      ))}
    </>
  );
}
