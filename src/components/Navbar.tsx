import {useEffect, useState, type MouseEvent} from 'react';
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
      setScrolled(window.scrollY > 24);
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

  const handleNavClick = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMenuOpen(false);
    onNavigate(href);
  };

  const isHome = route.name === 'home';
  const showHairline = !isHome || scrolled || menuOpen;
  const bandClass = isHome ? 'band-obsidian' : 'band-alabaster';

  return (
    <header
      className={`${bandClass} fixed inset-x-0 top-0 z-50 border-b transition-[background-color,color,border-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]`}
      style={{
        borderBottomColor: showHairline ? 'var(--hairline)' : 'transparent',
      }}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-5 sm:px-6 lg:gap-8">
        {/* Zone 1: Hosted app icon + bold Bricolage Grotesque wordmark */}
        <a
          href="/"
          onClick={(e) => handleNavClick(e, '/')}
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap transition-opacity duration-150 hover:opacity-85"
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
            className="h-7 w-7 shrink-0 rounded-[6px] object-cover"
          />
          <span className="font-display text-[21px] font-extrabold leading-none tracking-[-0.04em]">
            Yakusoku
          </span>
        </a>

        {/* Zone 2: Single-line navigation links */}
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
                className="relative shrink-0 whitespace-nowrap py-1 text-[length:var(--text-sm)] font-semibold transition-opacity duration-150 hover:opacity-100"
                style={{
                  color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                }}
              >
                {link.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[2px] h-[2px]"
                    style={{backgroundColor: 'var(--accent-mark)'}}
                  />
                )}
              </a>
            );
          })}
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap py-1 text-[length:var(--text-sm)] font-semibold transition-colors duration-150 hover:opacity-80"
            style={{color: 'var(--text-muted)'}}
          >
            <Github className="h-4 w-4" aria-hidden="true" />
            <span>GitHub</span>
          </a>
        </nav>

        {/* Zone 3: Single solid high-contrast Download CTA + mobile drawer toggle */}
        <div className="flex shrink-0 items-center gap-2">
          <a
            href={downloadUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="poster-btn inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap px-4 text-[length:var(--text-sm)] font-semibold md:min-h-[38px] md:px-4"
          >
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Download</span>
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center transition-opacity duration-150 hover:opacity-75 md:hidden"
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

      {/* Mobile menu drawer */}
      {menuOpen && (
        <div
          id="mobile-menu"
          className={`${bandClass} border-t px-5 py-2 md:hidden`}
          style={{borderTopColor: 'var(--hairline)'}}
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
                  className="flex min-h-[48px] items-center justify-between border-b text-[length:var(--text-body)] font-semibold transition-colors duration-150"
                  style={{
                    borderBottomColor: 'var(--hairline)',
                    color: active ? 'var(--accent-text)' : 'var(--text-primary)',
                  }}
                >
                  <span>{link.label}</span>
                </a>
              );
            })}
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
              className="flex min-h-[48px] items-center gap-2.5 text-[length:var(--text-body)] font-semibold transition-colors duration-150"
              style={{color: 'var(--text-primary)'}}
            >
              <Github className="h-4 w-4" aria-hidden="true" />
              <span>GitHub</span>
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
