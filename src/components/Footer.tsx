import {
  ANIYOMI_URL,
  APP_ICON_SRC,
  ISSUES_URL,
  LICENSE_URL,
  MIHON_URL,
  RELEASES_LIST_URL,
  REPO_URL,
  SECURITY_URL,
} from '../data/assets';

interface FooterProps {
  onNavigate: (to: string) => void;
}

export function Footer({onNavigate}: FooterProps) {
  const handleInternalLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    onNavigate(href);
  };

  return (
    <footer
      className="border-t transition-colors duration-200"
      style={{
        backgroundColor: 'rgba(var(--bg-rgb), 0.92)',
        borderColor: 'var(--hairline)',
      }}
    >
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-6 sm:py-14">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-lg">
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
                className="h-[26px] w-[26px] rounded-[7px] object-cover"
              />
              <span
                className="text-[17px] font-bold tracking-[-0.025em]"
                style={{color: 'var(--text-primary)'}}
              >
                Yakusoku
              </span>
            </a>

            <p
              className="mt-4 text-[length:var(--text-sm)] leading-relaxed"
              style={{color: 'var(--text-secondary)'}}
            >
              Disclaimer: Yakusoku is a free, open-source beta hobby project. It does not host,
              bundle, distribute, or provide any anime, manga, or media content. Users are
              responsible for any extensions or repositories they choose to add.
            </p>

            <p
              className="mt-3 text-[length:var(--text-sm)] leading-relaxed"
              style={{color: 'var(--text-secondary)'}}
            >
              Built with gratitude on{' '}
              <a
                href={ANIYOMI_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-current/30 underline-offset-4 transition-opacity duration-150 hover:opacity-80"
                style={{color: 'var(--text-primary)'}}
              >
                Aniyomi
              </a>
              ,{' '}
              <a
                href={MIHON_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-current/30 underline-offset-4 transition-opacity duration-150 hover:opacity-80"
                style={{color: 'var(--text-primary)'}}
              >
                Mihon
              </a>
              , and the legacy of Tachiyomi under Apache License 2.0.
            </p>
          </div>

          <nav
            aria-label="Footer links"
            className="grid grid-cols-2 gap-x-10 gap-y-1 text-[length:var(--text-sm)] sm:gap-x-12"
          >
            <a
              href="/guides/getting-started"
              onClick={(e) => handleInternalLink(e, '/guides/getting-started')}
              className="flex min-h-[44px] items-center transition-opacity duration-150 hover:opacity-75 md:min-h-[34px]"
              style={{color: 'var(--text-secondary)'}}
            >
              Guides
            </a>
            <a
              href="/changelogs"
              onClick={(e) => handleInternalLink(e, '/changelogs')}
              className="flex min-h-[44px] items-center transition-opacity duration-150 hover:opacity-75 md:min-h-[34px]"
              style={{color: 'var(--text-secondary)'}}
            >
              Changelogs
            </a>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[44px] items-center transition-opacity duration-150 hover:opacity-75 md:min-h-[34px]"
              style={{color: 'var(--text-secondary)'}}
            >
              GitHub
            </a>
            <a
              href={RELEASES_LIST_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[44px] items-center transition-opacity duration-150 hover:opacity-75 md:min-h-[34px]"
              style={{color: 'var(--text-secondary)'}}
            >
              Releases
            </a>
            <a
              href={ISSUES_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[44px] items-center transition-opacity duration-150 hover:opacity-75 md:min-h-[34px]"
              style={{color: 'var(--text-secondary)'}}
            >
              Issues
            </a>
            <a
              href={SECURITY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[44px] items-center transition-opacity duration-150 hover:opacity-75 md:min-h-[34px]"
              style={{color: 'var(--text-secondary)'}}
            >
              Security policy
            </a>
            <a
              href={LICENSE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="col-span-2 flex min-h-[44px] items-center transition-opacity duration-150 hover:opacity-75 md:min-h-[34px]"
              style={{color: 'var(--text-secondary)'}}
            >
              Apache License 2.0
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
