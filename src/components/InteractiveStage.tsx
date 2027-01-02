import {useState} from 'react';
import {BookOpen, Check, Compass, Home, Library, Moon, Play, Sun} from 'lucide-react';
import {SCREENSHOT_ASSETS} from '../data/assets';
import {
  ACCENT_THEMES,
  DARK_SURFACES,
  LIGHT_SURFACES,
  getAccentTextColor,
  type AccentTheme,
  type SurfaceTheme,
  type ThemeMode,
} from '../lib/themes';
import {PhoneFrame, ScreenshotImage} from './PhoneScreens';

interface ScreenOption {
  id: 'anime' | 'manga' | 'details' | 'profile';
  label: string;
  src: string;
  alt: string;
  description: string;
}

const APP_SCREENS: ScreenOption[] = [
  {
    id: 'anime',
    label: 'Anime Home',
    src: SCREENSHOT_ASSETS.animeHome,
    alt: 'Yakusoku Anime Home screen displaying continue watching and YTIE recommendations',
    description:
      'Unified Home feed with Continue Watching, release awareness, and on-device YTIE recommendations explaining each suggestion.',
  },
  {
    id: 'manga',
    label: 'Manga Home',
    src: SCREENSHOT_ASSETS.mangaHome,
    alt: 'Yakusoku Manga Home screen with matching layout and cross-media recommendations',
    description:
      'Matching layout for Manga with shared navigation, reading history, and TasteFusion picks informed by what you watch.',
  },
  {
    id: 'details',
    label: 'Title Details',
    src: SCREENSHOT_ASSETS.details,
    alt: 'Yakusoku Title Details screen showing synopsis, progress controls, and source selection',
    description:
      'Clean synopsis, episode and chapter lists, tracker status, and transparent source selection when multiple sources match.',
  },
  {
    id: 'profile',
    label: 'Local Profile',
    src: SCREENSHOT_ASSETS.localProfile,
    alt: 'Yakusoku Local Profile screen showing library stats and encrypted backup options',
    description:
      'On-device watch and read statistics, AES-256-GCM encrypted .txt export and import, and .tachibk backup support.',
  },
];

type StageTab = 'screens' | 'themes';

interface InteractiveStageProps {
  accent: AccentTheme;
  surface: SurfaceTheme;
  onSelectAccent: (accent: AccentTheme) => void;
  onSelectSurface: (surface: SurfaceTheme) => void;
}

export function InteractiveStage({
  accent,
  surface,
  onSelectAccent,
  onSelectSurface,
}: InteractiveStageProps) {
  const [stageTab, setStageTab] = useState<StageTab>('screens');
  const [activeScreenId, setActiveScreenId] = useState<ScreenOption['id']>('anime');

  const activeScreen = APP_SCREENS.find((item) => item.id === activeScreenId) ?? APP_SCREENS[0];
  const mode: ThemeMode = surface.mode;
  const visibleSurfaces = mode === 'dark' ? DARK_SURFACES : LIGHT_SURFACES;
  const accentTextOnSurface = getAccentTextColor(accent, mode);

  const handleModeSwitch = (nextMode: ThemeMode) => {
    if (nextMode === mode) return;
    onSelectSurface(nextMode === 'dark' ? DARK_SURFACES[0] : LIGHT_SURFACES[0]);
  };

  return (
    <section
      id="showcase"
      aria-labelledby="showcase-heading"
      className="band-alabaster w-full"
    >
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-6 lg:py-16">
        {/* Heading row + pill segmented control mirroring Yakusoku Android switcher */}
        <div className="flex flex-col justify-between gap-5 pb-7 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <h2 id="showcase-heading" className="poster-heading">
              Inspect every screen and tune every surface.
            </h2>
            <p
              className="mt-2.5 max-w-[60ch] text-[length:var(--text-body)]"
              style={{color: 'var(--text-muted)'}}
            >
              Browse real Android captures from Yakusoku or switch between all 6 surfaces and 6
              accents live.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Preview mode"
            className="inline-flex shrink-0 self-start rounded-full border p-1 md:self-auto"
            style={{
              backgroundColor: 'var(--surface-elevated)',
              borderColor: 'var(--hairline)',
            }}
          >
            {(
              [
                {id: 'screens', label: 'App Screens'},
                {id: 'themes', label: 'Theme Studio'},
              ] as const
            ).map((tab) => {
              const selected = stageTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`tab-${tab.id}`}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  aria-controls={`panel-${tab.id}`}
                  onClick={() => setStageTab(tab.id)}
                  className="min-h-[44px] whitespace-nowrap rounded-full px-5 text-[length:var(--text-sm)] font-semibold transition-[background-color,color] duration-180 md:min-h-[40px]"
                  style={
                    selected
                      ? {
                          backgroundColor: '#111318',
                          color: '#F5F3EE',
                        }
                      : {
                          backgroundColor: 'transparent',
                          color: 'var(--text-muted)',
                        }
                  }
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Unified 20px-radius Phone & Theme Studio Stage */}
        <div
          className="grid items-center gap-10 rounded-[20px] border p-5 sm:p-7 lg:grid-cols-12 lg:gap-12 lg:p-10"
          style={{
            backgroundColor: '#FAF9F6',
            borderColor: 'var(--hairline)',
          }}
        >
          {/* Controls Column */}
          <div className="order-last lg:order-first lg:col-span-7">
            {stageTab === 'screens' ? (
              <div
                id="panel-screens"
                role="tabpanel"
                aria-labelledby="tab-screens"
              >
                <div
                  role="radiogroup"
                  aria-label="Choose app screenshot"
                  className="divide-y border-b border-t"
                  style={{borderColor: 'var(--hairline)'}}
                >
                  {APP_SCREENS.map((screen) => {
                    const active = screen.id === activeScreenId;
                    return (
                      <button
                        key={screen.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setActiveScreenId(screen.id)}
                        className="flex min-h-[60px] w-full flex-col justify-center py-4 text-left transition-colors duration-150"
                      >
                        <div className="flex items-center justify-between gap-4">
                          <span
                            className="font-display text-[length:var(--text-body)] font-bold tracking-[-0.02em]"
                            style={{color: active ? 'var(--accent-text)' : 'var(--text-primary)'}}
                          >
                            {screen.label}
                          </span>
                          <span
                            aria-hidden="true"
                            className="h-2.5 w-2.5 shrink-0 rounded-full transition-opacity duration-150"
                            style={{
                              backgroundColor: '#8F6B24',
                              opacity: active ? 1 : 0,
                            }}
                          />
                        </div>
                        <p
                          className="mt-1.5 max-w-[58ch] text-[length:var(--text-body)] leading-relaxed"
                          style={{color: active ? 'var(--text-primary)' : 'var(--text-muted)'}}
                        >
                          {screen.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div
                id="panel-themes"
                role="tabpanel"
                aria-labelledby="tab-themes"
                className="space-y-8"
              >
                {/* Polarity + Surfaces */}
                <div>
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <span
                      className="text-[length:var(--text-body)] font-semibold"
                      style={{color: 'var(--text-primary)'}}
                    >
                      {mode === 'dark' ? 'Dark surfaces' : 'Light surfaces'}
                    </span>

                    <div
                      role="group"
                      aria-label="Theme mode"
                      className="inline-flex rounded-full border p-1"
                      style={{
                        backgroundColor: 'var(--surface-elevated)',
                        borderColor: 'var(--hairline)',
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
                            onClick={() => handleModeSwitch(id)}
                            className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-[length:var(--text-sm)] font-semibold transition-[background-color,color] duration-180"
                            style={
                              active
                                ? {backgroundColor: '#111318', color: '#F5F3EE'}
                                : {color: 'var(--text-muted)'}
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
                          className="flex min-h-[76px] items-center gap-3 rounded-[14px] border p-3.5 text-left transition-[background-color,border-color] duration-180"
                          style={{
                            borderColor: active ? '#8F6B24' : 'var(--hairline)',
                            backgroundColor: active ? 'var(--surface-elevated)' : 'transparent',
                          }}
                        >
                          <span
                            aria-hidden="true"
                            className="h-8 w-8 shrink-0 rounded-[8px] border"
                            style={{
                              backgroundColor: item.bg,
                              borderColor: 'rgba(17, 19, 24, 0.22)',
                            }}
                          />
                          <div className="min-w-0">
                            <p
                              className="text-[length:var(--text-sm)] font-semibold"
                              style={{color: 'var(--text-primary)'}}
                            >
                              {item.name}
                            </p>
                            <p
                              className="mt-0.5 text-[length:var(--text-sm)] leading-snug"
                              style={{color: 'var(--text-muted)'}}
                            >
                              {item.note}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Accent Swatches */}
                <div className="border-t pt-7" style={{borderTopColor: 'var(--hairline)'}}>
                  <div className="mb-4 flex items-baseline justify-between gap-4">
                    <span
                      className="text-[length:var(--text-body)] font-semibold"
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
                          className="flex min-h-[76px] min-w-[44px] flex-col items-center justify-center gap-2 rounded-[14px] border p-2.5 transition-[background-color,border-color] duration-180"
                          style={{
                            borderColor: active ? '#111318' : 'var(--hairline)',
                            backgroundColor: active ? 'var(--surface-elevated)' : 'transparent',
                            color: 'var(--text-primary)',
                          }}
                        >
                          <span
                            className="flex h-6 w-6 items-center justify-center rounded-full border border-black/15"
                            style={{backgroundColor: item.hex}}
                          >
                            {active && (
                              <Check
                                className="h-3.5 w-3.5 stroke-[2.75]"
                                style={{color: item.onAccent}}
                                aria-hidden="true"
                              />
                            )}
                          </span>
                          <span className="text-[length:var(--text-sm)] font-medium">
                            {item.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <p
                  className="max-w-[58ch] text-[length:var(--text-sm)] leading-relaxed"
                  style={{color: 'var(--text-muted)'}}
                >
                  Video Player and Picture-in-Picture overlays preserve dark chrome across every
                  Light surface for comfortable playback.
                </p>
              </div>
            )}
          </div>

          {/* Flat Architectural Phone Preview Column */}
          <div className="order-first flex flex-col items-center lg:order-last lg:col-span-5">
            <PhoneFrame surface={surface} accent={accent}>
              {stageTab === 'screens' ? (
                <ScreenshotImage
                  key={activeScreen.id}
                  src={activeScreen.src}
                  alt={activeScreen.alt}
                  label={activeScreen.label}
                  eager={activeScreen.id === 'anime'}
                  priority={activeScreen.id === 'anime'}
                />
              ) : (
                <div
                  className="flex h-full flex-col justify-between px-4 pb-4 pt-8 transition-colors duration-200"
                  style={{backgroundColor: surface.bg, color: surface.textPrimary}}
                >
                  <div>
                    {/* App Top Row */}
                    <div
                      className="flex items-center justify-between border-b pb-3"
                      style={{borderBottomColor: surface.hairline}}
                    >
                      <span className="font-display text-[17px] font-extrabold tracking-[-0.03em]">
                        Yakusoku
                      </span>
                      <span
                        className="text-[length:var(--text-sm)] font-semibold"
                        style={{color: accentTextOnSurface}}
                      >
                        {surface.name}
                      </span>
                    </div>

                    {/* Featured Entry Block */}
                    <div
                      className="mt-4 rounded-[14px] p-3.5"
                      style={{backgroundColor: surface.card}}
                    >
                      <p
                        className="text-[length:var(--text-sm)] font-medium"
                        style={{color: accentTextOnSurface}}
                      >
                        Continue watching
                      </p>
                      <p className="mt-1 text-[length:var(--text-body)] font-bold">
                        Unified Library
                      </p>
                      <p
                        className="mt-1 text-[length:var(--text-sm)] leading-snug"
                        style={{color: surface.textSecondary}}
                      >
                        Anime and manga synced locally with zero cloud account.
                      </p>

                      <div className="mt-4 flex items-center gap-3">
                        <span
                          className="inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-[length:var(--text-sm)] font-semibold transition-[background-color,color] duration-200"
                          style={{
                            backgroundColor: accent.hex,
                            color: accent.onAccent,
                          }}
                        >
                          <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                          <span>Resume</span>
                        </span>
                        <span
                          className="text-[length:var(--text-sm)] tabular-nums"
                          style={{color: surface.textMuted}}
                        >
                          Ep 8 / 12
                        </span>
                      </div>
                    </div>

                    {/* Progress Block */}
                    <div
                      className="mt-3.5 rounded-[14px] p-3.5"
                      style={{backgroundColor: surface.card}}
                    >
                      <div className="flex items-center justify-between text-[length:var(--text-sm)]">
                        <span style={{color: surface.textSecondary}}>Reading progress</span>
                        <span
                          className="font-semibold tabular-nums"
                          style={{color: accentTextOnSurface}}
                        >
                          68%
                        </span>
                      </div>
                      <div
                        className="mt-2 h-1.5 w-full overflow-hidden rounded-full"
                        style={{backgroundColor: surface.hairline}}
                      >
                        <div
                          className="h-full w-[68%] rounded-full transition-[background-color] duration-200"
                          style={{backgroundColor: accent.hex}}
                        />
                      </div>
                    </div>

                    {/* Active Swatch Readout */}
                    <div
                      className="mt-4 flex items-center justify-between border-t pt-3 text-[length:var(--text-sm)]"
                      style={{borderTopColor: surface.hairline}}
                    >
                      <span style={{color: surface.textMuted}}>Accent</span>
                      <span className="font-semibold tabular-nums">
                        {accent.name} · {accent.hex}
                      </span>
                    </div>
                  </div>

                  {/* Mock Bottom Nav */}
                  <div
                    className="grid grid-cols-4 border-t pt-2.5 text-center"
                    style={{borderTopColor: surface.hairline}}
                  >
                    {[
                      {label: 'Home', Icon: Home, active: true},
                      {label: 'Explore', Icon: Compass, active: false},
                      {label: 'Library', Icon: Library, active: false},
                      {label: 'Manga', Icon: BookOpen, active: false},
                    ].map(({label, Icon, active}) => (
                      <div
                        key={label}
                        className="flex flex-col items-center gap-1"
                        style={{color: active ? accentTextOnSurface : surface.textMuted}}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                        <span className="text-[12px] font-medium leading-none">{label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </PhoneFrame>

            <p
              className="mt-4 text-center text-[length:var(--text-sm)]"
              style={{color: 'var(--text-muted)'}}
            >
              {stageTab === 'screens'
                ? `${activeScreen.label} · Android capture`
                : `${surface.name} (${mode === 'dark' ? 'Dark' : 'Light'}) · ${accent.name}`}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
