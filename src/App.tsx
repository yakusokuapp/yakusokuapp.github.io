import {useEffect, useState} from 'react';
import {
  ArrowUpRight,
  BookOpen,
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
import {REPO_URL} from './data/assets';
import {getGuideBySlug} from './data/guides';
import {useLatestRelease} from './lib/githubRelease';
import {useRouter} from './lib/router';
import {
  ACCENT_THEMES,
  SURFACE_THEMES,
  getAccentTextColor,
  type AccentTheme,
  type SurfaceTheme,
} from './lib/themes';
import {AmbientDepthCanvas} from './components/AmbientDepthCanvas';
import {Navbar} from './components/Navbar';
import {Footer} from './components/Footer';
import {HeroStage3D} from './components/HeroStage3D';
import {TiltBentoCard} from './components/TiltBentoCard';
import {CoverflowShowcase} from './components/CoverflowShowcase';
import {AppearancePreview} from './components/AppearancePreview';
import {AniyomiComparison} from './components/AniyomiComparison';
import {FaqAccordion} from './components/FaqAccordion';
import {ScrollReveal3D} from './components/ScrollReveal3D';
import {GuidesPage} from './components/GuidesPage';
import {ChangelogsPage} from './components/ChangelogsPage';

const HOME_TITLE = 'Yakusoku — Local-First Android Anime & Manga App (Aniyomi Fork)';

export default function App() {
  const {route, navigate} = useRouter();
  const release = useLatestRelease();
  const [heroMode, setHeroMode] = useState<'anime' | 'manga'>('anime');
  const [accent, setAccent] = useState<AccentTheme>(ACCENT_THEMES[0]);
  const [surface, setSurface] = useState<SurfaceTheme>(SURFACE_THEMES[0]);

  const accentText = getAccentTextColor(accent, surface.mode);

  // Dynamic document title on route changes
  useEffect(() => {
    if (route.name === 'home') {
      document.title = HOME_TITLE;
    } else if (route.name === 'changelogs') {
      document.title = 'Changelogs — Yakusoku';
    } else {
      const activeGuide = getGuideBySlug(route.slug);
      document.title = `${activeGuide.title} — Yakusoku Guides`;
    }
  }, [route]);

  // Synchronize live global CSS custom properties, dark class, and browser theme-color
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', surface.mode === 'dark');

    root.style.setProperty('--accent', accent.hex);
    root.style.setProperty('--accent-text', accentText);
    root.style.setProperty('--accent-hover', accent.hoverHex);
    root.style.setProperty('--accent-on', accent.onAccent);
    root.style.setProperty('--accent-rgb', accent.rgb);
    root.style.setProperty(
      '--accent-tint',
      `rgba(${accent.rgb}, ${surface.mode === 'dark' ? 0.14 : 0.1})`,
    );
    root.style.setProperty(
      '--accent-border',
      `rgba(${accent.rgb}, ${surface.mode === 'dark' ? 0.35 : 0.42})`,
    );

    root.style.setProperty('--bg', surface.bg);
    root.style.setProperty('--bg-rgb', surface.bgRgb);
    root.style.setProperty('--card', surface.card);
    root.style.setProperty('--card-rgb', surface.cardRgb);
    root.style.setProperty('--elevated', surface.elevated);
    root.style.setProperty('--hairline', surface.hairline);
    root.style.setProperty('--border-strong', surface.borderStrong);
    root.style.setProperty('--hover-bg', surface.hoverBg);
    root.style.setProperty('--code-bg', surface.codeBg);
    root.style.setProperty('--text-primary', surface.textPrimary);
    root.style.setProperty('--text-secondary', surface.textSecondary);
    root.style.setProperty('--text-muted', surface.textMuted);

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', surface.bg);
    }
  }, [accent, accentText, surface]);

  return (
    <div
      id="top"
      className="relative min-h-screen w-full overflow-x-hidden transition-colors duration-500"
      style={{backgroundColor: 'var(--bg)', color: 'var(--text-primary)'}}
    >
      {/* Subtle 60fps 3D depth field behind all sections */}
      <AmbientDepthCanvas accent={accent} surface={surface} />

      <div className="relative z-10 flex min-h-screen w-full flex-col overflow-x-hidden">
        <Navbar downloadUrl={release.downloadUrl} route={route} onNavigate={navigate} />

        <main className="flex-1">
          {route.name === 'guides' && <GuidesPage slug={route.slug} onNavigate={navigate} />}

          {route.name === 'changelogs' && <ChangelogsPage />}

          {route.name === 'home' && (
            <div className="pt-16">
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
                        href="/changelogs"
                        onClick={(e) => {
                          e.preventDefault();
                          navigate('/changelogs');
                        }}
                        className="inline-flex min-h-[34px] max-w-full flex-wrap items-center justify-center rounded-full border px-3.5 py-1 text-xs font-medium backdrop-blur-md transition-colors duration-200 sm:min-h-[36px] sm:px-4 sm:py-1.5"
                        style={{
                          backgroundColor: 'rgba(var(--card-rgb), 0.82)',
                          borderColor: 'var(--accent-border)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        <span className="tabular-nums font-semibold" style={{color: accentText}}>
                          {release.version}
                        </span>
                        <span className="mx-2 opacity-35" aria-hidden="true">·</span>
                        <span>Android 8.0+</span>
                        <span className="mx-2 opacity-35" aria-hidden="true">·</span>
                        <span>Apache 2.0</span>
                      </a>

                      <h1
                        className="mt-4 max-w-2xl text-[clamp(2rem,5.2vw,3.95rem)] font-semibold leading-[1.07] tracking-[-0.028em] text-balance sm:mt-6"
                        style={{color: 'var(--text-primary)'}}
                      >
                        Anime &amp; Manga, unified and local-first.
                      </h1>

                      <p
                        className="mt-3.5 max-w-xl text-[15px] leading-[1.6] sm:mt-5 sm:text-[17px] sm:leading-[1.65]"
                        style={{color: 'var(--text-secondary)'}}
                      >
                        Stream anime and read manga with{' '}
                        <strong className="font-semibold" style={{color: 'var(--text-primary)'}}>
                          YTIE
                        </strong>{' '}
                        on-device personalization, encrypted local profiles, and zero cloud
                        accounts.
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
                          href="/guides/getting-started"
                          onClick={(e) => {
                            e.preventDefault();
                            navigate('/guides/getting-started');
                          }}
                          className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border px-6 text-sm font-medium backdrop-blur-md transition-colors duration-200 hover:border-[color:var(--accent-border)]"
                          style={{
                            backgroundColor: 'rgba(var(--card-rgb), 0.78)',
                            borderColor: 'var(--border-strong)',
                            color: 'var(--text-primary)',
                          }}
                        >
                          <BookOpen className="h-4 w-4" aria-hidden="true" />
                          <span>Read the Setup Guides</span>
                        </a>

                        <a
                          href={REPO_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3 text-sm font-medium transition-opacity hover:opacity-80 lg:px-2"
                          style={{color: 'var(--text-secondary)'}}
                        >
                          <Github className="h-4 w-4" aria-hidden="true" />
                          <span>View on GitHub</span>
                        </a>
                      </div>

                      {/* Live release metadata & all APKs link */}
                      <div
                        className="mt-5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 text-xs lg:justify-start"
                        style={{color: 'var(--text-muted)'}}
                      >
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
                          style={{color: accentText}}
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
                        <span className="text-xs" style={{color: 'var(--text-muted)'}}>
                          Live lighting:
                        </span>
                        <div
                          className="flex flex-wrap items-center justify-center gap-0.5 lg:gap-1"
                          role="group"
                          aria-label="Quick accent lighting switch"
                        >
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
                                    borderColor: active
                                      ? surface.textPrimary
                                      : surface.borderStrong,
                                    boxShadow: active
                                      ? `0 0 12px rgba(${item.rgb}, 0.72)`
                                      : 'none',
                                    transform: active ? 'scale(1.15)' : undefined,
                                  }}
                                />
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <p
                        className="mt-3 max-w-lg text-xs leading-relaxed"
                        style={{color: 'var(--text-muted)'}}
                      >
                        Free, open-source beta hobby project built on Aniyomi. Package ID{' '}
                        <code
                          className="font-mono font-medium"
                          style={{color: 'var(--text-primary)'}}
                        >
                          app.yakusoku
                        </code>{' '}
                        installs side by side without replacing your existing setup.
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
                    <p className="text-xs font-medium" style={{color: accentText}}>
                      Features
                    </p>
                    <h2
                      id="features-heading"
                      className="mt-2.5 text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-[1.15] tracking-tight text-balance"
                      style={{color: 'var(--text-primary)'}}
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
                            backgroundColor: 'var(--accent-tint)',
                            borderColor: 'var(--accent-border)',
                            transform: 'translateZ(26px)',
                          }}
                        >
                          <Layers
                            className="h-5 w-5"
                            style={{color: accentText}}
                            aria-hidden="true"
                          />
                        </span>
                        <h3
                          className="mt-5 text-xl font-semibold tracking-tight"
                          style={{color: 'var(--text-primary)'}}
                        >
                          Unified Anime &amp; Manga
                        </h3>
                        <p
                          className="mt-2.5 max-w-xl text-[15px] leading-relaxed"
                          style={{color: 'var(--text-secondary)'}}
                        >
                          Switch seamlessly across Home, Explore, Library, Updates/Schedule, and
                          unified History without jumping between separate layouts or disconnected
                          apps. Keep series fresh with silent hourly background library updates.
                        </p>
                      </div>
                      <div
                        className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-2 border-t pt-5 text-xs font-medium"
                        style={{
                          borderColor: 'var(--hairline)',
                          color: 'var(--text-secondary)',
                          transform: 'translateZ(10px)',
                        }}
                      >
                        <span>Home</span>
                        <span className="opacity-35" aria-hidden="true">·</span>
                        <span>Explore</span>
                        <span className="opacity-35" aria-hidden="true">·</span>
                        <span>Library</span>
                        <span className="opacity-35" aria-hidden="true">·</span>
                        <span>Silent Hourly Updates</span>
                        <span className="opacity-35" aria-hidden="true">·</span>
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
                            backgroundColor: 'var(--accent-tint)',
                            borderColor: 'var(--accent-border)',
                            transform: 'translateZ(26px)',
                          }}
                        >
                          <SlidersHorizontal
                            className="h-5 w-5"
                            style={{color: accentText}}
                            aria-hidden="true"
                          />
                        </span>
                        <h3
                          className="mt-5 text-xl font-semibold tracking-tight"
                          style={{color: 'var(--text-primary)'}}
                        >
                          YTIE — On-Device Taste Engine
                        </h3>
                        <p
                          className="mt-2.5 max-w-xl text-[15px] leading-relaxed"
                          style={{color: 'var(--text-secondary)'}}
                        >
                          Custom-built, Kotlin-authoritative taste engine running 100% locally on
                          your device across both{' '}
                          <strong className="font-semibold" style={{color: 'var(--text-primary)'}}>
                            Anime and Manga
                          </strong>{' '}
                          with cross-media TasteFusion transfer and an upgraded{' '}
                          <strong className="font-semibold" style={{color: 'var(--text-primary)'}}>
                            on-device Deep Residual MLP Ranker
                          </strong>
                          . New in v0.1.0-beta.2/3: Connected Tracker Taste Sync reads AniList &amp;
                          MyAnimeList plus local Kitsu, Shikimori, Bangumi, Simkl, and MangaUpdates
                          tracks into a local-only snapshot to solve cold-start—auto-refreshing when
                          stale and purging immediately on logout or reset. Search-query text stays
                          disabled by default.
                        </p>
                      </div>
                      <div
                        className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t pt-5"
                        style={{borderColor: 'var(--hairline)', transform: 'translateZ(10px)'}}
                      >
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium" style={{color: 'var(--text-secondary)'}}>
                          <span>Anime ↔ Manga Transfer</span>
                          <span className="opacity-35" aria-hidden="true">·</span>
                          <span>Deep Residual MLP Ranker</span>
                          <span className="opacity-35" aria-hidden="true">·</span>
                          <span>Connected Tracker Taste Sync</span>
                        </div>
                        <a
                          href="/guides/ytie-recommendations"
                          onClick={(e) => {
                            e.preventDefault();
                            navigate('/guides/ytie-recommendations');
                          }}
                          className="inline-flex items-center gap-1 text-xs font-semibold transition-opacity hover:opacity-80"
                          style={{color: accentText}}
                        >
                          <span>YTIE guide</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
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
                            backgroundColor: 'var(--accent-tint)',
                            borderColor: 'var(--accent-border)',
                            transform: 'translateZ(26px)',
                          }}
                        >
                          <Lock
                            className="h-5 w-5"
                            style={{color: accentText}}
                            aria-hidden="true"
                          />
                        </span>
                        <h3
                          className="mt-5 text-xl font-semibold tracking-tight"
                          style={{color: 'var(--text-primary)'}}
                        >
                          100% Local-First Privacy
                        </h3>
                        <p
                          className="mt-2.5 max-w-xl text-[15px] leading-relaxed"
                          style={{color: 'var(--text-secondary)'}}
                        >
                          Zero cloud accounts, zero servers, and zero telemetry. Export and import
                          your full library, settings, and taste profile with a single
                          password-protected{' '}
                          <strong className="font-semibold" style={{color: 'var(--text-primary)'}}>
                            AES-256-GCM
                          </strong>{' '}
                          encrypted{' '}
                          <code
                            className="font-mono text-sm"
                            style={{color: 'var(--text-primary)'}}
                          >
                            .txt
                          </code>{' '}
                          file—plus full{' '}
                          <code
                            className="font-mono text-sm"
                            style={{color: 'var(--text-primary)'}}
                          >
                            .tachibk
                          </code>{' '}
                          compatibility.
                        </p>
                      </div>

                      <div
                        className="mt-7 grid gap-3 border-t pt-5 sm:grid-cols-3"
                        style={{borderColor: 'var(--hairline)', transform: 'translateZ(10px)'}}
                      >
                        <div>
                          <p className="text-xs" style={{color: 'var(--text-muted)'}}>
                            Cipher
                          </p>
                          <p
                            className="mt-0.5 font-mono text-xs font-medium"
                            style={{color: 'var(--text-primary)'}}
                          >
                            AES-256-GCM
                          </p>
                        </div>
                        <div>
                          <p className="text-xs" style={{color: 'var(--text-muted)'}}>
                            Key derivation
                          </p>
                          <p
                            className="mt-0.5 font-mono text-xs font-medium"
                            style={{color: 'var(--text-primary)'}}
                          >
                            PBKDF2-SHA256
                          </p>
                        </div>
                        <div>
                          <p className="text-xs" style={{color: 'var(--text-muted)'}}>
                            Work factor
                          </p>
                          <p
                            className="mt-0.5 font-mono text-xs font-medium tabular-nums"
                            style={{color: 'var(--text-primary)'}}
                          >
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
                            backgroundColor: 'var(--accent-tint)',
                            borderColor: 'var(--accent-border)',
                            transform: 'translateZ(26px)',
                          }}
                        >
                          <Smartphone
                            className="h-5 w-5"
                            style={{color: accentText}}
                            aria-hidden="true"
                          />
                        </span>
                        <h3
                          className="mt-5 text-lg font-semibold tracking-tight"
                          style={{color: 'var(--text-primary)'}}
                        >
                          Side-by-Side Install
                        </h3>
                        <p
                          className="mt-2.5 text-[15px] leading-relaxed"
                          style={{color: 'var(--text-secondary)'}}
                        >
                          Uses its own package ID so it installs cleanly alongside Aniyomi—try the
                          beta with zero risk to your current library.
                        </p>
                      </div>
                      <div
                        className="mt-7 border-t pt-4"
                        style={{borderColor: 'var(--hairline)', transform: 'translateZ(10px)'}}
                      >
                        <code className="font-mono text-xs font-medium" style={{color: accentText}}>
                          app.yakusoku
                        </code>
                      </div>
                    </TiltBentoCard>
                  </ScrollReveal3D>

                  {/* 5. Built-in In-App Updater & Silent Updates */}
                  <ScrollReveal3D delay={80} className="md:col-span-1 lg:col-span-1 lg:order-3">
                    <TiltBentoCard className="h-full">
                      <div style={{transform: 'translateZ(18px)'}}>
                        <span
                          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border"
                          style={{
                            backgroundColor: 'var(--accent-tint)',
                            borderColor: 'var(--accent-border)',
                            transform: 'translateZ(26px)',
                          }}
                        >
                          <RefreshCw
                            className="h-5 w-5"
                            style={{color: accentText}}
                            aria-hidden="true"
                          />
                        </span>
                        <h3
                          className="mt-5 text-lg font-semibold tracking-tight"
                          style={{color: 'var(--text-primary)'}}
                        >
                          Updater &amp; Silent Library Refresh
                        </h3>
                        <p
                          className="mt-2.5 text-[15px] leading-relaxed"
                          style={{color: 'var(--text-secondary)'}}
                        >
                          In-app updater checks GitHub Releases with automatic ABI matching (plus
                          optional Obtainium), alongside silent hourly background library updates.
                        </p>
                      </div>
                      <a
                        href="/changelogs"
                        onClick={(e) => {
                          e.preventDefault();
                          navigate('/changelogs');
                        }}
                        className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium transition-opacity hover:opacity-80"
                        style={{color: accentText, transform: 'translateZ(12px)'}}
                      >
                        <span>View live changelogs</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </TiltBentoCard>
                  </ScrollReveal3D>

                  {/* 6. Extension Hubs & Protobuf V2 */}
                  <ScrollReveal3D delay={180} className="md:col-span-2 lg:col-span-1 lg:order-6">
                    <TiltBentoCard className="h-full">
                      <div style={{transform: 'translateZ(18px)'}}>
                        <span
                          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border"
                          style={{
                            backgroundColor: 'var(--accent-tint)',
                            borderColor: 'var(--accent-border)',
                            transform: 'translateZ(26px)',
                          }}
                        >
                          <Puzzle
                            className="h-5 w-5"
                            style={{color: accentText}}
                            aria-hidden="true"
                          />
                        </span>
                        <h3
                          className="mt-5 text-lg font-semibold tracking-tight"
                          style={{color: 'var(--text-primary)'}}
                        >
                          Extension Hubs &amp; Protobuf V2
                        </h3>
                        <p
                          className="mt-2.5 text-[15px] leading-relaxed"
                          style={{color: 'var(--text-secondary)'}}
                        >
                          Unified Anime &amp; Manga hubs supporting{' '}
                          <code className="font-mono text-xs">repo.json</code>,{' '}
                          <code className="font-mono text-xs">index.min.json</code>, and direct
                          Protobuf Index V2 (<code className="font-mono text-xs">index.pb</code> /{' '}
                          <code className="font-mono text-xs">index.pb.gz</code>) Manga repos. Zero
                          pre-installed sources.
                        </p>
                      </div>
                      <a
                        href="/guides/extension-hubs"
                        onClick={(e) => {
                          e.preventDefault();
                          navigate('/guides/extension-hubs');
                        }}
                        className="mt-7 inline-flex items-center gap-1 border-t pt-4 text-xs font-medium transition-opacity hover:opacity-80"
                        style={{
                          borderColor: 'var(--hairline)',
                          color: accentText,
                          transform: 'translateZ(10px)',
                        }}
                      >
                        <span>Extension Hubs guide</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </TiltBentoCard>
                  </ScrollReveal3D>
                </div>
              </section>

              {/* Interactive 3D Coverflow Screenshots Showcase */}
              <CoverflowShowcase accent={accent} surface={surface} />

              {/* Live Global 3D Lighting Appearance Preview (Dark & Light Parity) */}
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
                      backgroundColor: 'rgba(var(--card-rgb), 0.86)',
                      borderColor: 'var(--accent-border)',
                      boxShadow:
                        surface.mode === 'dark'
                          ? `0 24px 68px -28px rgba(0,0,0,0.88), 0 0 48px -24px rgba(${accent.rgb}, 0.24)`
                          : `0 20px 52px -28px rgba(24,22,18,0.16)`,
                    }}
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -left-20 -bottom-24 h-64 w-64 rounded-full blur-3xl transition-colors duration-500"
                      style={{
                        background: `radial-gradient(circle, rgba(${accent.rgb}, ${
                          surface.mode === 'dark' ? 0.22 : 0.14
                        }), transparent 70%)`,
                      }}
                    />
                    <div className="relative max-w-xl">
                      <p className="text-xs font-medium tabular-nums" style={{color: accentText}}>
                        {release.version} · Open-source beta
                      </p>
                      <h2
                        className="mt-2 text-2xl font-semibold tracking-tight text-balance"
                        style={{color: 'var(--text-primary)'}}
                      >
                        Try Yakusoku on Android today.
                      </h2>
                      <p
                        className="mt-1.5 text-sm leading-relaxed"
                        style={{color: 'var(--text-secondary)'}}
                      >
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
                        href="/guides/getting-started"
                        onClick={(e) => {
                          e.preventDefault();
                          navigate('/guides/getting-started');
                        }}
                        className="inline-flex min-h-[46px] items-center gap-1.5 whitespace-nowrap rounded-full border px-5 text-sm font-medium transition-colors"
                        style={{
                          backgroundColor: 'rgba(var(--bg-rgb), 0.78)',
                          borderColor: 'var(--hairline)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        <span>Setup guides</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </ScrollReveal3D>
              </section>
            </div>
          )}
        </main>

        <Footer onNavigate={navigate} />
      </div>
    </div>
  );
}
