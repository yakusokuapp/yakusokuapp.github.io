import {useEffect, useState} from 'react';
import {ArrowUpRight, Download} from 'lucide-react';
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

  const heroApkSize =
    release.apkSize ?? (release.version === 'v0.1.0-beta.3' ? '63.3 MB' : null);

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
      `rgba(${accent.rgb}, ${surface.mode === 'dark' ? 0.12 : 0.09})`,
    );
    root.style.setProperty(
      '--accent-border',
      `rgba(${accent.rgb}, ${surface.mode === 'dark' ? 0.34 : 0.4})`,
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
      className="relative min-h-screen w-full overflow-x-clip transition-colors duration-200"
      style={{backgroundColor: 'var(--bg)', color: 'var(--text-primary)'}}
    >
      <AmbientDepthCanvas accent={accent} surface={surface} />

      <div className="relative z-10 flex min-h-screen w-full flex-col overflow-x-clip">
        <Navbar downloadUrl={release.downloadUrl} route={route} onNavigate={navigate} />

        <main className="flex-1">
          {route.name === 'guides' && <GuidesPage slug={route.slug} onNavigate={navigate} />}

          {route.name === 'changelogs' && <ChangelogsPage />}

          {route.name === 'home' && (
            <div>
              {/* Centered Monumental Hero + Wide 3D Phone Stage */}
              <section className="relative overflow-x-clip px-5 pb-16 pt-28 sm:px-6 sm:pb-20 sm:pt-32 lg:pb-24 lg:pt-36">
                <div className="mx-auto flex max-w-5xl flex-col items-center text-center">
                  <h1
                    className="max-w-4xl text-[clamp(2.75rem,6.2vw,5.25rem)] font-bold leading-[0.98] tracking-[-0.035em] text-balance"
                    style={{color: 'var(--text-primary)'}}
                  >
                    Anime and manga, unified and local-first.
                  </h1>

                  <p
                    className="mt-6 max-w-xl text-[clamp(1rem,1.4vw,1.125rem)] leading-[1.6]"
                    style={{color: 'var(--text-secondary)'}}
                  >
                    Stream anime and read manga with on-device YTIE recommendations, encrypted
                    local profiles, and zero cloud accounts.
                  </p>

                  <div className="mt-8 flex flex-col items-center">
                    <a
                      href={release.downloadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-accent inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full px-7 text-[length:var(--text-body)] font-semibold"
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      <span>Download Beta APK</span>
                    </a>

                    <p
                      className="mt-4 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[length:var(--text-sm)]"
                      style={{color: 'var(--text-muted)'}}
                    >
                      <span className="tabular-nums font-medium" style={{color: 'var(--text-secondary)'}}>
                        {release.version}
                      </span>
                      {heroApkSize && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{heroApkSize}</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span>Android 8.0+</span>
                      <span aria-hidden="true">·</span>
                      <a
                        href="/guides/getting-started"
                        onClick={(e) => {
                          e.preventDefault();
                          navigate('/guides/getting-started');
                        }}
                        className="font-medium underline decoration-current/30 underline-offset-4 transition-opacity duration-150 hover:opacity-80"
                        style={{color: accentText}}
                      >
                        Read setup guides
                      </a>
                    </p>
                  </div>
                </div>

                {/* Centered Interactive 3D Phone Stage */}
                <div className="mx-auto mt-10 max-w-5xl sm:mt-12">
                  <HeroStage3D
                    heroMode={heroMode}
                    onModeChange={setHeroMode}
                    accent={accent}
                    surface={surface}
                  />
                </div>
              </section>

              {/* Interactive Screenshots Showcase */}
              <CoverflowShowcase accent={accent} surface={surface} />

              {/* Editorial Asymmetric Features Grid */}
              <section
                id="features"
                aria-labelledby="features-heading"
                className="mx-auto max-w-6xl border-t px-5 py-20 sm:px-6 lg:py-24"
                style={{borderColor: 'var(--hairline)'}}
              >
                <ScrollReveal3D>
                  <h2
                    id="features-heading"
                    className="mb-12 max-w-2xl font-semibold leading-[1.12] tracking-[-0.025em] text-balance"
                    style={{fontSize: 'var(--text-heading)', color: 'var(--text-primary)'}}
                  >
                    Built for people who prefer owning their library.
                  </h2>
                </ScrollReveal3D>

                <ScrollReveal3D delay={60}>
                  {/* Top asymmetric band: YTIE lead + Local encrypted profiles */}
                  <div
                    className="grid border-t lg:grid-cols-12"
                    style={{borderColor: 'var(--hairline)'}}
                  >
                    <article
                      className="flex flex-col justify-between border-b py-9 lg:col-span-7 lg:border-r lg:py-10 lg:pr-10"
                      style={{
                        borderColor: 'var(--hairline)',
                        background: `linear-gradient(180deg, rgba(${accent.rgb}, ${
                          surface.mode === 'dark' ? 0.045 : 0.035
                        }) 0%, transparent 100%)`,
                      }}
                    >
                      <div className="max-w-[60ch]">
                        <h3
                          className="text-xl font-semibold tracking-[-0.02em] sm:text-2xl"
                          style={{color: 'var(--text-primary)'}}
                        >
                          YTIE on-device taste engine
                        </h3>
                        <p
                          className="mt-3 text-[length:var(--text-body)] leading-relaxed"
                          style={{color: 'var(--text-secondary)'}}
                        >
                          A Kotlin-authoritative recommendation engine running locally across both
                          anime and manga, pairing cross-media TasteFusion transfer with an upgraded
                          on-device Deep Residual MLP Ranker. Connected Tracker Taste Sync reads
                          AniList, MyAnimeList, and local Kitsu, Shikimori, Bangumi, Simkl, and
                          MangaUpdates tracks into a local-only snapshot that auto-refreshes when
                          stale and purges immediately on logout or reset. Search-query text stays
                          disabled by default.
                        </p>
                      </div>

                      <div
                        className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t pt-5 text-[length:var(--text-sm)]"
                        style={{borderColor: 'var(--hairline)'}}
                      >
                        <span style={{color: 'var(--text-muted)'}}>
                          Cross-media transfer · Deep Residual MLP · Local snapshot
                        </span>
                        <a
                          href="/guides/ytie-recommendations"
                          onClick={(e) => {
                            e.preventDefault();
                            navigate('/guides/ytie-recommendations');
                          }}
                          className="inline-flex min-h-[44px] items-center gap-1 font-semibold transition-opacity duration-150 hover:opacity-80 md:min-h-0"
                          style={{color: accentText}}
                        >
                          <span>YTIE guide</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    </article>

                    <article
                      id="privacy"
                      className="flex flex-col justify-between border-b py-9 lg:col-span-5 lg:py-10 lg:pl-10"
                      style={{borderColor: 'var(--hairline)'}}
                    >
                      <div>
                        <h3
                          className="text-xl font-semibold tracking-[-0.02em]"
                          style={{color: 'var(--text-primary)'}}
                        >
                          Local encrypted profiles
                        </h3>
                        <p
                          className="mt-3 text-[length:var(--text-body)] leading-relaxed"
                          style={{color: 'var(--text-secondary)'}}
                        >
                          Zero cloud accounts, zero servers, and zero telemetry. Export and import
                          your library, settings, and taste profile as a password-protected
                          AES-256-GCM encrypted <code className="font-mono text-[length:var(--text-sm)]">.txt</code> file
                          with full <code className="font-mono text-[length:var(--text-sm)]">.tachibk</code> backup
                          compatibility.
                        </p>
                      </div>

                      <dl
                        className="mt-7 grid grid-cols-2 gap-x-6 gap-y-4 border-t pt-5 text-[length:var(--text-sm)]"
                        style={{borderColor: 'var(--hairline)'}}
                      >
                        <div>
                          <dt style={{color: 'var(--text-muted)'}}>Cipher</dt>
                          <dd className="mt-0.5 font-medium" style={{color: 'var(--text-primary)'}}>
                            AES-256-GCM
                          </dd>
                        </div>
                        <div>
                          <dt style={{color: 'var(--text-muted)'}}>Key derivation</dt>
                          <dd className="mt-0.5 font-medium" style={{color: 'var(--text-primary)'}}>
                            PBKDF2-SHA256
                          </dd>
                        </div>
                        <div className="col-span-2">
                          <dt style={{color: 'var(--text-muted)'}}>Work factor</dt>
                          <dd
                            className="mt-0.5 font-medium tabular-nums"
                            style={{color: 'var(--text-primary)'}}
                          >
                            310,000 iterations
                          </dd>
                        </div>
                      </dl>
                    </article>
                  </div>

                  {/* Lower 3-column hairline-divided row */}
                  <div
                    className="grid border-b md:grid-cols-3"
                    style={{borderColor: 'var(--hairline)'}}
                  >
                    <article
                      className="flex flex-col justify-between border-b py-8 md:border-b-0 md:border-r md:py-9 md:pr-8"
                      style={{borderColor: 'var(--hairline)'}}
                    >
                      <div>
                        <h3
                          className="text-lg font-semibold tracking-[-0.015em]"
                          style={{color: 'var(--text-primary)'}}
                        >
                          Silent hourly library updates
                        </h3>
                        <p
                          className="mt-2.5 text-[length:var(--text-body)] leading-relaxed"
                          style={{color: 'var(--text-secondary)'}}
                        >
                          Keep anime and manga series fresh with quiet hourly background updates,
                          unified Home, Explore, Library, Updates, and History screens, and no
                          noisy foreground alerts.
                        </p>
                      </div>
                      <p
                        className="mt-6 text-[length:var(--text-sm)]"
                        style={{color: 'var(--text-muted)'}}
                      >
                        Side-by-side install via <code className="font-mono">app.yakusoku</code>
                      </p>
                    </article>

                    <article
                      className="flex flex-col justify-between border-b py-8 md:border-b-0 md:border-r md:px-8 md:py-9"
                      style={{borderColor: 'var(--hairline)'}}
                    >
                      <div>
                        <h3
                          className="text-lg font-semibold tracking-[-0.015em]"
                          style={{color: 'var(--text-primary)'}}
                        >
                          Unified Anime and Manga Extension Hubs
                        </h3>
                        <p
                          className="mt-2.5 text-[length:var(--text-body)] leading-relaxed"
                          style={{color: 'var(--text-secondary)'}}
                        >
                          Supports standard <code className="font-mono text-[length:var(--text-sm)]">repo.json</code>,{' '}
                          <code className="font-mono text-[length:var(--text-sm)]">index.min.json</code>, and direct
                          Protobuf Index V2 (<code className="font-mono text-[length:var(--text-sm)]">index.pb</code> /{' '}
                          <code className="font-mono text-[length:var(--text-sm)]">index.pb.gz</code>) Manga repos.
                          Zero bundled media or extensions.
                        </p>
                      </div>
                      <a
                        href="/guides/extension-hubs"
                        onClick={(e) => {
                          e.preventDefault();
                          navigate('/guides/extension-hubs');
                        }}
                        className="mt-6 inline-flex min-h-[44px] items-center gap-1 text-[length:var(--text-sm)] font-semibold transition-opacity duration-150 hover:opacity-80 md:min-h-0"
                        style={{color: accentText}}
                      >
                        <span>Extension Hubs guide</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </article>

                    <article
                      className="flex flex-col justify-between py-8 md:py-9 md:pl-8"
                    >
                      <div>
                        <h3
                          className="text-lg font-semibold tracking-[-0.015em]"
                          style={{color: 'var(--text-primary)'}}
                        >
                          Built-in GitHub Releases updater
                        </h3>
                        <p
                          className="mt-2.5 text-[length:var(--text-body)] leading-relaxed"
                          style={{color: 'var(--text-secondary)'}}
                        >
                          Checks GitHub Releases directly inside the app with automatic ABI matching
                          for your device, plus optional Obtainium tracking if you manage sideloaded
                          apps externally.
                        </p>
                      </div>
                      <a
                        href="/changelogs"
                        onClick={(e) => {
                          e.preventDefault();
                          navigate('/changelogs');
                        }}
                        className="mt-6 inline-flex min-h-[44px] items-center gap-1 text-[length:var(--text-sm)] font-semibold transition-opacity duration-150 hover:opacity-80 md:min-h-0"
                        style={{color: accentText}}
                      >
                        <span>View live changelogs</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </article>
                  </div>
                </ScrollReveal3D>
              </section>

              {/* Live Global Appearance Preview (Dark & Light Parity) */}
              <AppearancePreview
                accent={accent}
                surface={surface}
                onSelectAccent={setAccent}
                onSelectSurface={setSurface}
              />

              {/* Built on Aniyomi comparison */}
              <AniyomiComparison />

              {/* FAQ Accordion */}
              <FaqAccordion />

              {/* Quiet Closing CTA Band */}
              <section
                className="mx-auto max-w-6xl border-t px-5 py-20 sm:px-6 lg:py-24"
                style={{borderColor: 'var(--hairline)'}}
              >
                <ScrollReveal3D>
                  <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
                    <div className="max-w-xl">
                      <h2
                        className="font-semibold leading-[1.12] tracking-[-0.025em] text-balance"
                        style={{fontSize: 'var(--text-heading)', color: 'var(--text-primary)'}}
                      >
                        Try Yakusoku on Android today.
                      </h2>
                      <p
                        className="mt-2.5 text-[length:var(--text-body)] leading-relaxed"
                        style={{color: 'var(--text-secondary)'}}
                      >
                        Free open-source beta under Apache License 2.0. Installs beside Aniyomi with{' '}
                        <span className="tabular-nums">{release.version}</span>.
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-5">
                      <a
                        href={release.downloadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-accent inline-flex min-h-[48px] items-center gap-2 whitespace-nowrap rounded-full px-7 text-[length:var(--text-body)] font-semibold"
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
                        className="inline-flex min-h-[44px] items-center gap-1 whitespace-nowrap text-[length:var(--text-sm)] font-semibold underline decoration-current/30 underline-offset-4 transition-opacity duration-150 hover:opacity-80"
                        style={{color: 'var(--text-primary)'}}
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
