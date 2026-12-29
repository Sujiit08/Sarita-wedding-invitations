import React, { useEffect, useRef, useState } from 'react';
import { ART_ASSETS, RESPONSIVE_IMAGES } from '../config/invitationConfig';
import { GoldenLotusLock } from './OrnamentalSvgs';
import { playTempleOpeningChime } from '../utils/templeAudio';

interface TempleGateProps {
  isOpen: boolean;
  onOpeningStart: (arriveMs: number) => void;
  onOpened: () => void;
  onUserTap: () => void;
}

// Exact doorway opening inside our carved temple_doors_closed image (9:16)
const DOOR = { left: 0.318, width: 0.364, top: 0.415, height: 0.395 };
const TURN = 1480; // lotus lock rotates once
const SWING_AT = 1600; // leaves swing inward
const SWING = 2300; // door leaf swing duration
const THROUGH = 4450; // camera push-through completes
const OPEN_ANGLE = 84;
const Z_CREEP = 1.03;
const Z_END = 3.2;

function zoomAt(t: number): number {
  if (t <= SWING_AT) {
    const p = t / SWING_AT;
    return 1 + (Z_CREEP - 1) * (p * p * (3 - 2 * p));
  }
  const p = Math.min(1, (t - SWING_AT) / (THROUGH - SWING_AT));
  const ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  return Z_CREEP + (Z_END - Z_CREEP) * ease;
}

export function TempleGate({ isOpen, onOpeningStart, onOpened, onUserTap }: TempleGateProps) {
  const [phase, setPhase] = useState<'closed' | 'unlocking' | 'opening'>('closed');
  const gateRef = useRef<HTMLDivElement | null>(null);
  const cameraRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const lotusRef = useRef<HTMLDivElement | null>(null);
  const haloRef = useRef<HTMLSpanElement | null>(null);
  const seamRef = useRef<HTMLDivElement | null>(null);
  const bloomRef = useRef<HTMLDivElement | null>(null);
  const floorLightRef = useRef<HTMLDivElement | null>(null);
  const lightRef = useRef<HTMLDivElement | null>(null);
  const leftLeafRef = useRef<HTMLDivElement | null>(null);
  const rightLeafRef = useRef<HTMLDivElement | null>(null);
  const motesRef = useRef<HTMLDivElement | null>(null);
  const runningAnims = useRef<Animation[]>([]);
  const timers = useRef<number[]>([]);
  const activeRef = useRef(false);

  useEffect(() => {
    const root = document.documentElement;
    if (!isOpen) {
      root.classList.add('temple-gate-locked');
      setPhase('closed');
      activeRef.current = false;
      runningAnims.current.forEach((a) => a.cancel());
      runningAnims.current = [];
      timers.current.forEach((t) => window.clearTimeout(t));
      timers.current = [];
      if (motesRef.current) motesRef.current.innerHTML = '';
      if (cameraRef.current) {
        cameraRef.current.style.transform = '';
        cameraRef.current.style.transformOrigin = '';
      }
      if (gateRef.current) {
        gateRef.current.style.opacity = '';
      }
    } else {
      root.classList.remove('temple-gate-locked');
    }
    return () => {
      root.classList.remove('temple-gate-locked');
    };
  }, [isOpen]);

  const spawnMotes = () => {
    const container = motesRef.current;
    if (!container) return;
    container.innerHTML = '';
    for (let i = 0; i < 24; i++) {
      const mote = document.createElement('i');
      const size = 2.5 + Math.random() * 4.5;
      mote.style.width = `${size}px`;
      mote.style.height = `${size}px`;
      mote.style.left = `${44 + Math.random() * 12}%`;
      mote.style.top = `${56 + Math.random() * 10}%`;
      container.appendChild(mote);

      const angle = Math.random() * Math.PI * 2;
      const dx = Math.cos(angle) * (24 + Math.random() * 72);
      const rise = 45 + Math.random() * 155;
      const anim = mote.animate(
        [
          { transform: 'translate3d(0,0,0) scale(0.3)', opacity: 0 },
          {
            transform: `translate3d(${(dx * 0.35).toFixed(1)}px, ${(-rise * 0.25).toFixed(1)}px, 0) scale(1)`,
            opacity: 0.95,
            offset: 0.2,
          },
          {
            transform: `translate3d(${(dx * 0.8).toFixed(1)}px, ${(-rise * 0.7).toFixed(1)}px, 0) scale(0.85)`,
            opacity: 0.72,
            offset: 0.65,
          },
          {
            transform: `translate3d(${dx.toFixed(1)}px, ${(-rise).toFixed(1)}px, 0) scale(0.35)`,
            opacity: 0,
          },
        ],
        {
          duration: 1700 + Math.random() * 1400,
          delay: TURN * 0.45 + Math.random() * 1100,
          easing: 'cubic-bezier(.2,.6,.3,1)',
          fill: 'both',
        }
      );
      runningAnims.current.push(anim);
    }
  };

  const handleOpen = async () => {
    if (activeRef.current || isOpen) return;
    activeRef.current = true;
    onUserTap();
    playTempleOpeningChime();

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !gateRef.current?.animate || !cameraRef.current || !stageRef.current) {
      onOpeningStart(0);
      onOpened();
      return;
    }

    setPhase('unlocking');
    window.scrollTo({ top: 0, behavior: 'instant' });

    const stageRect = stageRef.current.getBoundingClientRect();
    const camRect = cameraRef.current.getBoundingClientRect();
    const pivotX = stageRect.left - camRect.left + stageRect.width * (DOOR.left + DOOR.width / 2);
    const pivotY = stageRect.top - camRect.top + stageRect.height * (DOOR.top + DOOR.height / 2);
    cameraRef.current.style.transformOrigin = `${pivotX.toFixed(1)}px ${pivotY.toFixed(1)}px`;

    // Sample dolly zoom curve
    const steps = 60;
    const camFrames: Keyframe[] = [];
    for (let i = 0; i <= steps; i++) {
      const t = (THROUGH * i) / steps;
      camFrames.push({ transform: `scale(${zoomAt(t).toFixed(5)})` });
    }

    const dolly = cameraRef.current.animate(camFrames, { duration: THROUGH, fill: 'forwards' });
    runningAnims.current.push(dolly);

    if (lotusRef.current) {
      runningAnims.current.push(
        lotusRef.current.animate(
          [
            { transform: 'rotate(0deg)', filter: 'brightness(1)', easing: 'cubic-bezier(.62,0,.24,1)' },
            { transform: 'rotate(366deg)', filter: 'brightness(1.32)', offset: 0.86, easing: 'cubic-bezier(.3,0,.3,1)' },
            { transform: 'rotate(360deg)', filter: 'brightness(1.14)' },
          ],
          { duration: TURN, fill: 'forwards' }
        )
      );
    }

    if (haloRef.current) {
      runningAnims.current.push(
        haloRef.current.animate(
          [
            { opacity: 0.65, transform: 'scale(1)' },
            { opacity: 1, transform: 'scale(1.5)', offset: 0.8 },
            { opacity: 0.9, transform: 'scale(1.9)' },
          ],
          { duration: TURN, easing: 'ease-in', fill: 'forwards' }
        )
      );
    }

    if (seamRef.current) {
      runningAnims.current.push(
        seamRef.current.animate(
          [
            { opacity: 0, transform: 'scaleX(0)' },
            { opacity: 0.95, transform: 'scaleX(0.45)', offset: 0.42 },
            { opacity: 1, transform: 'scaleX(1.7)', offset: 0.72 },
            { opacity: 0, transform: 'scaleX(5)' },
          ],
          { duration: 1500, delay: TURN - 420, easing: 'ease-in-out', fill: 'both' }
        )
      );
    }

    if (bloomRef.current) {
      runningAnims.current.push(
        bloomRef.current.animate(
          [{ opacity: 0 }, { opacity: 0.88, offset: 0.3 }, { opacity: 0.62, offset: 0.55 }, { opacity: 0 }],
          { duration: 2800, delay: TURN - 300, easing: 'ease-in-out', fill: 'both' }
        )
      );
    }

    if (floorLightRef.current) {
      runningAnims.current.push(
        floorLightRef.current.animate(
          [
            { opacity: 0, transform: 'scaleX(0.14)' },
            { opacity: 0.9, transform: 'scaleX(0.7)', offset: 0.42 },
            { opacity: 0.75, transform: 'scaleX(1)' },
          ],
          { duration: SWING, delay: SWING_AT - 180, easing: 'cubic-bezier(.3,.1,.2,1)', fill: 'both' }
        )
      );
    }

    spawnMotes();

    const leafEls = [leftLeafRef.current, rightLeafRef.current];
    leafEls.forEach((leaf, index) => {
      if (!leaf) return;
      const side = index === 0 ? 1 : -1;
      const delay = SWING_AT + index * 90;
      runningAnims.current.push(
        leaf.animate(
          [
            { transform: 'rotateY(0deg)', easing: 'cubic-bezier(.5,0,.6,.4)' },
            { transform: `rotateY(${7 * side}deg)`, offset: 0.13, easing: 'cubic-bezier(.28,.08,.18,1)' },
            { transform: `rotateY(${(OPEN_ANGLE + 1.5) * side}deg)`, offset: 0.9, easing: 'ease-in-out' },
            { transform: `rotateY(${OPEN_ANGLE * side}deg)` },
          ],
          { duration: SWING, delay, fill: 'both' }
        )
      );
      const shade = leaf.querySelector('.leaf-shade');
      const rim = leaf.querySelector('.leaf-rim');
      if (shade) {
        runningAnims.current.push(
          shade.animate(
            [{ opacity: 0 }, { opacity: 0.12, offset: 0.15 }, { opacity: 0.5, offset: 0.7 }, { opacity: 0.6 }],
            { duration: SWING, delay, fill: 'both' }
          )
        );
      }
      if (rim) {
        runningAnims.current.push(
          rim.animate([{ opacity: 0 }, { opacity: 0.95, offset: 0.3 }, { opacity: 0.55 }], {
            duration: SWING,
            delay,
            fill: 'both',
          })
        );
      }
    });

    if (lightRef.current) {
      runningAnims.current.push(
        lightRef.current.animate([{ opacity: 1 }, { opacity: 0.85, offset: 0.22 }, { opacity: 0 }], {
          duration: SWING * 0.72,
          delay: SWING_AT,
          easing: 'cubic-bezier(.4,0,.5,1)',
          fill: 'both',
        })
      );
    }

    if (gateRef.current) {
      runningAnims.current.push(
        gateRef.current.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 620,
          delay: THROUGH - 620,
          easing: 'ease-in',
          fill: 'forwards',
        })
      );
    }

    const t1 = window.setTimeout(() => {
      setPhase('opening');
      onOpeningStart(1500);
    }, SWING_AT);
    timers.current.push(t1);

    try {
      await dolly.finished;
    } catch {
      // cancelled
    }
    onOpened();
  };

  if (isOpen) return null;

  const bgStyle = { backgroundImage: `url(${ART_ASSETS.templeDoorsClosedSm})` };
  const doorImg = RESPONSIVE_IMAGES.templeDoorsClosed;
  const doorSizes = '(max-width: 480px) 100vw, 430px';

  return (
    <div
      ref={gateRef}
      className="temple-gate"
      role="dialog"
      aria-modal="true"
      aria-label="Temple door entrance"
      data-phase={phase === 'closed' ? undefined : phase}
    >
      <div ref={cameraRef} className="gate-camera">
        <div className="gate-void" aria-hidden="true" />
        <div className="gate-wing gate-wing-left" style={bgStyle} aria-hidden="true" />
        <div className="gate-wing gate-wing-right" style={bgStyle} aria-hidden="true" />
        <div className="gate-ext gate-ext-top" style={bgStyle} aria-hidden="true" />
        <div className="gate-ext gate-ext-bottom" style={bgStyle} aria-hidden="true" />

        <div ref={stageRef} className="gate-stage">
          <div ref={lightRef} className="gate-light" aria-hidden="true" />
          <div className="gate-jamb" aria-hidden="true" />

          {/* Left 3D swinging door leaf */}
          <div ref={leftLeafRef} className="gate-leaf gate-leaf-left" aria-hidden="true">
            <img
              className="gate-leaf-art"
              src={doorImg.src}
              srcSet={doorImg.srcSet}
              sizes={doorSizes}
              width={doorImg.width}
              height={doorImg.height}
              decoding="async"
              alt=""
              referrerPolicy="no-referrer"
            />
            <span className="leaf-shade" />
            <span className="leaf-rim" />
          </div>

          {/* Right 3D swinging door leaf */}
          <div ref={rightLeafRef} className="gate-leaf gate-leaf-right" aria-hidden="true">
            <img
              className="gate-leaf-art"
              src={doorImg.src}
              srcSet={doorImg.srcSet}
              sizes={doorSizes}
              width={doorImg.width}
              height={doorImg.height}
              decoding="async"
              alt=""
              referrerPolicy="no-referrer"
            />
            <span className="leaf-shade" />
            <span className="leaf-rim" />
          </div>

          {/* Frame layer with doorway cutout so live cover shines through */}
          <img
            className="gate-frame"
            src={doorImg.src}
            srcSet={doorImg.srcSet}
            sizes={doorSizes}
            width={doorImg.width}
            height={doorImg.height}
            decoding="async"
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
          />

          {/* Closed door full painting */}
          <img
            className="gate-image"
            src={doorImg.src}
            srcSet={doorImg.srcSet}
            sizes={doorSizes}
            width={doorImg.width}
            height={doorImg.height}
            decoding="async"
            fetchPriority="high"
            loading="eager"
            alt="Carved temple doors with a golden lotus lock"
            referrerPolicy="no-referrer"
          />

          <div ref={floorLightRef} className="gate-floor-light" aria-hidden="true" />
          <i className="gate-flame gate-flame-left" aria-hidden="true" />
          <i className="gate-flame gate-flame-right" aria-hidden="true" />
          <div className="gate-sheen" aria-hidden="true" />

          {/* Golden Lotus Lock */}
          <div className="gate-lotus" aria-hidden="true">
            <span ref={haloRef} className="lotus-halo" />
            <div ref={lotusRef} className="lotus-flower-wrap">
              <GoldenLotusLock />
            </div>
          </div>

          <div ref={seamRef} className="gate-seam" aria-hidden="true" />
          <div ref={bloomRef} className="gate-bloom" aria-hidden="true" />
          <div ref={motesRef} className="gate-motes" aria-hidden="true" />

          {/* Animated tap hand cue + expanding ripples */}
          <div className="tap-cue" aria-hidden="true">
            <span className="tap-ripple" />
            <span className="tap-ripple" />
            <svg className="tap-hand" viewBox="0 0 64 64" width="64" height="64">
              <path
                d="M25.5 33.5V12.8a4.3 4.3 0 018.6 0v15.4l.2-3.4a4.1 4.1 0 018.2.2v4.1a4 4 0 017.9.6v3.2a3.9 3.9 0 017.7.6v8.9c0 9.5-6.6 15.6-15.9 15.6h-3.3c-5.3 0-8.6-2.2-11.6-6.1l-8.4-11a4.2 4.2 0 016.4-5.4z"
                fill="#fff6e2"
                stroke="#5a2d10"
                strokeWidth="2.6"
                strokeLinejoin="round"
              />
              <path
                d="M34.1 28.2v8M42.5 29.2v7.2M50.4 33.1v5.4"
                stroke="#5a2d10"
                strokeWidth="2.3"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>
      </div>

      <div className="gate-vignette" aria-hidden="true" />
      <p className="tap-hint-label" aria-hidden="true">
        Tap the lotus lock to enter
      </p>
      <button
        className="gate-trigger"
        type="button"
        onClick={handleOpen}
        aria-label="Open the wedding invitation"
      />
    </div>
  );
}
