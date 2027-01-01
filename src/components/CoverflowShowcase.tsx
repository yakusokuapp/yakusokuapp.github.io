import {useCallback, useEffect, useRef, useState} from 'react';
import {ChevronLeft, ChevronRight} from 'lucide-react';
import {SCREENSHOT_ASSETS} from '../data/assets';
import type {AccentTheme, SurfaceTheme} from '../lib/themes';
import {PhoneFrame, ScreenshotImage} from './PhoneScreens';
import {ScrollReveal3D} from './ScrollReveal3D';

export interface ShowcaseItem {
  id: string;
  index: string;
  title: string;
  caption: string;
  src: string;
  alt: string;
}

const SCREENSHOTS: ShowcaseItem[] = [
  {
    id: 'anime',
    index: '01',
    title: 'Anime Home',
    caption: 'Spotlight hero & floating switcher',
    src: SCREENSHOT_ASSETS.animeHome,
    alt: 'Yakusoku Anime Home screen showing spotlight hero and floating switcher',
  },
  {
    id: 'manga',
    index: '02',
    title: 'Manga Home',
    caption: '1:1 unified Anime & Manga layout',
    src: SCREENSHOT_ASSETS.mangaHome,
    alt: 'Yakusoku Manga Home screen matching the unified layout',
  },
  {
    id: 'details',
    index: '03',
    title: 'Title Details',
    caption: 'Clean metadata, tracking & source selector',
    src: SCREENSHOT_ASSETS.details,
    alt: 'Yakusoku Title Details screen with metadata, tracking, and source selector',
  },
  {
    id: 'profile',
    index: '04',
    title: 'Local Profile',
    caption: '100% on-device AES-256-GCM encrypted .txt export',
    src: SCREENSHOT_ASSETS.localProfile,
    alt: 'Yakusoku Local Profile screen with encrypted .txt backup export',
  },
];

interface CoverflowShowcaseProps {
  accent: AccentTheme;
  surface: SurfaceTheme;
}

function getCircularOffset(index: number, active: number, length: number): number {
  let diff = index - active;
  if (diff > length / 2) diff -= length;
  if (diff < -length / 2) diff += length;
  return diff;
}

function useIsDesktop(): boolean {
  const [isDesktop, setIsDesktop] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(min-width: 1024px)').matches;
  });

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return isDesktop;
}

export function CoverflowShowcase({accent, surface}: CoverflowShowcaseProps) {
  const isDesktop = useIsDesktop();
  const [activeIndex, setActiveIndex] = useState(0);
  const [shouldPreload, setShouldPreload] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const pointerStartX = useRef<number | null>(null);
  const swipedRef = useRef(false);
  const snapTrackRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const scrollRafRef = useRef<number>(0);

  // Preload all 4 screenshots once #screenshots approaches the viewport
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || shouldPreload) return;

    const preloadImages = () => {
      setShouldPreload(true);
      SCREENSHOTS.forEach((shot) => {
        const img = new Image();
        img.decoding = 'async';
        img.referrerPolicy = 'no-referrer';
        img.src = shot.src;
      });
    };

    if (typeof IntersectionObserver === 'undefined') {
      preloadImages();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          preloadImages();
          observer.disconnect();
        }
      },
      {rootMargin: '500px 0px'},
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, [shouldPreload]);

  const scrollNativeTo = useCallback((idx: number) => {
    const track = snapTrackRef.current;
    const slide = slideRefs.current[idx];
    if (!track || !slide) return;
    const targetLeft = slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2;
    track.scrollTo({left: targetLeft, behavior: 'smooth'});
  }, []);

  const selectIndex = useCallback(
    (idx: number) => {
      const clamped = (idx + SCREENSHOTS.length) % SCREENSHOTS.length;
      setActiveIndex(clamped);
      if (typeof window !== 'undefined' && window.innerWidth < 1024) {
        scrollNativeTo(clamped);
      }
    },
    [scrollNativeTo],
  );

  const step = useCallback(
    (delta: number) => {
      selectIndex(activeIndex + delta);
    },
    [activeIndex, selectIndex],
  );

  // Sync activeIndex when the user natively swipes the mobile/tablet scroll-snap carousel
  useEffect(() => {
    if (isDesktop) return;
    const track = snapTrackRef.current;
    if (!track) return;

    const handleScroll = () => {
      if (scrollRafRef.current) return;
      scrollRafRef.current = window.requestAnimationFrame(() => {
        scrollRafRef.current = 0;
        const center = track.scrollLeft + track.clientWidth / 2;
        let closestIdx = 0;
        let closestDist = Infinity;
        slideRefs.current.forEach((slide, idx) => {
          if (!slide) return;
          const slideCenter = slide.offsetLeft + slide.offsetWidth / 2;
          const dist = Math.abs(slideCenter - center);
          if (dist < closestDist) {
            closestDist = dist;
            closestIdx = idx;
          }
        });
        setActiveIndex(closestIdx);
      });
    };

    track.addEventListener('scroll', handleScroll, {passive: true});
    return () => {
      track.removeEventListener('scroll', handleScroll);
      if (scrollRafRef.current) window.cancelAnimationFrame(scrollRafRef.current);
    };
  }, [isDesktop]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    pointerStartX.current = e.clientX;
    swipedRef.current = false;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current === null) return;
    const dx = e.clientX - pointerStartX.current;
    pointerStartX.current = null;
    if (Math.abs(dx) > 48) {
      swipedRef.current = true;
      step(dx < 0 ? 1 : -1);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      step(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      step(1);
    }
  };

  const activeShot = SCREENSHOTS[activeIndex];

  return (
    <section
      ref={sectionRef}
      id="screenshots"
      aria-labelledby="screenshots-heading"
      className="relative mx-auto max-w-6xl overflow-x-clip px-5 py-20 sm:px-6 lg:py-28"
    >
      <ScrollReveal3D>
        <div className="mb-8 flex flex-col gap-5 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p
              className="text-xs font-medium"
              style={{color: surface.mode === 'light' ? accent.textOnLight : accent.hex}}
            >
              Screenshots
            </p>
            <h2
              id="screenshots-heading"
              className="mt-2.5 text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-[1.15] tracking-tight text-balance"
              style={{color: surface.textPrimary}}
            >
              One consistent design across anime and manga.
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous screenshot"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-200 hover:scale-105 active:scale-95"
              style={{
                backgroundColor: `rgba(${surface.cardRgb}, 0.88)`,
                borderColor: surface.hairline,
                color: surface.textPrimary,
              }}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next screenshot"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-200 hover:scale-105 active:scale-95"
              style={{
                backgroundColor: `rgba(${surface.cardRgb}, 0.88)`,
                borderColor: surface.hairline,
                color: surface.textPrimary,
              }}
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </ScrollReveal3D>

      <ScrollReveal3D delay={90}>
        {!isDesktop ? (
          /* Mobile & Tablet (<1024px): Native CSS scroll-snap carousel */
          <div
            className="relative overflow-hidden rounded-[28px] border pb-8 pt-7 backdrop-blur-md"
            style={{
              background: `linear-gradient(180deg, rgba(${surface.cardRgb}, 0.82) 0%, rgba(${surface.bgRgb}, 0.9) 100%)`,
              borderColor: surface.hairline,
              boxShadow:
                surface.mode === 'light'
                  ? '0 20px 56px -32px rgba(24, 22, 18, 0.14)'
                  : '0 24px 70px -36px rgba(0, 0, 0, 0.9), inset 0 1px 0 rgba(255,255,255,0.06)',
            }}
          >
            {/* Ambient spotlight */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-56 transition-colors duration-500"
              style={{
                background: `radial-gradient(ellipse 65% 80% at 50% 0%, rgba(${accent.rgb}, 0.16), transparent 72%)`,
              }}
            />

            <div
              ref={snapTrackRef}
              role="region"
              aria-roledescription="carousel"
              aria-label="App screenshots carousel"
              className="snap-carousel no-scrollbar relative flex items-center gap-4 px-[calc(50%-122px)] py-3 sm:gap-6 sm:px-[calc(50%-134px)] md:px-[calc(50%-144px)]"
            >
              {SCREENSHOTS.map((shot, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <div
                    key={shot.id}
                    ref={(el) => {
                      slideRefs.current[idx] = el;
                    }}
                    className="w-[244px] shrink-0 snap-center transition-all duration-300 sm:w-[268px] md:w-[288px]"
                    style={{
                      opacity: isActive ? 1 : 0.68,
                      transform: isActive ? 'scale(1)' : 'scale(0.92)',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => selectIndex(idx)}
                      aria-label={`View ${shot.title} screenshot`}
                      aria-pressed={isActive}
                      className="block w-full rounded-[42px] focus-visible:outline-offset-4"
                    >
                      <PhoneFrame
                        compact
                        accent={accent}
                        surface={surface}
                        showHardwareDetails={isActive}
                        enableDepthLayers={false}
                        glareOpacity={isActive ? 0.2 : 0.08}
                        glareX={36}
                        glareY={18}
                      >
                        <ScreenshotImage
                          src={shot.src}
                          alt={shot.alt}
                          label={shot.title}
                          accent={accent}
                          surface={surface}
                          eager={shouldPreload}
                        />
                      </PhoneFrame>
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Centered active caption + crisp dot indicators */}
            <div className="relative z-10 mt-4 flex flex-col items-center px-5 text-center">
              <p
                className="text-xs font-medium tabular-nums"
                style={{color: surface.mode === 'light' ? accent.textOnLight : accent.hex}}
              >
                {activeShot.index} / 0{SCREENSHOTS.length}
              </p>
              <h3
                className="mt-1 text-lg font-semibold tracking-tight"
                style={{color: surface.textPrimary}}
              >
                {activeShot.title}
              </h3>
              <p
                className="mt-1 max-w-sm text-xs leading-relaxed sm:text-sm"
                style={{color: surface.textSecondary}}
              >
                {activeShot.caption}
              </p>

              <div
                role="tablist"
                aria-label="Choose screenshot"
                className="mt-4 flex items-center justify-center gap-0.5"
              >
                {SCREENSHOTS.map((shot, idx) => {
                  const active = idx === activeIndex;
                  return (
                    <button
                      key={shot.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={`Go to ${shot.title}`}
                      onClick={() => selectIndex(idx)}
                      className="inline-flex h-11 min-w-[44px] items-center justify-center rounded-full px-1.5"
                    >
                      <span
                        className="block h-2 rounded-full transition-all duration-300"
                        style={{
                          width: active ? '28px' : '8px',
                          backgroundColor: active
                            ? accent.hex
                            : surface.mode === 'light'
                              ? 'rgba(24, 22, 18, 0.2)'
                              : 'rgba(255, 255, 255, 0.28)',
                          boxShadow: active ? `0 0 10px rgba(${accent.rgb}, 0.55)` : 'none',
                        }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          /* Desktop (1024px+): Full 3D Perspective Fanned Coverflow Stage */
          <div
            tabIndex={0}
            onKeyDown={handleKeyDown}
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            aria-label="Interactive 3D screenshot carousel. Use left and right arrow keys or click a phone to focus."
            className="relative select-none overflow-x-clip rounded-[32px] border px-8 pb-12 pt-14 focus-visible:outline-2"
            style={{
              background: `linear-gradient(180deg, rgba(${surface.cardRgb}, 0.82) 0%, rgba(${surface.bgRgb}, 0.88) 100%)`,
              borderColor: surface.hairline,
              boxShadow:
                surface.mode === 'light'
                  ? '0 24px 64px -32px rgba(24, 22, 18, 0.14)'
                  : '0 30px 90px -36px rgba(0, 0, 0, 0.92), inset 0 1px 0 rgba(255,255,255,0.08)',
              touchAction: 'pan-y',
            }}
          >
            {/* Crisp overhead spotlight cone */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[360px] transition-colors duration-500"
              style={{
                background: `radial-gradient(ellipse 46% 72% at 50% 0%, rgba(${accent.rgb}, 0.16), transparent 72%)`,
              }}
            />

            {/* Stage Deck */}
            <div
              className="relative mx-auto flex h-[580px] w-full max-w-5xl items-center justify-center"
              style={{perspective: '1500px'}}
            >
              {/* Floor pedestal glow ellipse */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-4 left-1/2 h-14 w-[440px] -translate-x-1/2 rounded-full blur-2xl transition-colors duration-500"
                style={{
                  background: `radial-gradient(ellipse at center, rgba(${accent.rgb}, 0.34), transparent 72%)`,
                }}
              />

              {SCREENSHOTS.map((shot, idx) => {
                const offset = getCircularOffset(idx, activeIndex, SCREENSHOTS.length);
                const isActive = offset === 0;
                const absOffset = Math.abs(offset);

                // Position each phone in 3D fanned perspective space
                let translateX = '0px';
                let translateZ = 90;
                let rotateY = 0;
                let scale = 1;
                let opacity = 1;
                let zIndex = 30;
                let filter = 'brightness(1)';

                if (offset === -1) {
                  translateX = 'clamp(-290px, -25vw, -160px)';
                  translateZ = -40;
                  rotateY = 30;
                  scale = 0.84;
                  opacity = 0.82;
                  zIndex = 20;
                  filter = 'brightness(0.76)';
                } else if (offset === 1) {
                  translateX = 'clamp(160px, 25vw, 290px)';
                  translateZ = -40;
                  rotateY = -30;
                  scale = 0.84;
                  opacity = 0.82;
                  zIndex = 20;
                  filter = 'brightness(0.76)';
                } else if (absOffset >= 2) {
                  translateX = '0px';
                  translateZ = -190;
                  rotateY = offset < 0 ? 18 : -18;
                  scale = 0.68;
                  opacity = 0.34;
                  zIndex = 10;
                  filter = 'brightness(0.5)';
                }

                return (
                  <button
                    key={shot.id}
                    type="button"
                    onClick={() => {
                      if (swipedRef.current) return;
                      setActiveIndex(idx);
                    }}
                    onMouseEnter={() => {
                      if (
                        window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
                        !isActive &&
                        absOffset === 1
                      ) {
                        setActiveIndex(idx);
                      }
                    }}
                    aria-label={`Focus ${shot.title} screenshot`}
                    aria-pressed={isActive}
                    className="absolute left-1/2 top-1/2 w-[268px] cursor-pointer focus-visible:outline-offset-8"
                    style={{
                      zIndex,
                      opacity,
                      filter,
                      transform: `translate(-50%, -52%) translateX(${translateX}) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                      transition:
                        'transform 620ms cubic-bezier(0.16, 1, 0.3, 1), opacity 480ms ease, filter 480ms ease',
                      transformStyle: 'flat',
                      backfaceVisibility: 'visible',
                      willChange: 'transform, opacity',
                    }}
                  >
                    <PhoneFrame
                      compact
                      accent={accent}
                      surface={surface}
                      showHardwareDetails={isActive}
                      enableDepthLayers={false}
                      glareOpacity={isActive ? 0.24 : 0.1}
                      glareX={isActive ? 36 : offset < 0 ? 80 : 18}
                      glareY={18}
                    >
                      <ScreenshotImage
                        src={shot.src}
                        alt={shot.alt}
                        label={shot.title}
                        accent={accent}
                        surface={surface}
                        eager={shouldPreload}
                      />
                    </PhoneFrame>

                    {/* Soft mirrored floor reflection underneath active phone */}
                    {isActive && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none mx-auto mt-2 h-14 w-[92%] overflow-hidden rounded-t-[28px] opacity-25"
                        style={{
                          transform: 'scaleY(-1)',
                          maskImage: 'linear-gradient(to top, rgba(0,0,0,0.9), transparent 85%)',
                          WebkitMaskImage:
                            'linear-gradient(to top, rgba(0,0,0,0.9), transparent 85%)',
                        }}
                      >
                        <div
                          className="h-full w-full bg-cover bg-bottom blur-[2px]"
                          style={{backgroundImage: `url(${shot.src})`}}
                        />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Active Screen Caption & Interactive Tab Selector */}
            <div className="relative z-30 mt-2 flex flex-col items-center text-center">
              <p
                className="text-xs font-medium tabular-nums"
                style={{color: surface.mode === 'light' ? accent.textOnLight : accent.hex}}
              >
                {activeShot.index} / 0{SCREENSHOTS.length}
              </p>
              <h3
                className="mt-1 text-lg font-semibold tracking-tight"
                style={{color: surface.textPrimary}}
              >
                {activeShot.title}
              </h3>
              <p
                className="mt-1 max-w-md text-sm leading-relaxed"
                style={{color: surface.textSecondary}}
              >
                {activeShot.caption}
              </p>

              {/* Quick selector tabs */}
              <div
                role="tablist"
                aria-label="Choose screenshot"
                className="mt-6 flex flex-wrap items-center justify-center gap-1.5 rounded-full border p-1 backdrop-blur-md"
                style={{
                  backgroundColor: `rgba(${surface.bgRgb}, 0.8)`,
                  borderColor: surface.hairline,
                }}
              >
                {SCREENSHOTS.map((shot, idx) => {
                  const active = idx === activeIndex;
                  return (
                    <button
                      key={shot.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveIndex(idx)}
                      className="min-h-[36px] whitespace-nowrap rounded-full px-4 text-xs font-medium transition-all duration-200"
                      style={
                        active
                          ? {
                              backgroundColor: accent.hex,
                              color: accent.onAccent,
                              boxShadow: `0 4px 14px -4px rgba(${accent.rgb}, 0.55)`,
                            }
                          : {color: surface.textSecondary}
                      }
                    >
                      {shot.title}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </ScrollReveal3D>
    </section>
  );
}
