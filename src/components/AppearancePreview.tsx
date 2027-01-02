import {Check, Moon, Play, Sun} from 'lucide-react';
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
      className="relative mx-auto max-w-6xl overflow-x-clip border-t px-5 py-20 sm:px-6 lg:py-24"
      style={{borderColor: 'var(--hairline)'}}
    >
      <ScrollReveal3D>
        <div className="mb-10 max-w-2xl sm:mb-12">
          <h2
            id="appearance-heading"
            className="font-semibold leading-[1.12] tracking-[-0.025em] text-balance"
            style={{fontSize: 'var(--text-heading)', color: 'var(--text-primary)'}}
          >
            Dial in the atmosphere in dark or light mode.
          </h2>
          <p
            className="mt-3 text-[length:var(--text-body)] leading-relaxed"
            style={{color: 'var(--text-secondary)'}}
          >
            Pick any of six accent hues, switch between Dark and Light mode, and preview all six
            surfaces across the site in real time. Video Player and PiP overlays stay dark in every
            theme.
          </p>
        </div>
      </ScrollReveal3D>

      <ScrollReveal3D delay={60}>
        <div
          className="relative grid gap-8 rounded-[24px] p-6 transition-colors duration-200 sm:p-8 lg:grid-cols-12 lg:items-center lg:gap-12 lg:p-10"
          style={{
            backgroundColor: `rgba(${surface.cardRgb}, 0.72)`,
            border: `1px solid ${surface.hairline}`,
          }}
        >
          {/* Controls Column */}
          <div className="order-last space-y-8 lg:order-first lg:col-span-7">
            {/* Accent Swatches */}
            <div>
              <div className="mb-4 flex items-baseline justify-between gap-4">
                <span
                  className="text-[length:var(--text-sm)] font-semibold"
                  style={{color: 'var(--text-primary)'}}
                >
                  Accent palette
                </span>
                <span
                  className="text-[length:var(--text-sm)] tabular-nums"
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
                      className="group flex min-h-[72px] min-w-[44px] flex-col items-center justify-center gap-2 rounded-xl border p-2.5 transition-[background-color,border-color,color,transform] duration-180 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97]"
                      style={{
                        backgroundColor: active
                          ? `rgba(${item.rgb}, ${mode === 'dark' ? 0.14 : 0.11})`
                          : 'transparent',
                        borderColor: active ? item.hex : surface.hairline,
                        color: active ? surface.textPrimary : surface.textSecondary,
                      }}
                    >
                      <span
                        className="relative flex h-6 w-6 items-center justify-center rounded-full transition-transform duration-150 group-hover:scale-110"
                        style={{backgroundColor: item.hex}}
                      >
                        {active && (
                          <Check
                            className="h-3.5 w-3.5 stroke-[2.5]"
                            style={{color: item.onAccent}}
                            aria-hidden="true"
                          />
                        )}
                      </span>
                      <span className="text-[length:var(--text-sm)] font-medium">{item.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dark / Light Mode Segmented Toggle + 3 Surfaces */}
            <div className="border-t pt-7" style={{borderColor: surface.hairline}}>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <span
                  className="text-[length:var(--text-sm)] font-semibold"
                  style={{color: 'var(--text-primary)'}}
                >
                  {mode === 'dark' ? 'Dark surface' : 'Light surface'}
                </span>

                <div
                  role="group"
                  aria-label="Theme polarity"
                  className="inline-flex items-center rounded-full p-1"
                  style={{
                    backgroundColor: surface.bg,
                    border: `1px solid ${surface.hairline}`,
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
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 text-[length:var(--text-sm)] font-semibold transition-[background-color,color] duration-180 ease-[cubic-bezier(0.22,1,0.36,1)] md:min-h-[36px]"
                        style={
                          active
                            ? {
                                backgroundColor: accent.hex,
                                color: accent.onAccent,
                              }
                            : {color: surface.textSecondary}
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
                className="grid gap-2.5 sm:grid-cols-3"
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
                      className="flex min-h-[76px] items-center gap-3 rounded-xl border p-3.5 text-left transition-[background-color,border-color,transform] duration-180 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98]"
                      style={{
                        backgroundColor: active
                          ? `rgba(${accent.rgb}, ${mode === 'dark' ? 0.1 : 0.08})`
                          : 'transparent',
                        borderColor: active ? accent.hex : surface.hairline,
                      }}
                    >
                      <span
                        aria-hidden="true"
                        className="h-8 w-8 shrink-0 rounded-lg border"
                        style={{
                          backgroundColor: item.bg,
                          borderColor: item.borderStrong,
                        }}
                      />
                      <div className="min-w-0">
                        <p
                          className="text-[length:var(--text-sm)] font-semibold"
                          style={{color: surface.textPrimary}}
                        >
                          {item.name}
                        </p>
                        <p
                          className="mt-0.5 text-[length:var(--text-sm)] leading-snug"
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

          {/* Live Mini UI Specimen (order-first on <1024px) */}
          <div
            className="order-first flex justify-center lg:order-last lg:col-span-5"
            style={{perspective: '1000px'}}
          >
            <div
              className="w-full max-w-[320px] rounded-[20px] p-5 transition-[background-color,border-color,box-shadow] duration-220 ease-[cubic-bezier(0.22,1,0.36,1)] lg:[transform:rotateY(-8deg)_rotateX(4deg)]"
              style={{
                backgroundColor: surface.bg,
                border: `1px solid ${surface.borderStrong}`,
                boxShadow:
                  mode === 'dark'
                    ? '0 24px 52px -20px rgba(0, 0, 0, 0.85)'
                    : '0 20px 44px -20px rgba(24, 22, 18, 0.14)',
              }}
            >
              {/* Specimen top bar */}
              <div
                className="flex items-center justify-between border-b pb-3"
                style={{borderColor: surface.hairline}}
              >
                <span
                  className="text-[length:var(--text-sm)] font-bold tracking-[-0.02em]"
                  style={{color: surface.textPrimary}}
                >
                  Yakusoku
                </span>
                <span
                  className="text-[length:var(--text-sm)] font-medium"
                  style={{color: accentText}}
                >
                  {surface.name}
                </span>
              </div>

              {/* Specimen content */}
              <div className="mt-4">
                <p
                  className="text-[length:var(--text-body)] font-semibold"
                  style={{color: surface.textPrimary}}
                >
                  Unified Library
                </p>
                <p
                  className="mt-1 text-[length:var(--text-sm)] leading-relaxed"
                  style={{color: surface.textSecondary}}
                >
                  Anime and manga kept locally on your device with zero cloud account.
                </p>

                <div className="mt-4 flex items-center gap-4">
                  <span
                    className="inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-[length:var(--text-sm)] font-semibold transition-colors duration-180"
                    style={{
                      backgroundColor: accent.hex,
                      color: accent.onAccent,
                    }}
                  >
                    <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    <span>Resume</span>
                  </span>
                  <span
                    className="text-[length:var(--text-sm)] font-medium"
                    style={{color: surface.textSecondary}}
                  >
                    Local only
                  </span>
                </div>
              </div>

              {/* Progress bar */}
              <div
                className="mt-5 space-y-2 border-t pt-4"
                style={{borderColor: surface.hairline}}
              >
                <div
                  className="flex items-center justify-between text-[length:var(--text-sm)]"
                  style={{color: surface.textSecondary}}
                >
                  <span>Progress accent</span>
                  <span className="tabular-nums font-medium" style={{color: accentText}}>
                    68%
                  </span>
                </div>
                <div
                  className="h-1.5 w-full overflow-hidden rounded-full"
                  style={{backgroundColor: surface.hairline}}
                >
                  <div
                    className="h-full w-[68%] rounded-full transition-colors duration-200"
                    style={{backgroundColor: accent.hex}}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </ScrollReveal3D>
    </section>
  );
}
