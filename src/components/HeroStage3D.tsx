import {useEffect, useRef, useState} from 'react';
import {SCREENSHOT_ASSETS} from '../data/assets';
import type {AccentTheme, SurfaceTheme} from '../lib/themes';
import {PhoneFrame, ScreenshotImage} from './PhoneScreens';

interface HeroStage3DProps {
  heroMode: 'anime' | 'manga';
  onModeChange: (mode: 'anime' | 'manga') => void;
  accent: AccentTheme;
  surface: SurfaceTheme;
}

export function HeroStage3D({
  heroMode,
  onModeChange,
  accent,
  surface,
}: HeroStage3DProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const rigRef = useRef<HTMLDivElement>(null);
  const [glare, setGlare] = useState({x: 34, y: 20, opacity: 0.16});
  const [turnAngle, setTurnAngle] = useState(0);
  const [hasToggled, setHasToggled] = useState(false);
  const prevModeRef = useRef(heroMode);

  // Perspective turn impulse when toggling Anime / Manga
  useEffect(() => {
    if (prevModeRef.current === heroMode) return;
    prevModeRef.current = heroMode;
    setHasToggled(true);

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const dir = heroMode === 'manga' ? 1 : -1;
    setTurnAngle(dir * 18);
    const t = window.setTimeout(() => setTurnAngle(0), 60);
    return () => window.clearTimeout(t);
  }, [heroMode]);

  // Damped pointer-tracking 3D tilt (fine pointers only)
  useEffect(() => {
    const stage = stageRef.current;
    const rig = rigRef.current;
    if (!stage || !rig) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canHoverFine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (reducedMotion || !canHoverFine) {
      rig.style.transform = '';
      return;
    }

    const state = {
      targetRX: 2,
      targetRY: 0,
      currentRX: 2,
      currentRY: 0,
      rafId: 0,
      hovering: false,
      lastGlareUpdate: 0,
    };

    const applyTransform = (rx: number, ry: number) => {
      rig.style.transform = `perspective(1200px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    };

    applyTransform(state.currentRX, state.currentRY);

    const tick = () => {
      state.currentRX += (state.targetRX - state.currentRX) * 0.09;
      state.currentRY += (state.targetRY - state.currentRY) * 0.09;
      applyTransform(state.currentRX, state.currentRY);

      if (
        !state.hovering &&
        Math.abs(state.currentRX - state.targetRX) < 0.03 &&
        Math.abs(state.currentRY - state.targetRY) < 0.03
      ) {
        state.rafId = 0;
        return;
      }

      state.rafId = window.requestAnimationFrame(tick);
    };

    const ensureLoop = () => {
      if (!state.rafId) {
        state.rafId = window.requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const rect = stage.getBoundingClientRect();
      const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));

      state.hovering = true;
      state.targetRY = (px - 0.5) * 14;
      state.targetRX = -(py - 0.5) * 12;

      const now = performance.now();
      if (now - state.lastGlareUpdate > 32) {
        state.lastGlareUpdate = now;
        setGlare({
          x: Math.round(px * 100),
          y: Math.round(py * 100),
          opacity: 0.3,
        });
      }
      ensureLoop();
    };

    const onPointerLeave = () => {
      state.hovering = false;
      state.targetRX = 2;
      state.targetRY = 0;
      setGlare({x: 34, y: 20, opacity: 0.16});
      ensureLoop();
    };

    stage.addEventListener('pointermove', onPointerMove, {passive: true});
    stage.addEventListener('pointerleave', onPointerLeave, {passive: true});

    return () => {
      stage.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerleave', onPointerLeave);
      if (state.rafId) window.cancelAnimationFrame(state.rafId);
    };
  }, []);

  return (
    <div
      ref={stageRef}
      className="relative mx-auto flex w-full max-w-4xl flex-col items-center justify-center pt-4 sm:pt-6"
      style={{perspective: '1200px'}}
    >
      {/* Subtle wide ambient stage behind the centered hero phone */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-12 top-6 rounded-[40px] transition-[background] duration-300"
        style={{
          background: `radial-gradient(ellipse 56% 62% at 50% 48%, rgba(${accent.rgb}, ${
            surface.mode === 'light' ? 0.14 : 0.18
          }) 0%, rgba(${accent.rgb}, ${surface.mode === 'light' ? 0.04 : 0.05}) 45%, transparent 74%)`,
        }}
      />

      {/* Connected Anime / Manga segmented toggle above or directly beneath phone */}
      <div className="relative z-10 flex w-full flex-col items-center">
        <div
          ref={rigRef}
          className="hero-pointer-rig preserve-3d relative mx-auto flex w-full max-w-[272px] items-center justify-center sm:max-w-[300px] lg:max-w-[320px] lg:will-change-transform"
          style={{transformStyle: 'preserve-3d'}}
        >
          <div
            className="preserve-3d w-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              transform: `rotateY(${turnAngle}deg) scale(${turnAngle === 0 ? 1 : 0.975})`,
            }}
          >
            <PhoneFrame
              accent={accent}
              surface={surface}
              glareX={glare.x}
              glareY={glare.y}
              glareOpacity={glare.opacity}
            >
              <div className="relative h-full w-full">
                <div
                  className={`absolute inset-0 ${hasToggled ? 'transition-opacity duration-200' : ''} ${
                    heroMode === 'anime' ? 'z-10 opacity-100' : 'pointer-events-none z-0 opacity-0'
                  }`}
                >
                  <ScreenshotImage
                    src={SCREENSHOT_ASSETS.animeHome}
                    alt="Yakusoku Anime Home screen"
                    label="Anime Home"
                    accent={accent}
                    surface={surface}
                    eager
                    priority
                  />
                </div>
                <div
                  className={`absolute inset-0 transition-opacity duration-200 ${
                    heroMode === 'manga' ? 'z-10 opacity-100' : 'pointer-events-none z-0 opacity-0'
                  }`}
                >
                  <ScreenshotImage
                    src={SCREENSHOT_ASSETS.mangaHome}
                    alt="Yakusoku Manga Home screen"
                    label="Manga Home"
                    accent={accent}
                    surface={surface}
                    eager
                  />
                </div>
              </div>
            </PhoneFrame>
          </div>
        </div>

        {/* Connected Anime / Manga segmented toggle */}
        <div
          role="tablist"
          aria-label="Preview hero screen"
          className="relative z-20 mt-7 inline-flex items-center rounded-full p-1 transition-colors duration-200"
          style={{
            backgroundColor: `rgba(${surface.cardRgb}, 0.9)`,
            border: `1px solid ${surface.hairline}`,
          }}
        >
          {(['anime', 'manga'] as const).map((tab) => {
            const active = heroMode === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onModeChange(tab)}
                className="min-h-[44px] whitespace-nowrap rounded-full px-6 text-[length:var(--text-sm)] font-semibold capitalize transition-[background-color,color,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] md:min-h-[38px]"
                style={
                  active
                    ? {
                        backgroundColor: accent.hex,
                        color: accent.onAccent,
                      }
                    : {color: surface.textSecondary}
                }
              >
                {tab}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
