import {useEffect, useState} from 'react';
import {Download} from 'lucide-react';
import {getGuideBySlug} from './data/guides';
import {useLatestRelease} from './lib/githubRelease';
import {useRouter} from './lib/router';
import {
  ACCENT_THEMES,
  SURFACE_THEMES,
  type AccentTheme,
  type SurfaceTheme,
} from './lib/themes';
import {Navbar} from './components/Navbar';
import {InteractiveStage} from './components/InteractiveStage';
import {CapabilitiesSpread} from './components/CapabilitiesSpread';
import {AniyomiComparison} from './components/AniyomiComparison';
import {FaqAccordion} from './components/FaqAccordion';
import {Footer} from './components/Footer';
import {GuidesPage} from './components/GuidesPage';
import {ChangelogsPage} from './components/ChangelogsPage';

const HOME_TITLE = 'Yakusoku | Local-First Android Anime and Manga App';

export default function App() {
  const {route, navigate} = useRouter();
  const release = useLatestRelease();
  const [accent, setAccent] = useState<AccentTheme>(ACCENT_THEMES[0]);
  const [surface, setSurface] = useState<SurfaceTheme>(SURFACE_THEMES[0]);

  const heroApkSize =
    release.apkSize ?? (release.version === 'v0.1.0-beta.3' ? '63.3 MB' : null);

  useEffect(() => {
    if (route.name === 'home') {
      document.title = HOME_TITLE;
    } else if (route.name === 'changelogs') {
      document.title = 'Changelogs | Yakusoku';
    } else {
      const activeGuide = getGuideBySlug(route.slug);
      document.title = `${activeGuide.title} | Yakusoku Guides`;
    }
  }, [route]);

  useEffect(() => {
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', route.name === 'home' ? '#0B0D12' : '#F5F3EE');
    }
  }, [route.name]);

  return (
    <div id="top" className="flex min-h-screen w-full flex-col overflow-x-clip">
      <Navbar downloadUrl={release.downloadUrl} route={route} onNavigate={navigate} />

      <main className="flex-1">
        {route.name === 'guides' && <GuidesPage slug={route.slug} onNavigate={navigate} />}

        {route.name === 'changelogs' && <ChangelogsPage />}

        {route.name === 'home' && (
          <>
            {/* Band 1: Monumental Yakusoku Obsidian Poster Hero bleeding to y = 0 */}
            <section className="band-obsidian w-full pb-12 pt-24 sm:pb-16 sm:pt-28 lg:pb-20 lg:pt-32">
              <div className="mx-auto max-w-6xl px-5 sm:px-6">
                <h1
                  className="font-display max-w-[16ch] text-[clamp(3.25rem,8.5vw,7.5rem)] font-extrabold leading-[0.92] tracking-[-0.05em] text-balance"
                  style={{color: 'var(--text-primary)'}}
                >
                  Anime and manga, local-first
                  <span style={{color: 'var(--gold)'}}>.</span>
                </h1>

                <div
                  aria-hidden="true"
                  className="mt-7 h-[1px] w-16"
                  style={{backgroundColor: 'var(--gold)'}}
                />

                <p
                  className="mt-5 max-w-[46ch] text-[length:var(--text-body)] leading-relaxed"
                  style={{color: 'var(--text-muted)'}}
                >
                  Open-source Android app built on Aniyomi with on-device taste recommendations,
                  encrypted local profiles, and zero cloud accounts.
                </p>

                <div
                  className="mt-8 flex flex-col items-start gap-4 border-t pt-6 sm:flex-row sm:items-center sm:gap-6"
                  style={{borderTopColor: 'var(--hairline)'}}
                >
                  <a
                    href={release.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="poster-btn inline-flex min-h-[50px] shrink-0 items-center justify-center gap-2.5 whitespace-nowrap px-7 text-[length:var(--text-body)] font-semibold"
                  >
                    <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Download Beta APK</span>
                  </a>

                  <p
                    className="text-[length:var(--text-sm)] tabular-nums"
                    style={{color: 'var(--text-muted)'}}
                  >
                    <span className="font-semibold" style={{color: 'var(--text-primary)'}}>
                      {release.version}
                    </span>
                    {heroApkSize && <> · {heroApkSize}</>} · Android 8.0+
                  </p>
                </div>
              </div>
            </section>

            {/* Band 2: Unified Interactive App Screens & Theme Studio (Warm Alabaster) */}
            <InteractiveStage
              accent={accent}
              surface={surface}
              onSelectAccent={setAccent}
              onSelectSurface={setSurface}
            />

            {/* Band 3: Capabilities Editorial Spread (Yakusoku Slate) */}
            <CapabilitiesSpread onNavigate={navigate} />

            {/* Band 4: Built on Aniyomi Comparison & Quick FAQ (Pure Paper) */}
            <section className="band-pure-paper w-full">
              <div className="mx-auto max-w-6xl px-5 py-12 sm:px-6 lg:py-16">
                <AniyomiComparison />
                <FaqAccordion />
              </div>
            </section>
          </>
        )}
      </main>

      {/* Band 5: Closing Download Strip & Balanced Footer (AMOLED / Obsidian) */}
      <Footer
        downloadUrl={release.downloadUrl}
        version={release.version}
        showClosingCta={route.name === 'home'}
        onNavigate={navigate}
      />
    </div>
  );
}
