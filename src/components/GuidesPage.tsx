import {useEffect, useMemo, useRef, useState} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  Copy,
  FlaskConical,
  Info,
  Menu,
  Search,
  Shield,
  X,
} from 'lucide-react';
import {GUIDES, getGuideBySlug, type GuideCallout, type GuideDoc} from '../data/guides';
import {copyToClipboard} from '../lib/clipboard';

interface GuidesPageProps {
  slug: string;
  onNavigate: (to: string) => void;
}

function guideMatchesQuery(guide: GuideDoc, rawQuery: string): boolean {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;

  if (
    guide.title.toLowerCase().includes(q) ||
    guide.shortTitle.toLowerCase().includes(q) ||
    guide.summary.toLowerCase().includes(q) ||
    guide.category.toLowerCase().includes(q)
  ) {
    return true;
  }

  return guide.sections.some((sec) => {
    if (sec.heading.toLowerCase().includes(q)) return true;
    if (sec.paragraphs?.some((p) => p.toLowerCase().includes(q))) return true;
    if (sec.bullets?.some((b) => b.toLowerCase().includes(q))) return true;
    if (
      sec.steps?.some(
        (st) =>
          st.title.toLowerCase().includes(q) ||
          st.body.toLowerCase().includes(q) ||
          st.code?.toLowerCase().includes(q),
      )
    ) {
      return true;
    }
    if (
      sec.callout &&
      (sec.callout.title.toLowerCase().includes(q) || sec.callout.body.toLowerCase().includes(q))
    ) {
      return true;
    }
    if (sec.codeBlock?.code.toLowerCase().includes(q) || sec.codeBlock?.label.toLowerCase().includes(q)) {
      return true;
    }
    if (
      sec.table &&
      (sec.table.headers.some((h) => h.toLowerCase().includes(q)) ||
        sec.table.rows.some((r) => r.some((cell) => cell.toLowerCase().includes(q))))
    ) {
      return true;
    }
    return false;
  });
}

function CopyableCodeBlock({label, code}: {label: string; code: string}) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  async function handleCopy() {
    const ok = await copyToClipboard(code);
    if (ok) {
      setCopied(true);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        setCopied(false);
        timerRef.current = null;
      }, 2000);
    }
  }

  return (
    <div
      className="mt-4 overflow-hidden rounded-2xl border"
      style={{
        backgroundColor: 'var(--code-bg)',
        borderColor: 'var(--hairline)',
      }}
    >
      <div
        className="flex items-center justify-between gap-3 border-b px-4 py-2.5"
        style={{borderColor: 'var(--hairline)'}}
      >
        <span className="truncate text-xs font-medium" style={{color: 'var(--text-muted)'}}>
          {label}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-live="polite"
          className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-xs font-medium transition-colors"
          style={
            copied
              ? {
                  backgroundColor: 'var(--accent-tint)',
                  borderColor: 'var(--accent)',
                  color: 'var(--accent-text)',
                }
              : {
                  backgroundColor: 'var(--elevated)',
                  borderColor: 'var(--hairline)',
                  color: 'var(--text-primary)',
                }
          }
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <div className="overflow-x-auto px-4 py-3.5">
        <code
          className="font-mono text-[13px] leading-relaxed"
          style={{color: 'var(--text-primary)'}}
        >
          {code}
        </code>
      </div>
    </div>
  );
}

function CalloutBox({callout}: {callout: GuideCallout}) {
  const Icon =
    callout.kind === 'privacy' ? Shield : callout.kind === 'beta' ? FlaskConical : Info;
  const label =
    callout.kind === 'privacy' ? 'Privacy' : callout.kind === 'beta' ? 'Beta Note' : 'Tip';

  return (
    <aside
      className="mt-5 rounded-2xl border p-4 sm:p-5"
      style={{
        backgroundColor: 'var(--accent-tint)',
        borderColor: 'var(--accent-border)',
      }}
    >
      <div className="flex items-start gap-3">
        <span
          className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border"
          style={{
            backgroundColor: 'var(--card)',
            borderColor: 'var(--accent-border)',
            color: 'var(--accent-text)',
          }}
        >
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-semibold" style={{color: 'var(--accent-text)'}}>
            {label} · {callout.title}
          </p>
          <p
            className="mt-1 text-sm leading-relaxed"
            style={{color: 'var(--text-secondary)'}}
          >
            {callout.body}
          </p>
        </div>
      </div>
    </aside>
  );
}

export function GuidesPage({slug, onNavigate}: GuidesPageProps) {
  const [query, setQuery] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState('');

  const guide = useMemo(() => getGuideBySlug(slug), [slug]);
  const guideIndex = useMemo(
    () => GUIDES.findIndex((item) => item.slug === guide.slug),
    [guide.slug],
  );
  const prevGuide = guideIndex > 0 ? GUIDES[guideIndex - 1] : null;
  const nextGuide = guideIndex >= 0 && guideIndex < GUIDES.length - 1 ? GUIDES[guideIndex + 1] : null;

  const filteredGuides = useMemo(
    () => GUIDES.filter((item) => guideMatchesQuery(item, query)),
    [query],
  );

  // Close mobile drawer on route change or Escape key
  useEffect(() => {
    setDrawerOpen(false);
    setActiveSectionId(guide.sections[0]?.id ?? '');
  }, [guide]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  // Highlight active heading in right-hand "On this page" outline
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const elements = guide.sections
      .map((sec) => document.getElementById(sec.id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible?.target.id) {
          setActiveSectionId(visible.target.id);
        }
      },
      {rootMargin: '-96px 0px -65% 0px', threshold: 0},
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [guide]);

  const handleJump = (sectionId: string) => {
    setActiveSectionId(sectionId);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  };

  const sidebarContent = (
    <div className="flex flex-col gap-5">
      <div>
        <div className="mb-3 flex items-center gap-2">
          <BookOpen className="h-4 w-4 shrink-0" style={{color: 'var(--accent-text)'}} aria-hidden="true" />
          <span className="text-sm font-semibold" style={{color: 'var(--text-primary)'}}>
            Yakusoku Guides
          </span>
        </div>

        <label className="relative block">
          <span className="sr-only">Search guides</span>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
            style={{color: 'var(--text-muted)'}}
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search guides..."
            className="min-h-[44px] w-full rounded-xl border pl-9 pr-3 text-sm outline-none transition-colors focus:border-[color:var(--accent)]"
            style={{
              backgroundColor: 'var(--bg)',
              borderColor: 'var(--hairline)',
              color: 'var(--text-primary)',
            }}
          />
        </label>
      </div>

      <nav aria-label="Guide topics" className="flex flex-col gap-1">
        {filteredGuides.length === 0 ? (
          <p className="px-3 py-4 text-xs leading-relaxed" style={{color: 'var(--text-muted)'}}>
            No guides matched “{query}”. Try another term like APK, YTIE, backup, or Protobuf.
          </p>
        ) : (
          filteredGuides.map((item) => {
            const active = item.slug === guide.slug;
            return (
              <a
                key={item.slug}
                href={`/guides/${item.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/guides/${item.slug}`);
                  setDrawerOpen(false);
                }}
                aria-current={active ? 'page' : undefined}
                className="flex min-h-[44px] flex-col justify-center rounded-xl border px-3.5 py-2.5 transition-colors"
                style={
                  active
                    ? {
                        backgroundColor: 'var(--accent-tint)',
                        borderColor: 'var(--accent-border)',
                        color: 'var(--text-primary)',
                      }
                    : {
                        backgroundColor: 'transparent',
                        borderColor: 'transparent',
                        color: 'var(--text-secondary)',
                      }
                }
              >
                <span
                  className="text-sm font-semibold leading-snug"
                  style={{color: active ? 'var(--accent-text)' : 'var(--text-primary)'}}
                >
                  {item.shortTitle}
                </span>
                <span className="mt-0.5 text-xs" style={{color: 'var(--text-muted)'}}>
                  {item.category} · {item.readTime}
                </span>
              </a>
            );
          })
        )}
      </nav>
    </div>
  );

  return (
    <div className="mx-auto max-w-6xl px-5 pb-20 pt-24 sm:px-6 lg:pb-28 lg:pt-28">
      {/* Mobile / Tablet Guide Drawer Trigger */}
      <div className="mb-6 flex items-center justify-between gap-3 lg:hidden">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-expanded={drawerOpen}
          aria-controls="guides-mobile-drawer"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors"
          style={{
            backgroundColor: 'var(--card)',
            borderColor: 'var(--hairline)',
            color: 'var(--text-primary)',
          }}
        >
          <Menu className="h-4 w-4" aria-hidden="true" />
          <span>Browse Guides</span>
        </button>
        <span className="truncate text-xs font-medium" style={{color: 'var(--text-muted)'}}>
          {guide.category} · {guide.readTime}
        </span>
      </div>

      {/* Mobile / Tablet Slide-Out Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Guides navigation">
          <button
            type="button"
            aria-label="Close guides drawer"
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 bg-black/55 backdrop-blur-xs"
          />
          <aside
            id="guides-mobile-drawer"
            className="relative flex h-full w-[min(320px,86vw)] flex-col overflow-y-auto border-r p-5 shadow-2xl"
            style={{
              backgroundColor: 'var(--card)',
              borderColor: 'var(--hairline)',
            }}
          >
            <div className="mb-4 flex justify-end">
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close guides navigation"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border"
                style={{
                  backgroundColor: 'var(--elevated)',
                  borderColor: 'var(--hairline)',
                  color: 'var(--text-primary)',
                }}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:gap-12">
        {/* Sticky Desktop Left Sidebar (260px) */}
        <aside
          className="hidden lg:sticky lg:top-24 lg:block lg:w-[260px] lg:shrink-0 lg:rounded-[24px] lg:border lg:p-5 lg:backdrop-blur-xl"
          style={{
            backgroundColor: 'rgba(var(--card-rgb), 0.84)',
            borderColor: 'var(--hairline)',
          }}
        >
          {sidebarContent}
        </aside>

        {/* Main Reading Column */}
        <article className="min-w-0 max-w-3xl flex-1">
          <header
            className="border-b pb-8"
            style={{borderColor: 'var(--hairline)'}}
          >
            <p className="text-xs font-medium" style={{color: 'var(--accent-text)'}}>
              {guide.category} · {guide.readTime}
            </p>
            <h1
              className="mt-2.5 text-[clamp(1.85rem,3.6vw,2.75rem)] font-semibold leading-[1.12] tracking-[-0.024em] text-balance"
              style={{color: 'var(--text-primary)'}}
            >
              {guide.title}
            </h1>
            <p
              className="mt-4 max-w-2xl text-[15px] leading-[1.7] sm:text-base"
              style={{color: 'var(--text-secondary)'}}
            >
              {guide.summary}
            </p>
          </header>

          <div className="mt-10 space-y-12">
            {guide.sections.map((section) => (
              <section key={section.id} id={section.id} className="scroll-mt-24">
                <h2
                  className="text-xl font-semibold tracking-tight sm:text-2xl"
                  style={{color: 'var(--text-primary)'}}
                >
                  {section.heading}
                </h2>

                {section.paragraphs?.map((text, idx) => (
                  <p
                    key={idx}
                    className="mt-3.5 text-[15px] leading-[1.75]"
                    style={{color: 'var(--text-secondary)'}}
                  >
                    {text}
                  </p>
                ))}

                {section.steps && section.steps.length > 0 && (
                  <ol className="mt-5 space-y-3.5">
                    {section.steps.map((step, idx) => (
                      <li
                        key={step.title}
                        className="flex gap-3.5 rounded-2xl border p-4 sm:gap-4 sm:p-5"
                        style={{
                          backgroundColor: 'rgba(var(--card-rgb), 0.72)',
                          borderColor: 'var(--hairline)',
                        }}
                      >
                        <span
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold tabular-nums"
                          style={{
                            backgroundColor: 'var(--accent-tint)',
                            borderColor: 'var(--accent-border)',
                            color: 'var(--accent-text)',
                          }}
                        >
                          {idx + 1}
                        </span>
                        <div className="min-w-0">
                          <h3
                            className="text-sm font-semibold sm:text-[15px]"
                            style={{color: 'var(--text-primary)'}}
                          >
                            {step.title}
                          </h3>
                          <p
                            className="mt-1 text-sm leading-relaxed"
                            style={{color: 'var(--text-secondary)'}}
                          >
                            {step.body}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                )}

                {section.bullets && section.bullets.length > 0 && (
                  <ul className="mt-4 space-y-2.5 pl-5 text-[15px] leading-relaxed" style={{color: 'var(--text-secondary)'}}>
                    {section.bullets.map((bullet, idx) => (
                      <li key={idx} className="list-disc marker:text-[color:var(--accent-text)]">
                        {bullet}
                      </li>
                    ))}
                  </ul>
                )}

                {section.table && (
                  <div
                    className="mt-5 overflow-x-auto rounded-2xl border"
                    style={{
                      backgroundColor: 'rgba(var(--card-rgb), 0.78)',
                      borderColor: 'var(--hairline)',
                    }}
                  >
                    <table className="w-full min-w-[460px] border-collapse text-left text-sm">
                      <thead>
                        <tr
                          className="border-b"
                          style={{
                            borderColor: 'var(--hairline)',
                            backgroundColor: 'var(--code-bg)',
                          }}
                        >
                          {section.table.headers.map((header) => (
                            <th
                              key={header}
                              scope="col"
                              className="px-4 py-3 text-xs font-semibold"
                              style={{color: 'var(--text-primary)'}}
                            >
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y" style={{borderColor: 'var(--hairline)'}}>
                        {section.table.rows.map((row, rIdx) => (
                          <tr key={rIdx}>
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`px-4 py-3 leading-relaxed ${
                                  cIdx === 0 ? 'font-mono text-xs font-medium' : ''
                                }`}
                                style={{
                                  color: cIdx === 0 ? 'var(--text-primary)' : 'var(--text-secondary)',
                                  borderTopColor: 'var(--hairline)',
                                }}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {section.codeBlock && (
                  <CopyableCodeBlock label={section.codeBlock.label} code={section.codeBlock.code} />
                )}

                {section.callout && <CalloutBox callout={section.callout} />}

                {section.links && section.links.length > 0 && (
                  <div className="mt-5 flex flex-wrap gap-3">
                    {section.links.map((link) => (
                      <a
                        key={link.href}
                        href={link.href}
                        target={link.external ? '_blank' : undefined}
                        rel={link.external ? 'noopener noreferrer' : undefined}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors"
                        style={{
                          backgroundColor: 'var(--card)',
                          borderColor: 'var(--hairline)',
                          color: 'var(--accent-text)',
                        }}
                      >
                        <span>{link.label}</span>
                        {link.external && <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />}
                      </a>
                    ))}
                  </div>
                )}
              </section>
            ))}
          </div>

          {/* Previous / Next Guide Pagination */}
          <nav
            aria-label="Guide pagination"
            className="mt-14 grid gap-4 border-t pt-8 sm:grid-cols-2"
            style={{borderColor: 'var(--hairline)'}}
          >
            {prevGuide ? (
              <a
                href={`/guides/${prevGuide.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/guides/${prevGuide.slug}`);
                }}
                className="flex min-h-[76px] flex-col justify-center rounded-2xl border p-4 transition-colors hover:border-[color:var(--accent-border)]"
                style={{
                  backgroundColor: 'rgba(var(--card-rgb), 0.8)',
                  borderColor: 'var(--hairline)',
                }}
              >
                <span
                  className="inline-flex items-center gap-1.5 text-xs font-medium"
                  style={{color: 'var(--text-muted)'}}
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Previous</span>
                </span>
                <span
                  className="mt-1 text-sm font-semibold"
                  style={{color: 'var(--text-primary)'}}
                >
                  {prevGuide.title}
                </span>
              </a>
            ) : (
              <div className="hidden sm:block" />
            )}

            {nextGuide && (
              <a
                href={`/guides/${nextGuide.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/guides/${nextGuide.slug}`);
                }}
                className="flex min-h-[76px] flex-col items-end justify-center rounded-2xl border p-4 text-right transition-colors hover:border-[color:var(--accent-border)]"
                style={{
                  backgroundColor: 'rgba(var(--card-rgb), 0.8)',
                  borderColor: 'var(--hairline)',
                }}
              >
                <span
                  className="inline-flex items-center gap-1.5 text-xs font-medium"
                  style={{color: 'var(--text-muted)'}}
                >
                  <span>Next</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span
                  className="mt-1 text-sm font-semibold"
                  style={{color: 'var(--text-primary)'}}
                >
                  {nextGuide.title}
                </span>
              </a>
            )}
          </nav>
        </article>

        {/* Sticky "On this page" section outline on xl+ */}
        <aside className="hidden xl:sticky xl:top-24 xl:block xl:w-[200px] xl:shrink-0">
          <p className="text-xs font-semibold" style={{color: 'var(--text-primary)'}}>
            On this page
          </p>
          <nav aria-label="On this page" className="mt-3 flex flex-col gap-1.5">
            {guide.sections.map((section) => {
              const active = activeSectionId === section.id;
              return (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => handleJump(section.id)}
                  className="rounded-lg px-2 py-1 text-left text-xs leading-snug transition-colors"
                  style={{
                    color: active ? 'var(--accent-text)' : 'var(--text-muted)',
                    backgroundColor: active ? 'var(--accent-tint)' : 'transparent',
                  }}
                >
                  {section.heading}
                </button>
              );
            })}
          </nav>
        </aside>
      </div>
    </div>
  );
}
