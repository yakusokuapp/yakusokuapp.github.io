import {Check, Layers, Lock, Palette, Play} from 'lucide-react';
import {
  ACCENT_THEMES,
  SURFACE_THEMES,
  type AccentTheme,
  type SurfaceTheme,
} from '../lib/themes';
import {ScrollReveal3D} from './ScrollReveal3D';

interface AppearancePreviewProps {
  accent: AccentTheme;
  surface: SurfaceTheme;
  onSelectAccent: (accent: AccentTheme) => void;
  onSelectSurface: (surface: SurfaceTheme) => void;
}

export function AppearancePreview({
  accent,
  surface,
  onSelectAccent,
  onSelectSurface,
}: AppearancePreviewProps) {
  return (
    <section
      id="appearance"
      aria-labelledby="appearance-heading"
      className="relative mx-auto max-w-6xl overflow-x-clip px-5 py-20 sm:px-6 lg:py-24"
    >
      <ScrollReveal3D>
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-medium" style={{color: accent.hex}}>
            Live Appearance
          </p>
          <h2
            id="appearance-heading"
            className="mt-2.5 text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-[1.15] tracking-tight text-[#F5F4F0] text-balance"
          >
            Dial in the atmosphere—across the whole showcase.
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-[#B0B7C3]">
            Pick any of Yakusoku’s six accent hues or three dark surfaces below to shift the rim
            lighting, ambient glow, and particle field across the entire page in real time.
          </p>
        </div>
      </ScrollReveal3D>

      <ScrollReveal3D delay={90}>
        <div
          className="relative overflow-hidden rounded-[28px] border p-6 backdrop-blur-xl transition-colors duration-500 sm:p-8 lg:p-10"
          style={{
            backgroundColor: `rgba(${surface.cardRgb}, 0.8)`,
            borderColor: 'rgba(255, 255, 255, 0.08)',
            boxShadow: `0 28px 80px -36px rgba(0, 0, 0, 0.9), 0 0 60px -34px rgba(${accent.rgb}, 0.32)`,
          }}
        >
          {/* Ambient radial sheen behind preview */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full blur-3xl transition-colors duration-500"
            style={{
              background: `radial-gradient(circle, rgba(${accent.rgb}, 0.24), transparent 70%)`,
            }}
          />

          <div className="relative grid gap-6 sm:gap-8 lg:grid-cols-12 lg:items-center lg:gap-10">
            {/* Controls Column */}
            <div className="order-last space-y-6 sm:space-y-8 lg:order-first lg:col-span-7">
              {/* 6 Accent Swatches */}
              <div>
                <div className="mb-3.5 flex items-center justify-between gap-4">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#F5F4F0]">
                    <Palette className="h-3.5 w-3.5" style={{color: accent.hex}} aria-hidden="true" />
                    Accent Palette
                  </span>
                  <span className="font-mono text-xs tabular-nums text-[#9CA3AF]">
                    {accent.name} · {accent.hex}
                  </span>
                </div>

                <div
                  role="radiogroup"
                  aria-label="Choose accent color"
                  className="grid grid-cols-3 gap-2.5 sm:grid-cols-6"
                >
                  {ACCENT_THEMES.map((item) => {
                    const active = item.id === accent.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => onSelectAccent(item)}
                        className="group flex min-h-[72px] min-w-[44px] flex-col items-center justify-center gap-2 rounded-2xl border p-2.5 text-xs font-medium transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.97]"
                        style={{
                          backgroundColor: active
                            ? `rgba(${item.rgb}, 0.14)`
                            : `rgba(${surface.bgRgb}, 0.65)`,
                          borderColor: active ? item.hex : 'rgba(255, 255, 255, 0.08)',
                          boxShadow: active ? `0 8px 24px -10px rgba(${item.rgb}, 0.6)` : 'none',
                          color: active ? '#F5F4F0' : '#9CA3AF',
                        }}
                      >
                        <span
                          className="relative flex h-6 w-6 items-center justify-center rounded-full shadow-inner transition-transform duration-200 group-hover:scale-110"
                          style={{
                            backgroundColor: item.hex,
                            boxShadow: `0 0 14px -2px rgba(${item.rgb}, 0.75)`,
                          }}
                        >
                          {active && (
                            <Check
                              className="h-3.5 w-3.5 stroke-[2.5]"
                              style={{color: item.onAccent}}
                              aria-hidden="true"
                            />
                          )}
                        </span>
                        <span className="text-[11px]">{item.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3 Dark Surfaces */}
              <div>
                <div className="mb-3.5 flex items-center justify-between gap-4">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#F5F4F0]">
                    <Layers className="h-3.5 w-3.5" style={{color: accent.hex}} aria-hidden="true" />
                    Dark Surface
                  </span>
                  <span className="font-mono text-xs tabular-nums text-[#9CA3AF]">
                    {surface.name} · {surface.bg}
                  </span>
                </div>

                <div
                  role="radiogroup"
                  aria-label="Choose dark surface"
                  className="grid gap-3 sm:grid-cols-3"
                >
                  {SURFACE_THEMES.map((item) => {
                    const active = item.id === surface.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => onSelectSurface(item)}
                        className="flex min-h-[72px] items-center gap-2.5 rounded-2xl border p-3 text-left transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] sm:gap-3 sm:p-3.5"
                        style={{
                          backgroundColor: active
                            ? `rgba(${accent.rgb}, 0.1)`
                            : `rgba(${surface.bgRgb}, 0.58)`,
                          borderColor: active ? accent.hex : 'rgba(255, 255, 255, 0.08)',
                        }}
                      >
                        <span
                          aria-hidden="true"
                          className="h-8 w-8 shrink-0 rounded-xl border border-white/15 shadow-inner sm:h-9 sm:w-9"
                          style={{backgroundColor: item.bg}}
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#F5F4F0]">{item.name}</p>
                          <p className="mt-0.5 text-[11px] leading-snug text-[#B0B7C3]">
                            {item.note}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Live Sculpted 3D Mini UI Specimen */}
            <div
              className="order-first flex justify-center lg:order-last lg:col-span-5"
              style={{perspective: '1000px'}}
            >
              <div
                className="w-full max-w-[320px] rounded-[24px] border p-4 transition-all duration-500 sm:max-w-[300px] sm:rounded-[28px] sm:p-5 lg:[transform:rotateY(-10deg)_rotateX(6deg)]"
                style={{
                  backgroundColor: surface.bg,
                  borderColor: `rgba(${accent.rgb}, 0.42)`,
                  boxShadow: `
                    0 30px 60px -18px rgba(0, 0, 0, 0.9),
                    0 0 0 1px rgba(${accent.rgb}, 0.18),
                    0 0 42px -14px rgba(${accent.rgb}, 0.36)
                  `,
                }}
              >
                {/* Mini top bar */}
                <div className="flex items-center justify-between border-b border-white/[0.08] pb-2.5 sm:pb-3">
                  <span className="text-xs font-semibold tracking-tight text-[#F5F4F0]">
                    Yakusoku
                  </span>
                  <span
                    className="font-mono text-[10px] font-medium"
                    style={{color: accent.hex}}
                  >
                    {surface.name}
                  </span>
                </div>

                {/* Mini hero spotlight card inside device specimen */}
                <div
                  className="mt-3 rounded-2xl border p-3.5 transition-colors duration-500 sm:mt-4 sm:p-4"
                  style={{
                    background: `radial-gradient(circle at 80% 15%, rgba(${accent.rgb}, 0.22), ${surface.card} 68%)`,
                    borderColor: 'rgba(255, 255, 255, 0.08)',
                  }}
                >
                  <p className="text-[11px] font-medium" style={{color: accent.hex}}>
                    Continue Watching
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[#F5F4F0] sm:mt-1">
                    Unified Library
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#B0B7C3]">
                    Anime &amp; manga synced locally with zero cloud account.
                  </p>

                  <div className="mt-3 flex items-center gap-2 sm:mt-4">
                    <span
                      className="inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[11px] font-semibold transition-colors duration-300"
                      style={{
                        backgroundColor: accent.hex,
                        color: accent.onAccent,
                      }}
                    >
                      <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                      <span>Resume</span>
                    </span>
                    <span
                      className="inline-flex h-8 items-center gap-1 rounded-full border border-white/[0.1] px-3 text-[11px] text-[#D1D5DB]"
                      style={{backgroundColor: surface.elevated}}
                    >
                      <Lock className="h-3 w-3" style={{color: accent.hex}} aria-hidden="true" />
                      <span>Local</span>
                    </span>
                  </div>
                </div>

                {/* Mini bottom progress bar */}
                <div className="mt-3 space-y-1.5 sm:mt-4 sm:space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-[#B0B7C3]">
                    <span>Progress accent</span>
                    <span className="font-mono tabular-nums" style={{color: accent.hex}}>
                      68%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                    <div
                      className="h-full w-[68%] rounded-full transition-colors duration-500"
                      style={{
                        backgroundColor: accent.hex,
                        boxShadow: `0 0 12px rgba(${accent.rgb}, 0.75)`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </ScrollReveal3D>
    </section>
  );
}
