import {useEffect, useRef, useState} from 'react';
import {ArrowLeftRight, Lock, Tag} from 'lucide-react';
import {SCREENSHOT_ASSETS} from '../data/assets';
import type {AccentTheme, SurfaceTheme} from '../lib/themes';
import {PhoneFrame, ScreenshotImage} from './PhoneScreens';

interface HeroStage3DProps {
  heroMode: 'anime' | 'manga';
  onModeChange: (mode: 'anime' | 'manga') => void;
  version: string;
  accent: AccentTheme;
  surface: SurfaceTheme;
}

export function HeroStage3D({
  heroMode,
  onModeChange,
  version,
  accent,
  surface,
}: HeroStage3DProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const rigRef = useRef<HTMLDivElement>(null);
  const [glare, setGlare] = useState({x: 34, y: 20, opacity: 0.2});
  const [turnAngle, setTurnAngle] = useState(0);
  const [hasToggled, setHasToggled] = useState(false);
  const prevModeRef = useRef(heroMode);

  // Trigger crisp 3D perspective turn impulse when switching Anime <-> Manga
  useEffect(() => {
    if (prevModeRef.current === heroMode) return;
    prevModeRef.current = heroMode;
    setHasToggled(true);

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const dir = heroMode === 'manga' ? 1 : -1;
    setTurnAngle(dir * 26);
    const t = window.setTimeout(() => setTurnAngle(0), 60);
    return () => window.clearTimeout(t);
  }, [heroMode]);

  // Smooth RAF-damped mouse-tracking 3D tilt (up to ±10deg) — fine pointers only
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
      targetRY: -6,
      currentRX: 2,
      currentRY: -6,
      rafId: 0,
      hovering: false,
      lastGlareUpdate: 0,
    };

    const applyTransform = (rx: number, ry: number) => {
      rig.style.transform = `perspective(1200px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    };

    applyTransform(state.currentRX, state.currentRY);

    const tick = () => {
      state.currentRX += (state.targetRX - state.currentRX) * 0.085;
      state.currentRY += (state.targetRY - state.currentRY) * 0.085;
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
      state.targetRY = (px - 0.5) * 20; // ±10deg
      state.targetRX = -(py - 0.5) * 18; // ±9deg

      const now = performance.now();
      if (now - state.lastGlareUpdate > 32) {
        state.lastGlareUpdate = now;
        setGlare({
          x: Math.round(px * 100),
          y: Math.round(py * 100),
          opacity: 0.42,
        });
      }
      ensureLoop();
    };

    const onPointerLeave = () => {
      state.hovering = false;
      state.targetRX = 2;
      state.targetRY = -6;
      setGlare({x: 34, y: 20, opacity: 0.2});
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
      className="relative flex w-full flex-col items-center justify-center py-4 lg:py-8"
      style={{perspective: '1200px'}}
    >
      {/* Volumetric floor aura underneath the sculpted 3D phone */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-12 left-1/2 h-36 w-[280px] max-w-[92vw] -translate-x-1/2 rounded-full blur-3xl transition-colors duration-500 sm:h-40 sm:w-[360px] lg:w-[400px]"
        style={{
          background: `radial-gradient(ellipse at center, rgba(${accent.rgb}, 0.34) 0%, rgba(${accent.rgb}, 0.1) 46%, transparent 72%)`,
        }}
      />

      {/* Secondary vertical rim-light halo behind device */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[380px] w-[240px] max-w-[85vw] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[72px] transition-colors duration-500 lg:h-[440px] lg:w-[280px]"
        style={{
          background: `radial-gradient(circle at 50% 42%, rgba(${accent.rgb}, 0.2), transparent 68%)`,
        }}
      />

      {/* Non-tilted frame around the 3D phone rig so floating badges stay razor-sharp */}
      <div className="relative mx-auto flex w-full max-w-[330px] items-center justify-center lg:max-w-[440px]">
        {/* Interactive 3D Rig (gentle float on touch devices, damped tilt on desktop) */}
        <div
          ref={rigRef}
          className="hero-touch-float preserve-3d relative mx-auto flex w-full max-w-[260px] items-center justify-center md:max-w-[300px] lg:max-w-[320px] lg:will-change-transform"
          style={{transformStyle: 'preserve-3d'}}
        >
          {/* Subtle orbital ring behind the phone (desktop 3D depth layer) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-[-20px] hidden rounded-[56px] border opacity-35 transition-colors duration-500 lg:inset-[-24px] lg:block"
            style={{
              transform: 'translateZ(-42px) scale(1.04)',
              borderColor: `rgba(${accent.rgb}, 0.35)`,
              background: `linear-gradient(155deg, rgba(${accent.rgb}, 0.08), transparent 45%, rgba(255,255,255,0.04))`,
            }}
          />

          {/* Crisp 3D turn wrapper for Anime <-> Manga toggle transition */}
          <div
            className="preserve-3d w-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{
              transform: `rotateY(${turnAngle}deg) scale(${turnAngle === 0 ? 1 : 0.96})`,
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
                {/* Anime screen — immediately visible on first paint with no initial fade delay */}
                <div
                  className={`absolute inset-0 ${hasToggled ? 'transition-opacity duration-300' : ''} ${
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
                {/* Manga screen */}
                <div
                  className={`absolute inset-0 transition-opacity duration-300 ${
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

        {/* Crisp 2D Floating Badge 1: AES-256-GCM Local (desktop 1024px+ only) */}
        <div
          className="orbit-float-a pointer-events-none absolute -left-2 top-14 z-30 hidden items-center gap-2 rounded-2xl border px-3.5 py-2 text-[11px] font-medium antialiased backdrop-blur-xl lg:flex xl:-left-4"
          style={{
            backgroundColor: `rgba(${surface.cardRgb}, 0.92)`,
            borderColor: `rgba(${accent.rgb}, ${surface.mode === 'light' ? 0.5 : 0.35})`,
            color: surface.textPrimary,
            boxShadow:
              surface.mode === 'light'
                ? '0 14px 30px -12px rgba(24,22,18,0.18)'
                : `0 18px 36px -12px rgba(0,0,0,0.75), 0 0 24px -10px rgba(${accent.rgb}, 0.36)`,
          }}
        >
          <Lock
            className="h-3.5 w-3.5 shrink-0"
            style={{color: surface.mode === 'light' ? accent.textOnLight : accent.hex}}
            aria-hidden="true"
          />
          <span className="whitespace-nowrap">AES-256-GCM Local</span>
        </div>

        {/* Crisp 2D Floating Badge 2: Live Release Version (desktop 1024px+ only) */}
        <div
          className="orbit-float-b pointer-events-none absolute -right-1 top-28 z-30 hidden items-center gap-2 rounded-2xl border px-3.5 py-2 text-[11px] font-medium antialiased backdrop-blur-xl lg:flex xl:-right-2"
          style={{
            backgroundColor: `rgba(${surface.cardRgb}, 0.92)`,
            borderColor: surface.hairline,
            color: surface.textPrimary,
            boxShadow:
              surface.mode === 'light'
                ? '0 14px 30px -12px rgba(24,22,18,0.18)'
                : '0 18px 36px -12px rgba(0,0,0,0.75)',
          }}
        >
          <Tag
            className="h-3 w-3 shrink-0"
            style={{color: surface.mode === 'light' ? accent.textOnLight : accent.hex}}
            aria-hidden="true"
          />
          <span
            className="whitespace-nowrap tabular-nums"
            style={{color: surface.mode === 'light' ? accent.textOnLight : accent.hex}}
          >
            {version}
          </span>
        </div>

        {/* Crisp 2D Floating Badge 3: Interactive Anime <-> Manga switcher (shifted outward & downward clear of phone bottom nav) */}
        <button
          type="button"
          onClick={() => onModeChange(heroMode === 'anime' ? 'manga' : 'anime')}
          aria-label={`Switch preview to ${heroMode === 'anime' ? 'Manga' : 'Anime'} Home`}
          className="orbit-float-a absolute -bottom-3 -left-3 z-30 hidden cursor-pointer items-center gap-2 rounded-2xl border px-3.5 py-2 text-[11px] font-medium antialiased backdrop-blur-xl transition-colors duration-200 hover:brightness-105 lg:flex xl:-bottom-4 xl:-left-6"
          style={{
            backgroundColor: `rgba(${surface.cardRgb}, 0.94)`,
            borderColor: `rgba(${accent.rgb}, ${surface.mode === 'light' ? 0.55 : 0.42})`,
            color: surface.textPrimary,
            boxShadow:
              surface.mode === 'light'
                ? '0 16px 34px -12px rgba(24,22,18,0.2)'
                : `0 20px 42px -12px rgba(0,0,0,0.82), 0 0 28px -10px rgba(${accent.rgb}, 0.42)`,
          }}
        >
          <ArrowLeftRight
            className="h-3.5 w-3.5 shrink-0"
            style={{color: surface.mode === 'light' ? accent.textOnLight : accent.hex}}
            aria-hidden="true"
          />
          <span className="whitespace-nowrap">Anime ↔ Manga</span>
        </button>
      </div>

      {/* Crisp Segmented Switcher Under the Hero Phone */}
      <div
        role="tablist"
        aria-label="Preview hero screen"
        className="relative z-20 mt-6 inline-flex items-center rounded-full border p-1 backdrop-blur-md transition-colors duration-300 lg:mt-7"
        style={{
          backgroundColor: `rgba(${surface.cardRgb}, 0.9)`,
          borderColor: surface.hairline,
          boxShadow:
            surface.mode === 'light'
              ? '0 10px 24px -12px rgba(24,22,18,0.16)'
              : '0 12px 32px -14px rgba(0,0,0,0.75)',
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
              className="min-h-[40px] whitespace-nowrap rounded-full px-5 text-xs font-semibold capitalize transition-all duration-200 lg:min-h-[38px]"
              style={
                active
                  ? {
                      backgroundColor: accent.hex,
                      color: accent.onAccent,
                      boxShadow: `0 4px 16px -4px rgba(${accent.rgb}, 0.55)`,
                    }
                  : {color: surface.textMuted}
              }
            >
              {tab} Home
            </button>
          );
        })}
      </div>

      {/* Compact horizontal docked badge row on Mobile & Tablet (<1024px) */}
      <div
        aria-label="Key highlights"
        className="mt-4 flex max-w-full flex-wrap items-center justify-center gap-2 lg:hidden"
      >
        <span
          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium backdrop-blur-md"
          style={{
            backgroundColor: `rgba(${surface.cardRgb}, 0.88)`,
            borderColor: `rgba(${accent.rgb}, ${surface.mode === 'light' ? 0.45 : 0.32})`,
            color: surface.textPrimary,
          }}
        >
          <Lock
            className="h-3 w-3 shrink-0"
            style={{color: surface.mode === 'light' ? accent.textOnLight : accent.hex}}
            aria-hidden="true"
          />
          <span className="whitespace-nowrap">AES-256-GCM Local</span>
        </span>
        <span
          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium backdrop-blur-md"
          style={{
            backgroundColor: `rgba(${surface.cardRgb}, 0.88)`,
            borderColor: surface.hairline,
            color: surface.mode === 'light' ? accent.textOnLight : accent.hex,
          }}
        >
          <Tag className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span className="whitespace-nowrap tabular-nums">{version}</span>
        </span>
      </div>
    </div>
  );
}
