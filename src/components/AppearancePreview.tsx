import {Check, Layers, Lock, Moon, Palette, Play, Sun} from 'lucide-react';
import {
  ACCENT_THEMES,
  DARK_SURFACES,
  LIGHT_SURFACES,
  getAccentTextColor,
  type AccentTheme,
  type SurfaceTheme,
  type ThemeMode,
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
  const mode: ThemeMode = surface.mode;
  const visibleSurfaces = mode === 'dark' ? DARK_SURFACES : LIGHT_SURFACES;
  const accentText = getAccentTextColor(accent, mode);

  const handleSwitchMode = (nextMode: ThemeMode) => {
    if (nextMode === mode) return;
    const defaultForMode = nextMode === 'dark' ? DARK_SURFACES[0] : LIGHT_SURFACES[0];
    onSelectSurface(defaultForMode);
  };

  return (
    <section
      id="appearance"
      aria-labelledby="appearance-heading"
      className="relative mx-auto max-w-6xl overflow-x-clip px-5 py-20 sm:px-6 lg:py-24"
    >
      <ScrollReveal3D>
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-medium" style={{color: accentText}}>
            Live Appearance
          </p>
          <h2
            id="appearance-heading"
            className="mt-2.5 text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-[1.15] tracking-tight text-balance"
            style={{color: 'var(--text-primary)'}}
          >
            Dial in the atmosphere—in dark or light mode.
          </h2>
          <p
            className="mt-3 text-[15px] leading-relaxed"
            style={{color: 'var(--text-secondary)'}}
          >
            Pick any of Yakusoku’s six accent hues, switch between Dark and Light mode, and preview
            all six surfaces across the entire site in real time. Video Player and PiP overlays stay
            comfortably dark in every theme.
          </p>
        </div>
      </ScrollReveal3D>

      <ScrollReveal3D delay={90}>
        <div
          className="relative overflow-hidden rounded-[28px] border p-6 backdrop-blur-xl transition-colors duration-500 sm:p-8 lg:p-10"
          style={{
            backgroundColor: `rgba(${surface.cardRgb}, 0.86)`,
            borderColor: surface.hairline,
            boxShadow:
              mode === 'dark'
                ? `0 28px 80px -36px rgba(0, 0, 0, 0.9), 0 0 60px -34px rgba(${accent.rgb}, 0.32)`
                : `0 24px 64px -32px rgba(24, 22, 18, 0.14), 0 0 48px -30px rgba(${accent.rgb}, 0.2)`,
          }}
        >
          {/* Ambient radial sheen behind preview */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full blur-3xl transition-colors duration-500"
            style={{
              background: `radial-gradient(circle, rgba(${accent.rgb}, ${
                mode === 'dark' ? 0.24 : 0.14
              }), transparent 70%)`,
            }}
          />

          <div className="relative grid gap-6 sm:gap-8 lg:grid-cols-12 lg:items-center lg:gap-10">
            {/* Controls Column */}
            <div className="order-last space-y-6 sm:space-y-8 lg:order-first lg:col-span-7">
              {/* 6 Accent Swatches */}
              <div>
                <div className="mb-3.5 flex items-center justify-between gap-4">
                  <span
                    className="inline-flex items-center gap-2 text-xs font-semibold"
                    style={{color: 'var(--text-primary)'}}
                  >
                    <Palette className="h-3.5 w-3.5" style={{color: accentText}} aria-hidden="true" />
                    Accent Palette
                  </span>
                  <span
                    className="font-mono text-xs tabular-nums"
                    style={{color: 'var(--text-muted)'}}
                  >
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
                            ? `rgba(${item.rgb}, ${mode === 'dark' ? 0.14 : 0.12})`
                            : `rgba(${surface.bgRgb}, 0.72)`,
                          borderColor: active ? item.hex : surface.hairline,
                          boxShadow: active
                            ? `0 8px 24px -12px rgba(${item.rgb}, ${mode === 'dark' ? 0.6 : 0.35})`
                            : 'none',
                          color: active ? surface.textPrimary : surface.textMuted,
                        }}
                      >
                        <span
                          className="relative flex h-6 w-6 items-center justify-center rounded-full shadow-inner transition-transform duration-200 group-hover:scale-110"
                          style={{
                            backgroundColor: item.hex,
                            boxShadow: `0 0 14px -2px rgba(${item.rgb}, ${
                              mode === 'dark' ? 0.75 : 0.45
                            })`,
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

              {/* Dark / Light Mode Segmented Toggle + 3 Surfaces */}
              <div>
                <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
                  <span
                    className="inline-flex items-center gap-2 text-xs font-semibold"
                    style={{color: 'var(--text-primary)'}}
                  >
                    <Layers className="h-3.5 w-3.5" style={{color: accentText}} aria-hidden="true" />
                    {mode === 'dark' ? 'Dark Surface' : 'Light Surface'}
                  </span>

                  {/* Segmented Dark / Light Toggle */}
                  <div
                    role="group"
                    aria-label="Theme polarity"
                    className="inline-flex items-center rounded-full border p-1"
                    style={{
                      backgroundColor: surface.bg,
                      borderColor: surface.hairline,
                    }}
                  >
                    {(
                      [
                        {id: 'dark', label: 'Dark', Icon: Moon},
                        {id: 'light', label: 'Light', Icon: Sun},
                      ] as const
                    ).map(({id, label, Icon}) => {
                      const active = mode === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => handleSwitchMode(id)}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition-all duration-200"
                          style={
                            active
                              ? {
                                  backgroundColor: accent.hex,
                                  color: accent.onAccent,
                                }
                              : {color: surface.textMuted}
                          }
                        >
                          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div
                  role="radiogroup"
                  aria-label={mode === 'dark' ? 'Choose dark surface' : 'Choose light surface'}
                  className="grid gap-3 sm:grid-cols-3"
                >
                  {visibleSurfaces.map((item) => {
                    const active = item.id === surface.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => onSelectSurface(item)}
                        className="flex min-h-[76px] items-center gap-2.5 rounded-2xl border p-3 text-left transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] sm:gap-3 sm:p-3.5"
                        style={{
                          backgroundColor: active
                            ? `rgba(${accent.rgb}, ${mode === 'dark' ? 0.1 : 0.08})`
                            : `rgba(${surface.bgRgb}, 0.72)`,
                          borderColor: active ? accent.hex : surface.hairline,
                        }}
                      >
                        <span
                          aria-hidden="true"
                          className="h-8 w-8 shrink-0 rounded-xl border shadow-inner sm:h-9 sm:w-9"
                          style={{
                            backgroundColor: item.bg,
                            borderColor: item.borderStrong,
                          }}
                        />
                        <div className="min-w-0">
                          <p
                            className="text-xs font-semibold"
                            style={{color: surface.textPrimary}}
                          >
                            {item.name}
                          </p>
                          <p
                            className="mt-0.5 text-[11px] leading-snug"
                            style={{color: surface.textSecondary}}
                          >
                            {item.note}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Live Sculpted 3D Mini UI Specimen (stays order-first on mobile/tablet) */}
            <div
              className="order-first flex justify-center lg:order-last lg:col-span-5"
              style={{perspective: '1000px'}}
            >
              <div
                className="w-full max-w-[320px] rounded-[24px] border p-4 transition-all duration-500 sm:max-w-[300px] sm:rounded-[28px] sm:p-5 lg:[transform:rotateY(-10deg)_rotateX(6deg)]"
                style={{
                  backgroundColor: surface.bg,
                  borderColor: `rgba(${accent.rgb}, ${mode === 'dark' ? 0.42 : 0.55})`,
                  boxShadow:
                    mode === 'dark'
                      ? `0 30px 60px -18px rgba(0, 0, 0, 0.9), 0 0 0 1px rgba(${accent.rgb}, 0.18), 0 0 42px -14px rgba(${accent.rgb}, 0.36)`
                      : `0 24px 52px -20px rgba(24, 22, 18, 0.18), 0 0 0 1px rgba(${accent.rgb}, 0.22)`,
                }}
              >
                {/* Mini top bar */}
                <div
                  className="flex items-center justify-between border-b pb-2.5 sm:pb-3"
                  style={{borderColor: surface.hairline}}
                >
                  <span
                    className="text-xs font-semibold tracking-tight"
                    style={{color: surface.textPrimary}}
                  >
                    Yakusoku
                  </span>
                  <span
                    className="font-mono text-[10px] font-medium"
                    style={{color: accentText}}
                  >
                    {surface.name}
                  </span>
                </div>

                {/* Mini hero spotlight card inside device specimen */}
                <div
                  className="mt-3 rounded-2xl border p-3.5 transition-colors duration-500 sm:mt-4 sm:p-4"
                  style={{
                    background: `radial-gradient(circle at 80% 15%, rgba(${accent.rgb}, ${
                      mode === 'dark' ? 0.22 : 0.15
                    }), ${surface.card} 68%)`,
                    borderColor: surface.hairline,
                  }}
                >
                  <p className="text-[11px] font-medium" style={{color: accentText}}>
                    Continue Watching
                  </p>
                  <p
                    className="mt-0.5 text-sm font-semibold sm:mt-1"
                    style={{color: surface.textPrimary}}
                  >
                    Unified Library
                  </p>
                  <p
                    className="mt-1 text-[11px] leading-relaxed"
                    style={{color: surface.textSecondary}}
                  >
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
                      className="inline-flex h-8 items-center gap-1 rounded-full border px-3 text-[11px]"
                      style={{
                        backgroundColor: surface.elevated,
                        borderColor: surface.hairline,
                        color: surface.textPrimary,
                      }}
                    >
                      <Lock className="h-3 w-3" style={{color: accentText}} aria-hidden="true" />
                      <span>Local</span>
                    </span>
                  </div>
                </div>

                {/* Mini bottom progress bar */}
                <div className="mt-3 space-y-1.5 sm:mt-4 sm:space-y-2">
                  <div
                    className="flex items-center justify-between text-[11px]"
                    style={{color: surface.textSecondary}}
                  >
                    <span>Progress accent</span>
                    <span className="font-mono tabular-nums" style={{color: accentText}}>
                      68%
                    </span>
                  </div>
                  <div
                    className="h-1.5 w-full overflow-hidden rounded-full"
                    style={{backgroundColor: surface.hairline}}
                  >
                    <div
                      className="h-full w-[68%] rounded-full transition-colors duration-500"
                      style={{
                        backgroundColor: accent.hex,
                        boxShadow: `0 0 12px rgba(${accent.rgb}, ${
                          mode === 'dark' ? 0.75 : 0.4
                        })`,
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
