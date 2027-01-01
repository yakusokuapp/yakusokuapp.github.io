import {useEffect, useState} from 'react';
import {Download, Github, Menu, X} from 'lucide-react';
import {APP_ICON_SRC, REPO_URL} from '../data/assets';
import type {Route} from '../lib/router';

interface NavbarProps {
  downloadUrl: string;
  route: Route;
  onNavigate: (to: string) => void;
}

const NAV_LINKS: {id: Route['name']; label: string; href: string}[] = [
  {id: 'home', label: 'Home', href: '/'},
  {id: 'guides', label: 'Guides', href: '/guides/getting-started'},
  {id: 'changelogs', label: 'Changelogs', href: '/changelogs'},
];

export function Navbar({downloadUrl, route, onNavigate}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMenuOpen(false);
    onNavigate(href);
  };

  return (
    <header
      className="fixed inset-x-0 top-0 z-50 border-b backdrop-blur-xl transition-colors duration-300"
      style={{
        backgroundColor: 'rgba(var(--bg-rgb), 0.86)',
        borderColor: 'var(--hairline)',
      }}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:gap-8">
        {/* Zone 1: Brand icon + wordmark */}
        <a
          href="/"
          onClick={(e) => handleNavClick(e, '/')}
          className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg transition-opacity hover:opacity-90 sm:gap-2.5"
          style={{color: 'var(--text-primary)'}}
        >
          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-[9px] border"
            style={{
              backgroundColor: 'var(--card)',
              borderColor: 'var(--border-strong)',
            }}
          >
            <img
              src={APP_ICON_SRC}
              alt="Yakusoku app icon"
              width={32}
              height={32}
              loading="eager"
              decoding="sync"
              fetchPriority="high"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </span>
          <span className="text-[16px] font-semibold tracking-tight sm:text-[17px]">Yakusoku</span>
        </a>

        {/* Zone 2: Primary route navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-6 md:flex lg:gap-7"
        >
          {NAV_LINKS.map((link) => {
            const active = route.name === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.href)}
                aria-current={active ? 'page' : undefined}
                className="relative shrink-0 whitespace-nowrap py-1 text-sm font-medium transition-colors duration-150"
                style={{
                  color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                }}
              >
                {link.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[3px] h-[2px] rounded-full"
                    style={{backgroundColor: 'var(--accent)'}}
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: GitHub icon link + Download CTA + Mobile drawer toggle */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Yakusoku on GitHub"
            className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors md:inline-flex"
            style={{
              backgroundColor: 'var(--card)',
              borderColor: 'var(--hairline)',
              color: 'var(--text-secondary)',
            }}
          >
            <Github className="h-4 w-4" aria-hidden="true" />
          </a>

          <a
            href={downloadUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-accent inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-xs font-semibold sm:h-9 sm:px-4"
          >
            <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Download</span>
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-colors md:hidden"
            style={{
              backgroundColor: 'var(--card)',
              borderColor: 'var(--hairline)',
              color: 'var(--text-primary)',
            }}
          >
            {menuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile slide-down drawer */}
      {menuOpen && (
        <div
          id="mobile-menu"
          className="border-t px-4 py-3 shadow-2xl md:hidden"
          style={{
            backgroundColor: 'rgba(var(--bg-rgb), 0.98)',
            borderColor: 'var(--hairline)',
          }}
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const active = route.name === link.id;
              return (
                <a
                  key={link.id}
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link.href)}
                  aria-current={active ? 'page' : undefined}
                  className="flex min-h-[44px] items-center rounded-xl border px-3.5 text-sm font-medium transition-colors"
                  style={
                    active
                      ? {
                          backgroundColor: 'var(--accent-tint)',
                          borderColor: 'var(--accent-border)',
                          color: 'var(--accent-text)',
                        }
                      : {
                          backgroundColor: 'transparent',
                          borderColor: 'transparent',
                          color: 'var(--text-primary)',
                        }
                  }
                >
                  {link.label}
                </a>
              );
            })}
            <div className="my-1 border-t" style={{borderColor: 'var(--hairline)'}} />
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
              className="flex min-h-[44px] items-center gap-2.5 rounded-xl px-3.5 text-sm font-medium transition-colors"
              style={{color: 'var(--text-secondary)'}}
            >
              <Github className="h-4 w-4" aria-hidden="true" />
              <span>GitHub Repository</span>
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
