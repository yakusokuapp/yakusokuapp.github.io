import {useEffect, useState} from 'react';
import {Download, Github, Menu, X} from 'lucide-react';
import {APP_ICON_SRC, REPO_URL} from '../data/assets';

interface NavbarProps {
  downloadUrl: string;
}

const NAV_LINKS = [
  {label: 'Features', href: '#features'},
  {label: 'Screenshots', href: '#screenshots'},
  {label: 'Appearance', href: '#appearance'},
  {label: 'FAQ', href: '#faq'},
];

export function Navbar({downloadUrl}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <header
      className="fixed inset-x-0 top-0 z-50 border-b backdrop-blur-xl transition-colors duration-300"
      style={{
        backgroundColor: 'rgba(var(--bg-rgb), 0.84)',
        borderColor: 'var(--hairline)',
      }}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:gap-4 sm:px-6 lg:gap-8">
        {/* Zone 1: Brand icon + wordmark */}
        <a
          href="#top"
          className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg text-[#F5F4F0] transition-opacity hover:opacity-90 sm:gap-2.5"
        >
          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-[9px] border"
            style={{
              backgroundColor: 'var(--card)',
              borderColor: 'rgba(255, 255, 255, 0.14)',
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

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-5 md:flex lg:gap-7"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="shrink-0 whitespace-nowrap text-sm font-medium text-[#9CA3AF] transition-colors duration-150 hover:text-[#F5F4F0]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Primary action + compact mobile drawer toggle */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <a
            href={downloadUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-accent inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-xs font-semibold sm:h-9 sm:px-4"
          >
            <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="sm:hidden">Download</span>
            <span className="hidden sm:inline">Download Beta</span>
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border text-[#F5F4F0] transition-colors hover:bg-white/[0.06] md:hidden"
            style={{
              backgroundColor: 'var(--card)',
              borderColor: 'var(--hairline)',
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
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-xl px-3.5 text-sm font-medium text-[#F5F4F0] transition-colors hover:bg-white/[0.06]"
              >
                {link.label}
              </a>
            ))}
            <div className="my-1 border-t" style={{borderColor: 'var(--hairline)'}} />
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
              className="flex min-h-[44px] items-center gap-2.5 rounded-xl px-3.5 text-sm font-medium text-[#9CA3AF] transition-colors hover:bg-white/[0.06] hover:text-[#F5F4F0]"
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
