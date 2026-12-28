import {useEffect, useState} from 'react';
import {
  ArrowUpRight,
  Download,
  ExternalLink,
  Github,
  Layers,
  Lock,
  Puzzle,
  RefreshCw,
  SlidersHorizontal,
  Smartphone,
} from 'lucide-react';
import {
  ANIYOMI_URL,
  APP_ICON_SRC,
  ISSUES_URL,
  LICENSE_URL,
  MIHON_URL,
  REPO_URL,
} from './data/assets';
import {useLatestRelease} from './lib/githubRelease';
import {
  ACCENT_THEMES,
  SURFACE_THEMES,
  type AccentTheme,
  type SurfaceTheme,
} from './lib/themes';
import {AmbientDepthCanvas} from './components/AmbientDepthCanvas';
import {Navbar} from './components/Navbar';
import {HeroStage3D} from './components/HeroStage3D';
import {TiltBentoCard} from './components/TiltBentoCard';
import {CoverflowShowcase} from './components/CoverflowShowcase';
import {AppearancePreview} from './components/AppearancePreview';
import {AniyomiComparison} from './components/AniyomiComparison';
import {FaqAccordion} from './components/FaqAccordion';
import {ScrollReveal3D} from './components/ScrollReveal3D';

export default function App() {
  const release = useLatestRelease();
  const [heroMode, setHeroMode] = useState<'anime' | 'manga'>('anime');
  const [accent, setAccent] = useState<AccentTheme>(ACCENT_THEMES[0]);
  const [surface, setSurface] = useState<SurfaceTheme>(SURFACE_THEMES[0]);

  // Synchronize live global CSS custom properties & browser theme-color
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--accent', accent.hex);
    root.style.setProperty('--accent-hover', accent.hoverHex);
    root.style.setProperty('--accent-on', accent.onAccent);
    root.style.setProperty('--accent-rgb', accent.rgb);
    root.style.setProperty('--accent-tint', accent.tintRgba);
    root.style.setProperty('--accent-border', accent.borderRgba);

    root.style.setProperty('--bg', surface.bg);
    root.style.setProperty('--bg-rgb', surface.bgRgb);
    root.style.setProperty('--card', surface.card);
    root.style.setProperty('--card-rgb', surface.cardRgb);
    root.style.setProperty('--elevated', surface.elevated);
    root.style.setProperty('--hairline', surface.hairline);

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', surface.bg);
    }
  }, [accent, surface]);

  return (
    <div
      id="top"
      className="relative min-h-screen w-full overflow-x-hidden text-[#F5F4F0] transition-colors duration-500"
      style={{backgroundColor: 'var(--bg)'}}
    >
      {/* Subtle 60fps 3D depth field behind all sections */}
      <AmbientDepthCanvas accent={accent} surface={surface} />

      <div className="relative z-10 w-full overflow-x-hidden">
        <Navbar downloadUrl={release.downloadUrl} />

        <main className="pt-16">
          {/* Hero Section */}
          <section
            className="relative overflow-x-clip border-b"
            style={{borderColor: 'var(--hairline)'}}
          >
            <div className="relative mx-auto max-w-6xl px-5 pb-12 pt-5 sm:px-6 sm:pb-16 sm:pt-8 lg:pb-24 lg:pt-14">
              <div className="flex flex-col items-center gap-8 lg:grid lg:grid-cols-12 lg:items-center lg:gap-8">
                {/* Left Copy */}
                <div className="flex flex-col items-center text-center lg:col-span-6 lg:items-start lg:text-left xl:col-span-7">
                  {/* Top release link */}
                  <a
                    href={release.allReleasesUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[34px] max-w-full flex-wrap items-center justify-center rounded-full border px-3.5 py-1 text-xs font-medium text-[#D1D5DB] backdrop-blur-md transition-colors duration-200 hover:text-[#F5F4F0] sm:min-h-[36px] sm:px-4 sm:py-1.5"
                    style={{
                      backgroundColor: 'rgba(var(--card-rgb), 0.78)',
                      borderColor: 'rgba(var(--accent-rgb), 0.28)',
                    }}
                  >
                    <span className="tabular-nums" style={{color: accent.hex}}>
                      {release.version}
                    </span>
                    <span className="mx-2 text-white/20" aria-hidden="true">·</span>
                    <span>Android 8.0+</span>
                    <span className="mx-2 text-white/20" aria-hidden="true">·</span>
                    <span>Apache 2.0</span>
                  </a>

                  <h1 className="mt-4 max-w-2xl text-[clamp(2rem,5.2vw,3.95rem)] font-semibold leading-[1.07] tracking-[-0.028em] text-[#F5F4F0] text-balance sm:mt-6">
                    Anime &amp; Manga, unified and local-first.
                  </h1>

                  <p className="mt-3.5 max-w-xl text-[15px] leading-[1.6] text-[#B0B7C3] sm:mt-5 sm:text-[17px] sm:leading-[1.65]">
                    Stream anime and read manga with{' '}
                    <strong className="font-semibold text-[#F5F4F0]">YTIE</strong> on-device
                    personalization, encrypted local profiles, and zero cloud accounts.
                  </p>

                  {/* Primary & Secondary CTAs */}
                  <div className="mt-5 flex w-full flex-col items-stretch justify-center gap-2.5 sm:mt-8 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5 lg:justify-start">
                    <a
                      href={release.downloadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-accent inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full px-6 text-sm font-semibold"
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      <span>Download Beta APK</span>
                    </a>

                    <a
                      href={REPO_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border px-6 text-sm font-medium text-[#F5F4F0] backdrop-blur-md transition-colors duration-200 hover:border-white/[0.24] hover:bg-white/[0.06]"
                      style={{
                        backgroundColor: 'rgba(var(--card-rgb), 0.72)',
                        borderColor: 'rgba(255, 255, 255, 0.12)',
                      }}
                    >
                      <Github className="h-4 w-4" aria-hidden="true" />
                      <span>View on GitHub</span>
                    </a>
                  </div>

                  {/* Live release metadata & all APKs link */}
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 text-xs text-[#9CA3AF] lg:justify-start">
                    <span className="tabular-nums">
                      {release.apkLabel}
                      {release.apkSize ? ` (${release.apkSize})` : ''}
                    </span>
                    {release.publishedDate && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">Released {release.publishedDate}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <a
                      href={release.allReleasesUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium underline-offset-4 transition-opacity hover:underline hover:opacity-90"
                      style={{color: accent.hex}}
                    >
                      <span>All APKs &amp; releases</span>
                      <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </div>

                  {/* Touch-friendly inline quick accent dots */}
                  <div
                    className="mt-6 flex w-full max-w-md flex-wrap items-center justify-center gap-2 border-t pt-4 lg:mt-7 lg:w-auto lg:max-w-none lg:justify-start lg:gap-3 lg:pt-5"
                    style={{borderColor: 'var(--hairline)'}}
                  >
                    <span className="text-xs text-[#9CA3AF]">Live lighting:</span>
                    <div className="flex flex-wrap items-center justify-center gap-0.5 lg:gap-1" role="group" aria-label="Quick accent lighting switch">
                      {ACCENT_THEMES.map((item) => {
                        const active = item.id === accent.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setAccent(item)}
                            aria-label={`Switch lighting to ${item.name}`}
                            aria-pressed={active}
                            className="group inline-flex h-11 w-11 items-center justify-center rounded-full transition-transform duration-150 focus-visible:outline-offset-0 lg:h-8 lg:w-8"
                          >
                            <span
                              className="block h-5 w-5 rounded-full border transition-transform duration-150 group-hover:scale-125"
                              style={{
                                backgroundColor: item.hex,
                                borderColor: active ? '#F5F4F0' : 'rgba(255,255,255,0.2)',
                                boxShadow: active ? `0 0 12px rgba(${item.rgb}, 0.8)` : 'none',
                                transform: active ? 'scale(1.15)' : undefined,
                              }}
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <p className="mt-3 max-w-lg text-xs leading-relaxed text-[#9CA3AF]">
                    Free, open-source beta hobby project built on Aniyomi. Package ID{' '}
                    <code className="font-mono text-[#F5F4F0]">app.yakusoku</code> installs side by
                    side without replacing your existing setup.
                  </p>
                </div>

                {/* Right Sculpted Interactive 3D Hero Stage */}
                <div className="w-full lg:col-span-6 xl:col-span-5">
                  <HeroStage3D
                    heroMode={heroMode}
                    onModeChange={setHeroMode}
                    version={release.version}
                    accent={accent}
                    surface={surface}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Features Bento Grid */}
          <section
            id="features"
            aria-labelledby="features-heading"
            className="mx-auto max-w-6xl px-5 py-20 sm:px-6 lg:py-24"
          >
            <ScrollReveal3D>
              <div className="mb-10 max-w-2xl">
                <p className="text-xs font-medium" style={{color: accent.hex}}>
                  Features
                </p>
                <h2
                  id="features-heading"
                  className="mt-2.5 text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-[1.15] tracking-tight text-[#F5F4F0] text-balance"
                >
                  Built for people who prefer owning their library.
                </h2>
              </div>
            </ScrollReveal3D>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {/* 1. Unified Anime & Manga (wide) */}
              <ScrollReveal3D delay={0} className="md:col-span-2 lg:col-span-2 lg:order-1">
                <TiltBentoCard className="h-full">
                  <div style={{transform: 'translateZ(18px)'}}>
                    <span
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl border"
                      style={{
                        backgroundColor: 'rgba(var(--accent-rgb), 0.12)',
                        borderColor: 'rgba(var(--accent-rgb), 0.3)',
                        transform: 'translateZ(26px)',
                      }}
                    >
                      <Layers className="h-5 w-5" style={{color: accent.hex}} aria-hidden="true" />
                    </span>
                    <h3 className="mt-5 text-xl font-semibold tracking-tight text-[#F5F4F0]">
                      Unified Anime &amp; Manga
                    </h3>
                    <p className="mt-2.5 max-w-xl text-[15px] leading-relaxed text-[#B0B7C3]">
                      Switch seamlessly across Home, Explore, Library, Updates/Schedule, and unified
                      History without jumping between separate layouts or disconnected apps.
                    </p>
                  </div>
                  <div
                    className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-2 border-t pt-5 text-xs font-medium text-[#D1D5DB]"
                    style={{borderColor: 'var(--hairline)', transform: 'translateZ(10px)'}}
                  >
                    <span>Home</span>
                    <span className="text-white/20" aria-hidden="true">·</span>
                    <span>Explore</span>
                    <span className="text-white/20" aria-hidden="true">·</span>
                    <span>Library</span>
                    <span className="text-white/20" aria-hidden="true">·</span>
                    <span>Updates &amp; Schedule</span>
                    <span className="text-white/20" aria-hidden="true">·</span>
                    <span>Unified History</span>
                  </div>
                </TiltBentoCard>
              </ScrollReveal3D>

              {/* 2. YTIE — On-Device Taste Engine (wide, flagship highlighted) */}
              <ScrollReveal3D delay={120} className="md:col-span-2 lg:col-span-2 lg:order-4">
                <TiltBentoCard highlighted className="h-full">
                  <div style={{transform: 'translateZ(18px)'}}>
                    <span
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl border"
                      style={{
                        backgroundColor: 'rgba(var(--accent-rgb), 0.15)',
                        borderColor: 'rgba(var(--accent-rgb), 0.38)',
                        transform: 'translateZ(26px)',
                      }}
                    >
                      <SlidersHorizontal
                        className="h-5 w-5"
                        style={{color: accent.hex}}
                        aria-hidden="true"
                      />
                    </span>
                    <h3 className="mt-5 text-xl font-semibold tracking-tight text-[#F5F4F0]">
                      YTIE — On-Device Taste Engine
                    </h3>
                    <p className="mt-2.5 max-w-xl text-[15px] leading-relaxed text-[#B0B7C3]">
                      Custom-built, Kotlin-authoritative taste intelligence engine running 100%
                      locally on your device. Works across both{' '}
                      <strong className="font-semibold text-[#F5F4F0]">Anime and Manga</strong> with
                      cross-media taste transfer—what you watch informs what you read, and vice
                      versa—surfacing transparent recommendation reasons with zero cloud tracking.
                      Search-query text is disabled from storage by default, with per-media toggles
                      and one-tap reset.
                    </p>
                  </div>
                  <div
                    className="mt-7 flex flex-wrap items-center gap-2 border-t pt-5"
                    style={{borderColor: 'var(--hairline)', transform: 'translateZ(10px)'}}
                  >
                    <span
                      className="inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium text-[#F5F4F0]"
                      style={{
                        backgroundColor: 'rgba(var(--accent-rgb), 0.12)',
                        borderColor: 'rgba(var(--accent-rgb), 0.32)',
                      }}
                    >
                      Anime ↔ Manga Transfer
                    </span>
                    <span
                      className="inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium text-[#F5F4F0]"
                      style={{
                        backgroundColor: 'rgba(var(--accent-rgb), 0.12)',
                        borderColor: 'rgba(var(--accent-rgb), 0.32)',
                      }}
                    >
                      100% On-Device
                    </span>
                    <span
                      className="inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium text-[#F5F4F0]"
                      style={{
                        backgroundColor: 'rgba(var(--accent-rgb), 0.12)',
                        borderColor: 'rgba(var(--accent-rgb), 0.32)',
                      }}
                    >
                      Transparent Reasons
                    </span>
                  </div>
                </TiltBentoCard>
              </ScrollReveal3D>

              {/* 3. 100% Local-First Privacy (wide, #privacy anchor) */}
              <ScrollReveal3D delay={140} className="md:col-span-2 lg:col-span-2 lg:order-5">
                <TiltBentoCard id="privacy" highlighted className="h-full">
                  <div style={{transform: 'translateZ(18px)'}}>
                    <span
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl border"
                      style={{
                        backgroundColor: 'rgba(var(--accent-rgb), 0.15)',
                        borderColor: 'rgba(var(--accent-rgb), 0.38)',
                        transform: 'translateZ(26px)',
                      }}
                    >
                      <Lock className="h-5 w-5" style={{color: accent.hex}} aria-hidden="true" />
                    </span>
                    <h3 className="mt-5 text-xl font-semibold tracking-tight text-[#F5F4F0]">
                      100% Local-First Privacy
                    </h3>
                    <p className="mt-2.5 max-w-xl text-[15px] leading-relaxed text-[#B0B7C3]">
                      Zero cloud accounts, zero servers, and zero telemetry. Export and import your
                      full library, settings, and taste profile with a single password-protected{' '}
                      <strong className="font-semibold text-[#F5F4F0]">AES-256-GCM</strong> encrypted{' '}
                      <code className="font-mono text-sm text-[#F5F4F0]">.txt</code> file.
                    </p>
                  </div>

                  <div
                    className="mt-7 grid gap-3 border-t pt-5 sm:grid-cols-3"
                    style={{borderColor: 'var(--hairline)', transform: 'translateZ(10px)'}}
                  >
                    <div>
                      <p className="text-xs text-[#B0B7C3]">Cipher</p>
                      <p className="mt-0.5 font-mono text-xs font-medium text-[#F5F4F0]">
                        AES-256-GCM
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#B0B7C3]">Key derivation</p>
                      <p className="mt-0.5 font-mono text-xs font-medium text-[#F5F4F0]">
                        PBKDF2-SHA256
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#B0B7C3]">Work factor</p>
                      <p className="mt-0.5 font-mono text-xs font-medium tabular-nums text-[#F5F4F0]">
                        310,000 iterations
                      </p>
                    </div>
                  </div>
                </TiltBentoCard>
              </ScrollReveal3D>

              {/* 4. Side-by-Side Install */}
              <ScrollReveal3D delay={60} className="md:col-span-1 lg:col-span-1 lg:order-2">
                <TiltBentoCard className="h-full">
                  <div style={{transform: 'translateZ(18px)'}}>
                    <span
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl border"
                      style={{
                        backgroundColor: 'rgba(var(--accent-rgb), 0.12)',
                        borderColor: 'rgba(var(--accent-rgb), 0.3)',
                        transform: 'translateZ(26px)',
                      }}
                    >
                      <Smartphone className="h-5 w-5" style={{color: accent.hex}} aria-hidden="true" />
                    </span>
                    <h3 className="mt-5 text-lg font-semibold tracking-tight text-[#F5F4F0]">
                      Side-by-Side Install
                    </h3>
                    <p className="mt-2.5 text-[15px] leading-relaxed text-[#B0B7C3]">
                      Uses its own package ID so it installs cleanly alongside Aniyomi—try the beta
                      with zero risk to your current library.
                    </p>
                  </div>
                  <div
                    className="mt-7 border-t pt-4"
                    style={{borderColor: 'var(--hairline)', transform: 'translateZ(10px)'}}
                  >
                    <code className="font-mono text-xs" style={{color: accent.hex}}>
                      app.yakusoku
                    </code>
                  </div>
                </TiltBentoCard>
              </ScrollReveal3D>

              {/* 5. Built-in In-App Updater */}
              <ScrollReveal3D delay={80} className="md:col-span-1 lg:col-span-1 lg:order-3">
                <TiltBentoCard className="h-full">
                  <div style={{transform: 'translateZ(18px)'}}>
                    <span
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl border"
                      style={{
                        backgroundColor: 'rgba(var(--accent-rgb), 0.12)',
                        borderColor: 'rgba(var(--accent-rgb), 0.3)',
                        transform: 'translateZ(26px)',
                      }}
                    >
                      <RefreshCw className="h-5 w-5" style={{color: accent.hex}} aria-hidden="true" />
                    </span>
                    <h3 className="mt-5 text-lg font-semibold tracking-tight text-[#F5F4F0]">
                      Built-in In-App Updater
                    </h3>
                    <p className="mt-2.5 text-[15px] leading-relaxed text-[#B0B7C3]">
                      Checks GitHub Releases directly from inside the app with automatic ABI
                      matching for your device{' '}
                      <span className="text-[#9CA3AF]">(Obtainium also supported)</span>.
                    </p>
                  </div>
                  <a
                    href={release.allReleasesUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium transition-opacity hover:opacity-85"
                    style={{color: accent.hex, transform: 'translateZ(12px)'}}
                  >
                    <span>Check latest release</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </TiltBentoCard>
              </ScrollReveal3D>

              {/* 6. Extension Compatible */}
              <ScrollReveal3D delay={180} className="md:col-span-2 lg:col-span-1 lg:order-6">
                <TiltBentoCard className="h-full">
                  <div style={{transform: 'translateZ(18px)'}}>
                    <span
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl border"
                      style={{
                        backgroundColor: 'rgba(var(--accent-rgb), 0.12)',
                        borderColor: 'rgba(var(--accent-rgb), 0.3)',
                        transform: 'translateZ(26px)',
                      }}
                    >
                      <Puzzle className="h-5 w-5" style={{color: accent.hex}} aria-hidden="true" />
                    </span>
                    <h3 className="mt-5 text-lg font-semibold tracking-tight text-[#F5F4F0]">
                      Extension Compatible
                    </h3>
                    <p className="mt-2.5 text-[15px] leading-relaxed text-[#B0B7C3]">
                      Works with standard Aniyomi anime and manga extension repositories. No sources
                      or media are bundled with the app.
                    </p>
                  </div>
                  <p
                    className="mt-7 border-t pt-4 text-xs text-[#B0B7C3]"
                    style={{borderColor: 'var(--hairline)', transform: 'translateZ(10px)'}}
                  >
                    Bring your own repositories · zero pre-installed sources
                  </p>
                </TiltBentoCard>
              </ScrollReveal3D>
            </div>
          </section>

          {/* Interactive 3D Coverflow Screenshots Showcase */}
          <CoverflowShowcase accent={accent} surface={surface} />

          {/* Live Global 3D Lighting Appearance Preview */}
          <AppearancePreview
            accent={accent}
            surface={surface}
            onSelectAccent={setAccent}
            onSelectSurface={setSurface}
          />

          {/* Built on Aniyomi — What Yakusoku Adds */}
          <AniyomiComparison />

          {/* Install Guide & FAQ */}
          <FaqAccordion />

          {/* Quiet Download CTA Band */}
          <section className="mx-auto max-w-6xl px-5 pb-20 sm:px-6">
            <ScrollReveal3D>
              <div
                className="relative flex flex-col items-start justify-between gap-6 overflow-hidden rounded-[28px] border p-7 backdrop-blur-xl transition-colors duration-500 sm:p-10 md:flex-row md:items-center"
                style={{
                  backgroundColor: 'rgba(var(--card-rgb), 0.84)',
                  borderColor: 'rgba(var(--accent-rgb), 0.25)',
                  boxShadow: `0 24px 68px -28px rgba(0,0,0,0.88), 0 0 48px -24px rgba(${accent.rgb}, 0.24)`,
                }}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-20 -bottom-24 h-64 w-64 rounded-full blur-3xl transition-colors duration-500"
                  style={{
                    background: `radial-gradient(circle, rgba(${accent.rgb}, 0.22), transparent 70%)`,
                  }}
                />
                <div className="relative max-w-xl">
                  <p className="text-xs font-medium tabular-nums" style={{color: accent.hex}}>
                    {release.version} · Open-source beta
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#F5F4F0] text-balance">
                    Try Yakusoku on Android today.
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#B0B7C3]">
                    Free under Apache License 2.0. Installs beside Aniyomi with your existing
                    extensions.
                  </p>
                </div>
                <div className="relative flex shrink-0 flex-wrap items-center gap-3">
                  <a
                    href={release.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-accent inline-flex min-h-[46px] items-center gap-2 whitespace-nowrap rounded-full px-6 text-sm font-semibold"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Download APK</span>
                  </a>
                  <a
                    href={release.allReleasesUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[46px] items-center gap-1.5 whitespace-nowrap rounded-full border px-5 text-sm font-medium text-[#F5F4F0] transition-colors hover:bg-white/[0.06]"
                    style={{
                      backgroundColor: 'rgba(var(--bg-rgb), 0.7)',
                      borderColor: 'var(--hairline)',
                    }}
                  >
                    <span>All releases</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </ScrollReveal3D>
          </section>
        </main>

        {/* Footer */}
        <footer
          className="border-t backdrop-blur-md transition-colors duration-500"
          style={{
            backgroundColor: 'rgba(var(--bg-rgb), 0.85)',
            borderColor: 'var(--hairline)',
          }}
        >
          <div className="mx-auto max-w-6xl px-5 py-12 sm:px-6">
            <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
              <div className="max-w-lg">
                <div className="flex items-center gap-2.5">
                  <span
                    className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-[8px] border"
                    style={{
                      backgroundColor: 'var(--card)',
                      borderColor: 'rgba(255, 255, 255, 0.12)',
                    }}
                  >
                    <img
                      src={APP_ICON_SRC}
                      alt="Yakusoku icon"
                      width={28}
                      height={28}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </span>
                  <span className="text-base font-semibold tracking-tight text-[#F5F4F0]">
                    Yakusoku
                  </span>
                </div>

                <p className="mt-4 text-xs leading-relaxed text-[#B0B7C3]">
                  Disclaimer: Yakusoku is a free, open-source beta hobby project. It does not host,
                  bundle, distribute, or provide any anime, manga, or media content. Users are
                  responsible for any extensions or repositories they choose to add.
                </p>

                <p className="mt-3 text-xs leading-relaxed text-[#B0B7C3]">
                  Built with gratitude on{' '}
                  <a
                    href={ANIYOMI_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#F5F4F0] underline decoration-white/30 underline-offset-4 transition-colors hover:opacity-85"
                  >
                    Aniyomi
                  </a>
                  ,{' '}
                  <a
                    href={MIHON_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#F5F4F0] underline decoration-white/30 underline-offset-4 transition-colors hover:opacity-85"
                  >
                    Mihon
                  </a>
                  , and the legacy of Tachiyomi.
                </p>
              </div>

              <nav aria-label="Footer links" className="grid grid-cols-2 gap-x-10 gap-y-3 text-sm">
                <a
                  href={REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#B0B7C3] transition-colors hover:text-[#F5F4F0]"
                >
                  GitHub Repo
                </a>
                <a
                  href={release.allReleasesUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#B0B7C3] transition-colors hover:text-[#F5F4F0]"
                >
                  Latest Release
                </a>
                <a
                  href={ISSUES_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#B0B7C3] transition-colors hover:text-[#F5F4F0]"
                >
                  Issues
                </a>
                <a
                  href={LICENSE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#B0B7C3] transition-colors hover:text-[#F5F4F0]"
                >
                  Apache License 2.0
                </a>
              </nav>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
