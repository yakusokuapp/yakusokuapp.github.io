import {useState, type ReactNode} from 'react';
import {Smartphone} from 'lucide-react';
import {ACCENT_THEMES, SURFACE_THEMES, type AccentTheme, type SurfaceTheme} from '../lib/themes';

export type ScreenKind = 'anime' | 'manga' | 'details' | 'profile';

interface PhoneFrameProps {
  children: ReactNode;
  surface?: SurfaceTheme;
  accent?: AccentTheme;
  compact?: boolean;
  glareX?: number;
  glareY?: number;
  glareOpacity?: number;
  showHardwareDetails?: boolean;
  enableDepthLayers?: boolean;
  className?: string;
}

const DEFAULT_ACCENT = ACCENT_THEMES[0];
const DEFAULT_SURFACE = SURFACE_THEMES[0];

export function PhoneFrame({
  children,
  surface = DEFAULT_SURFACE,
  accent = DEFAULT_ACCENT,
  compact = false,
  glareX = 32,
  glareY = 20,
  glareOpacity = 0.22,
  showHardwareDetails = true,
  enableDepthLayers = true,
  className = '',
}: PhoneFrameProps) {
  return (
    <div
      className={`relative mx-auto w-full select-none ${
        compact ? 'max-w-[248px] sm:max-w-[264px]' : 'max-w-[260px] md:max-w-[300px] lg:max-w-[310px]'
      } ${className}`}
      style={{transformStyle: enableDepthLayers ? 'preserve-3d' : 'flat'}}
    >
      {/* Sculpted rear chassis bevel layer for 3D depth when rotated */}
      {showHardwareDetails && enableDepthLayers && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[1px] z-0 rounded-[42px] border border-white/[0.06]"
          style={{
            transform: 'translateZ(-12px)',
            background: `linear-gradient(145deg, #0E1015 0%, #050608 100%)`,
            boxShadow: `0 40px 90px -25px rgba(0, 0, 0, 0.92), 0 0 60px -28px rgba(${accent.rgb}, 0.42)`,
          }}
        />
      )}

      {/* Metallic left side rails (volume buttons) */}
      {showHardwareDetails && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -left-[3px] top-[21%] h-9 w-[3px] rounded-l-sm"
            style={{
              background: `linear-gradient(180deg, rgba(255,255,255,0.35), rgba(120,126,138,0.45) 50%, rgba(${accent.rgb}, 0.35))`,
              transform: 'translateZ(-4px)',
            }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -left-[3px] top-[31%] h-12 w-[3px] rounded-l-sm"
            style={{
              background: `linear-gradient(180deg, rgba(255,255,255,0.3), rgba(120,126,138,0.45) 50%, rgba(${accent.rgb}, 0.3))`,
              transform: 'translateZ(-4px)',
            }}
          />
          {/* Power button on right rail */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-[3px] top-[26%] h-14 w-[3px] rounded-r-sm"
            style={{
              background: `linear-gradient(180deg, rgba(${accent.rgb}, 0.55), rgba(255,255,255,0.28) 45%, rgba(60,64,74,0.6))`,
              transform: 'translateZ(-4px)',
            }}
          />
        </>
      )}

      {/* Outer titanium-obsidian chamfered bezel */}
      <div
        className="relative z-10 rounded-[42px] p-[2px] transition-shadow duration-300"
        style={{
          transform: enableDepthLayers ? 'translateZ(2px)' : 'translateZ(0)',
          backfaceVisibility: 'visible',
          background: `linear-gradient(135deg, rgba(255,255,255,0.32) 0%, rgba(160,166,178,0.12) 22%, rgba(${accent.rgb}, 0.42) 52%, rgba(255,255,255,0.08) 78%, rgba(${accent.rgb}, 0.55) 100%)`,
          boxShadow: `
            0 32px 72px -18px rgba(0, 0, 0, 0.88),
            0 0 0 1px rgba(${accent.rgb}, 0.22),
            0 0 42px -16px rgba(${accent.rgb}, 0.36)
          `,
        }}
      >
        {/* Inner anodized metal frame */}
        <div
          className="relative rounded-[40px] p-[6px]"
          style={{
            background:
              'linear-gradient(180deg, #1E222B 0%, #101217 30%, #0C0E12 70%, #191C24 100%)',
            boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.22), inset 0 -1px 2px rgba(0,0,0,0.8)',
          }}
        >
          {/* Subtle top earpiece slit */}
          {showHardwareDetails && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-[3px] z-20 h-[2.5px] w-11 -translate-x-1/2 rounded-full bg-white/[0.14]"
            />
          )}

          {/* Inner OLED display glass */}
          <div
            className="relative z-10 isolate flex aspect-[810/1600] w-full flex-col overflow-hidden rounded-[34px] border transition-colors duration-300"
            style={{
              backgroundColor: surface.bg,
              borderColor: 'rgba(255, 255, 255, 0.09)',
              color: '#F5F4F0',
              boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.65)',
              backfaceVisibility: 'visible',
            }}
          >
            {/* Subtle punch-hole camera dot */}
            {showHardwareDetails && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-2.5 z-20 h-2.5 w-2.5 -translate-x-1/2 rounded-full border border-white/[0.12] bg-[#050608] shadow-inner"
              >
                <span className="absolute left-[2.5px] top-[2.5px] h-[3px] w-[3px] rounded-full bg-[#2B3B55]/80" />
              </span>
            )}

            {children}

            {/* Specular cursor-tracked glass glare sweep */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-30 transition-opacity duration-300"
              style={{
                opacity: glareOpacity,
                background: `
                  radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.06) 28%, transparent 56%),
                  linear-gradient(125deg, rgba(255,255,255,0.10) 0%, transparent 34%, transparent 66%, rgba(${accent.rgb}, 0.08) 100%)
                `,
                mixBlendMode: 'screen',
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

interface ScreenshotImageProps {
  src: string;
  alt: string;
  label: string;
  surface?: SurfaceTheme;
  accent?: AccentTheme;
  eager?: boolean;
  priority?: boolean;
  className?: string;
}

export function ScreenshotImage({
  src,
  alt,
  label,
  surface = DEFAULT_SURFACE,
  accent = DEFAULT_ACCENT,
  eager = false,
  priority = false,
  className = '',
}: ScreenshotImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className="flex h-full w-full flex-col items-center justify-center gap-3 px-6 text-center"
        style={{
          background: `radial-gradient(circle at 50% 35%, ${accent.tintRgba}, ${surface.bg} 75%)`,
        }}
      >
        <Smartphone className="h-8 w-8" style={{color: accent.hex}} aria-hidden="true" />
        <p className="text-xs font-medium text-[#F5F4F0]">{label}</p>
        <p className="text-[11px] text-[#9CA3AF]">Preview image unavailable</p>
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
      style={{
        transform: 'translateZ(0)',
        backfaceVisibility: 'visible',
        WebkitBackfaceVisibility: 'visible',
      }}
      className={`relative z-10 h-full w-full select-none object-cover object-top opacity-100 ${className}`}
    />
  );
}
