import {useState, type ReactNode} from 'react';
import {Smartphone} from 'lucide-react';
import {ACCENT_THEMES, SURFACE_THEMES, type AccentTheme, type SurfaceTheme} from '../lib/themes';

interface PhoneFrameProps {
  children: ReactNode;
  surface?: SurfaceTheme;
  accent?: AccentTheme;
  className?: string;
}

const DEFAULT_ACCENT = ACCENT_THEMES[0];
const DEFAULT_SURFACE = SURFACE_THEMES[0];

/**
 * Flat architectural phone frame with clean border and measured shadow.
 * Zero glare overlays, zero wireframe lines crossing content, zero ambient halos.
 */
export function PhoneFrame({
  children,
  surface = DEFAULT_SURFACE,
  accent = DEFAULT_ACCENT,
  className = '',
}: PhoneFrameProps) {
  return (
    <div
      className={`device-stage-card relative mx-auto w-full max-w-[292px] select-none sm:max-w-[304px] ${className}`}
    >
      <div
        className="relative rounded-[36px] border-2 bg-[#14171D] p-[8px] transition-colors duration-200"
        style={{
          borderColor: surface.mode === 'light' ? 'rgba(17, 19, 24, 0.22)' : 'rgba(17, 19, 24, 0.85)',
          boxShadow: '0 24px 48px -20px rgba(17, 19, 24, 0.34)',
        }}
      >
        <div
          className="relative flex aspect-[810/1600] w-full flex-col overflow-hidden rounded-[28px] border transition-colors duration-200"
          style={{
            backgroundColor: surface.bg,
            borderColor: 'rgba(255, 255, 255, 0.08)',
            color: surface.textPrimary,
          }}
        >
          {/* Minimal camera punch-hole */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-2.5 z-20 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-[#0A0C10]"
          />
          {children}
        </div>
        {/* Subtle bottom accent indicator bar outside screen text */}
        <span
          aria-hidden="true"
          className="mx-auto mt-1.5 block h-[3px] w-14 rounded-full transition-colors duration-200"
          style={{backgroundColor: accent.hex}}
        />
      </div>
    </div>
  );
}

interface ScreenshotImageProps {
  src: string;
  alt: string;
  label: string;
  eager?: boolean;
  priority?: boolean;
}

export function ScreenshotImage({
  src,
  alt,
  label,
  eager = false,
  priority = false,
}: ScreenshotImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[#14171D] px-6 text-center text-[#FAF9F5]">
        <Smartphone className="h-8 w-8 opacity-75" aria-hidden="true" />
        <p className="text-[length:var(--text-sm)] font-semibold">{label}</p>
        <p className="text-[length:var(--text-sm)] text-[#A6AEBC]">Screenshot unavailable</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={810}
      height={1600}
      loading={eager ? 'eager' : 'lazy'}
      decoding={eager ? 'sync' : 'async'}
      fetchPriority={priority ? 'high' : undefined}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      draggable={false}
      className="relative z-10 h-full w-full select-none object-cover object-top"
    />
  );
}
