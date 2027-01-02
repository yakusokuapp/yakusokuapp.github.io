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
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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

  const showSurface = scrolled || menuOpen;

  return (
    <header
      className="fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
      style={{
        backgroundColor: showSurface ? 'rgba(var(--bg-rgb), 0.84)' : 'transparent',
        borderBottom: showSurface ? '1px solid var(--hairline)' : '1px solid transparent',
        backdropFilter: showSurface ? 'blur(14px)' : 'none',
        WebkitBackdropFilter: showSurface ? 'blur(14px)' : 'none',
      }}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-6 lg:gap-8">
        {/* Zone 1: Brand icon + bold wordmark */}
        <a
          href="/"
          onClick={(e) => handleNavClick(e, '/')}
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-lg transition-opacity duration-150 hover:opacity-85"
          style={{color: 'var(--text-primary)'}}
        >
          <img
            src={APP_ICON_SRC}
            alt="Yakusoku app icon"
            width={28}
            height={28}
            loading="eager"
            decoding="sync"
            fetchPriority="high"
            referrerPolicy="no-referrer"
            className="h-7 w-7 shrink-0 rounded-[8px] object-cover"
          />
          <span className="text-[18px] font-bold tracking-[-0.028em]">Yakusoku</span>
        </a>

        {/* Zone 2: Single-line primary route links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 md:flex lg:gap-8"
        >
          {NAV_LINKS.map((link) => {
            const active = route.name === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.href)}
                aria-current={active ? 'page' : undefined}
                className="relative shrink-0 whitespace-nowrap py-1 text-[length:var(--text-sm)] font-medium transition-colors duration-150"
                style={{
                  color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                }}
              >
                {link.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[2px] h-[1.5px]"
                    style={{backgroundColor: 'var(--accent)'}}
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: GitHub icon link + one live Download action + Mobile drawer toggle */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Yakusoku on GitHub"
            className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors duration-150 hover:bg-[color:var(--hover-bg)] md:inline-flex"
            style={{color: 'var(--text-secondary)'}}
          >
            <Github className="h-[18px] w-[18px]" aria-hidden="true" />
          </a>

          <a
            href={downloadUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-accent inline-flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-[length:var(--text-sm)] font-semibold md:h-9 md:px-4"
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
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors duration-150 hover:bg-[color:var(--hover-bg)] md:hidden"
            style={{color: 'var(--text-primary)'}}
          >
            {menuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile slide-down drawer */}
      {menuOpen && (
        <div
          id="mobile-menu"
          className="border-t px-5 py-3 md:hidden"
          style={{
            backgroundColor: 'rgba(var(--bg-rgb), 0.98)',
            borderColor: 'var(--hairline)',
          }}
        >
          <nav aria-label="Mobile navigation" className="flex flex-col">
            {NAV_LINKS.map((link) => {
              const active = route.name === link.id;
              return (
                <a
                  key={link.id}
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link.href)}
                  aria-current={active ? 'page' : undefined}
                  className="flex min-h-[46px] items-center border-b text-[length:var(--text-body)] font-medium transition-colors duration-150"
                  style={{
                    borderColor: 'var(--hairline)',
                    color: active ? 'var(--accent-text)' : 'var(--text-primary)',
                  }}
                >
                  {link.label}
                </a>
              );
            })}
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
              className="flex min-h-[46px] items-center gap-2.5 text-[length:var(--text-body)] font-medium transition-colors duration-150"
              style={{color: 'var(--text-secondary)'}}
            >
              <Github className="h-4 w-4" aria-hidden="true" />
              <span>GitHub repository</span>
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
