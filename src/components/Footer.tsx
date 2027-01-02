import type {MouseEvent} from 'react';
import {Download} from 'lucide-react';
import {
  ANIYOMI_URL,
  APP_ICON_SRC,
  DEVLOG_URL,
  ISSUES_URL,
  LICENSE_URL,
  MIHON_URL,
  RELEASES_LATEST_URL,
  REPO_URL,
} from '../data/assets';

interface FooterProps {
  downloadUrl: string;
  version: string;
  showClosingCta?: boolean;
  onNavigate: (to: string) => void;
}

export function Footer({downloadUrl, version, showClosingCta = true, onNavigate}: FooterProps) {
  const handleInternalLink = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    onNavigate(href);
  };

  return (
    <footer className="band-amoled w-full">
      {showClosingCta && (
        <div className="mx-auto max-w-6xl px-5 py-12 sm:px-6 lg:py-14">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-xl">
              <h2 className="poster-heading">Ready for local-first anime and manga?</h2>
              <p
                className="mt-2.5 max-w-[60ch] text-[length:var(--text-body)]"
                style={{color: 'var(--text-muted)'}}
              >
                Free open-source Android beta under Apache License 2.0. Installs beside Aniyomi on{' '}
                <span className="tabular-nums font-medium" style={{color: 'var(--text-primary)'}}>
                  {version}
                </span>
                .
              </p>
            </div>

            <a
              href={downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="poster-btn inline-flex min-h-[48px] shrink-0 items-center gap-2 whitespace-nowrap px-7 text-[length:var(--text-body)] font-semibold"
            >
              <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Download Beta APK</span>
            </a>
          </div>
        </div>
      )}

      <div className="border-t" style={{borderTopColor: 'var(--hairline)'}}>
        <div className="mx-auto max-w-6xl px-5 py-10 sm:px-6 sm:py-11">
          <div className="grid gap-10 md:grid-cols-12 md:gap-8">
            <div className="md:col-span-7">
              <a
                href="/"
                onClick={(e) => handleInternalLink(e, '/')}
                className="inline-flex items-center gap-2.5 transition-opacity duration-150 hover:opacity-85"
              >
                <img
                  src={APP_ICON_SRC}
                  alt="Yakusoku icon"
                  width={26}
                  height={26}
                  referrerPolicy="no-referrer"
                  className="h-[26px] w-[26px] rounded-[6px] object-cover"
                />
                <span
                  className="font-display text-[20px] font-extrabold leading-none tracking-[-0.04em]"
                  style={{color: 'var(--text-primary)'}}
                >
                  Yakusoku
                </span>
              </a>

              <p
                className="mt-4 max-w-[60ch] text-[length:var(--text-sm)] leading-relaxed"
                style={{color: 'var(--text-muted)'}}
              >
                Disclaimer: Yakusoku is a free, open-source beta hobby project. It does not host,
                bundle, distribute, or provide any anime, manga, or media content. Users are
                responsible for any extensions or repositories they choose to add.
              </p>

              <p
                className="mt-3 max-w-[60ch] text-[length:var(--text-sm)] leading-relaxed"
                style={{color: 'var(--text-muted)'}}
              >
                Built with gratitude on{' '}
                <a
                  href={ANIYOMI_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-current/35 underline-offset-4 transition-opacity duration-150 hover:opacity-80"
                  style={{color: 'var(--text-primary)'}}
                >
                  Aniyomi
                </a>
                ,{' '}
                <a
                  href={MIHON_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-current/35 underline-offset-4 transition-opacity duration-150 hover:opacity-80"
                  style={{color: 'var(--text-primary)'}}
                >
                  Mihon
                </a>
                , and the legacy of Tachiyomi under Apache License 2.0.
              </p>
            </div>

            {/* Balanced 2-column footer grid: 4 links per column, zero orphans */}
            <nav
              aria-label="Footer links"
              className="grid grid-cols-2 gap-x-8 text-[length:var(--text-sm)] md:col-span-5 md:justify-self-end md:gap-x-12"
            >
              <div className="flex flex-col">
                <a
                  href="/"
                  onClick={(e) => handleInternalLink(e, '/')}
                  className="flex min-h-[44px] items-center whitespace-nowrap transition-opacity duration-150 hover:opacity-75 md:min-h-[36px]"
                  style={{color: 'var(--text-primary)'}}
                >
                  Home
                </a>
                <a
                  href="/guides/getting-started"
                  onClick={(e) => handleInternalLink(e, '/guides/getting-started')}
                  className="flex min-h-[44px] items-center whitespace-nowrap transition-opacity duration-150 hover:opacity-75 md:min-h-[36px]"
                  style={{color: 'var(--text-primary)'}}
                >
                  Guides
                </a>
                <a
                  href="/changelogs"
                  onClick={(e) => handleInternalLink(e, '/changelogs')}
                  className="flex min-h-[44px] items-center whitespace-nowrap transition-opacity duration-150 hover:opacity-75 md:min-h-[36px]"
                  style={{color: 'var(--text-primary)'}}
                >
                  Changelogs
                </a>
                <a
                  href={RELEASES_LATEST_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[44px] items-center whitespace-nowrap transition-opacity duration-150 hover:opacity-75 md:min-h-[36px]"
                  style={{color: 'var(--text-primary)'}}
                >
                  Latest Release
                </a>
              </div>

              <div className="flex flex-col">
                <a
                  href={REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[44px] items-center whitespace-nowrap transition-opacity duration-150 hover:opacity-75 md:min-h-[36px]"
                  style={{color: 'var(--text-primary)'}}
                >
                  GitHub
                </a>
                <a
                  href={ISSUES_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[44px] items-center whitespace-nowrap transition-opacity duration-150 hover:opacity-75 md:min-h-[36px]"
                  style={{color: 'var(--text-primary)'}}
                >
                  Report an Issue
                </a>
                <a
                  href={DEVLOG_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[44px] items-center whitespace-nowrap transition-opacity duration-150 hover:opacity-75 md:min-h-[36px]"
                  style={{color: 'var(--text-primary)'}}
                >
                  Devlog
                </a>
                <a
                  href={LICENSE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[44px] items-center whitespace-nowrap transition-opacity duration-150 hover:opacity-75 md:min-h-[36px]"
                  style={{color: 'var(--text-primary)'}}
                >
                  Apache License 2.0
                </a>
              </div>
            </nav>
          </div>
        </div>
      </div>
    </footer>
  );
}
