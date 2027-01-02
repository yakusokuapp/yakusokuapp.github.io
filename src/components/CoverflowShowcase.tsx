import {useCallback, useEffect, useRef, useState} from 'react';
import {ChevronLeft, ChevronRight} from 'lucide-react';
import {SCREENSHOT_ASSETS} from '../data/assets';
import type {AccentTheme, SurfaceTheme} from '../lib/themes';
import {PhoneFrame, ScreenshotImage} from './PhoneScreens';
import {ScrollReveal3D} from './ScrollReveal3D';

export interface ShowcaseItem {
  id: string;
  title: string;
  caption: string;
  src: string;
  alt: string;
}

const SCREENSHOTS: ShowcaseItem[] = [
  {
    id: 'anime',
    title: 'Anime Home',
    caption: 'Spotlight hero and floating mode switcher',
    src: SCREENSHOT_ASSETS.animeHome,
    alt: 'Yakusoku Anime Home screen showing spotlight hero and floating switcher',
  },
  {
    id: 'manga',
    title: 'Manga Home',
    caption: 'Matching layout across anime and manga',
    src: SCREENSHOT_ASSETS.mangaHome,
    alt: 'Yakusoku Manga Home screen matching the unified layout',
  },
  {
    id: 'details',
    title: 'Title Details',
    caption: 'Clean metadata, tracking, and source selector',
    src: SCREENSHOT_ASSETS.details,
    alt: 'Yakusoku Title Details screen with metadata, tracking, and source selector',
  },
  {
    id: 'profile',
    title: 'Local Profile',
    caption: 'On-device AES-256-GCM encrypted .txt export',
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
      className="relative mx-auto max-w-6xl overflow-x-clip border-t px-5 py-20 sm:px-6 lg:py-24"
      style={{borderColor: 'var(--hairline)'}}
    >
      <ScrollReveal3D>
        <div className="mb-10 flex flex-col gap-5 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
          <h2
            id="screenshots-heading"
            className="max-w-xl font-semibold leading-[1.12] tracking-[-0.025em] text-balance"
            style={{fontSize: 'var(--text-heading)', color: surface.textPrimary}}
          >
            One consistent design across anime and manga.
          </h2>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous screenshot"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border transition-[background-color,border-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[color:var(--hover-bg)] active:scale-95"
              style={{
                backgroundColor: `rgba(${surface.cardRgb}, 0.72)`,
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
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border transition-[background-color,border-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[color:var(--hover-bg)] active:scale-95"
              style={{
                backgroundColor: `rgba(${surface.cardRgb}, 0.72)`,
                borderColor: surface.hairline,
                color: surface.textPrimary,
              }}
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </ScrollReveal3D>

      <ScrollReveal3D delay={60}>
        {!isDesktop ? (
          /* Mobile & Tablet (<1024px): Native CSS scroll-snap carousel with card peek */
          <div className="relative overflow-hidden py-2">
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
                    className="w-[244px] shrink-0 snap-center transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] sm:w-[268px] md:w-[288px]"
                    style={{
                      opacity: isActive ? 1 : 0.65,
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
                        glareOpacity={isActive ? 0.16 : 0.06}
                        glareX={36}
                        glareY={18}
                      >
                        <ScreenshotImage
                          src={shot.src}
                          alt={shot.alt}
                          label={shot.title}
                          accent={accent}
                          surface={surface}
                          eager
                        />
                      </PhoneFrame>
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="relative z-10 mt-5 flex flex-col items-center px-5 text-center">
              <h3
                className="text-[length:var(--text-body)] font-semibold tracking-tight"
                style={{color: surface.textPrimary}}
              >
                {activeShot.title}
              </h3>
              <p
                className="mt-1 max-w-sm text-[length:var(--text-sm)] leading-relaxed"
                style={{color: surface.textSecondary}}
              >
                {activeShot.caption}
              </p>

              <div
                role="tablist"
                aria-label="Choose screenshot"
                className="mt-3 flex items-center justify-center"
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
                      className="inline-flex h-11 min-w-[44px] items-center justify-center px-1"
                    >
                      <span
                        className="block h-1.5 rounded-full transition-[width,background-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
                        style={{
                          width: active ? '24px' : '8px',
                          backgroundColor: active
                            ? accent.hex
                            : surface.mode === 'light'
                              ? 'rgba(24, 22, 18, 0.2)'
                              : 'rgba(255, 255, 255, 0.24)',
                        }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          /* Desktop (1024px+): 3D Perspective Fanned Coverflow Stage */
          <div
            tabIndex={0}
            onKeyDown={handleKeyDown}
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            aria-label="Interactive 3D screenshot carousel. Use left and right arrow keys or click a phone to focus."
            className="relative select-none overflow-x-clip px-6 pb-4 pt-6 focus-visible:outline-2"
            style={{touchAction: 'pan-y'}}
          >
            {/* Subtle overhead radial ambient pool */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[340px]"
              style={{
                background: `radial-gradient(ellipse 46% 68% at 50% 42%, rgba(${accent.rgb}, ${
                  surface.mode === 'light' ? 0.1 : 0.14
                }), transparent 72%)`,
              }}
            />

            {/* Stage Deck */}
            <div
              className="relative mx-auto flex h-[560px] w-full max-w-5xl items-center justify-center"
              style={{perspective: '1500px'}}
            >
              {SCREENSHOTS.map((shot, idx) => {
                const offset = getCircularOffset(idx, activeIndex, SCREENSHOTS.length);
                const isActive = offset === 0;
                const absOffset = Math.abs(offset);

                let translateX = '0px';
                let translateZ = 80;
                let rotateY = 0;
                let scale = 1;
                let opacity = 1;
                let zIndex = 30;
                let filter = 'brightness(1)';

                if (offset === -1) {
                  translateX = 'clamp(-290px, -25vw, -170px)';
                  translateZ = -40;
                  rotateY = 28;
                  scale = 0.84;
                  opacity = 0.84;
                  zIndex = 20;
                  filter = 'brightness(0.8)';
                } else if (offset === 1) {
                  translateX = 'clamp(170px, 25vw, 290px)';
                  translateZ = -40;
                  rotateY = -28;
                  scale = 0.84;
                  opacity = 0.84;
                  zIndex = 20;
                  filter = 'brightness(0.8)';
                } else if (absOffset >= 2) {
                  translateX = '0px';
                  translateZ = -180;
                  rotateY = offset < 0 ? 16 : -16;
                  scale = 0.68;
                  opacity = 0.42;
                  zIndex = 10;
                  filter = 'brightness(0.55)';
                }

                return (
                  <button
                    key={shot.id}
                    type="button"
                    onClick={() => {
                      if (swipedRef.current) return;
                      setActiveIndex(idx);
                    }}
                    aria-label={`Focus ${shot.title} screenshot`}
                    aria-pressed={isActive}
                    className="absolute left-1/2 top-1/2 w-[264px] cursor-pointer focus-visible:outline-offset-8"
                    style={{
                      zIndex,
                      opacity,
                      filter,
                      transform: `translate(-50%, -50%) translateX(${translateX}) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                      transition:
                        'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 260ms ease, filter 260ms ease',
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
                      glareOpacity={isActive ? 0.18 : 0.08}
                      glareX={isActive ? 36 : offset < 0 ? 80 : 18}
                      glareY={18}
                    >
                      <ScreenshotImage
                        src={shot.src}
                        alt={shot.alt}
                        label={shot.title}
                        accent={accent}
                        surface={surface}
                        eager
                      />
                    </PhoneFrame>
                  </button>
                );
              })}
            </div>

            {/* Active Caption & Connected Selector Tabs */}
            <div className="relative z-30 mt-6 flex flex-col items-center text-center">
              <p
                className="text-[length:var(--text-body)] font-semibold tracking-tight"
                style={{color: surface.textPrimary}}
              >
                {activeShot.title}
              </p>
              <p
                className="mt-1 max-w-md text-[length:var(--text-sm)] leading-relaxed"
                style={{color: surface.textSecondary}}
              >
                {activeShot.caption}
              </p>

              <div
                role="tablist"
                aria-label="Choose screenshot"
                className="mt-5 inline-flex flex-wrap items-center justify-center gap-1 rounded-full p-1"
                style={{
                  backgroundColor: `rgba(${surface.cardRgb}, 0.88)`,
                  border: `1px solid ${surface.hairline}`,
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
                      className="min-h-[38px] whitespace-nowrap rounded-full px-4 text-[length:var(--text-sm)] font-medium transition-[background-color,color] duration-180 ease-[cubic-bezier(0.22,1,0.36,1)]"
                      style={
                        active
                          ? {
                              backgroundColor: accent.hex,
                              color: accent.onAccent,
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
