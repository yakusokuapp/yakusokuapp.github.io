import {useEffect, useMemo, useRef, useState} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Menu,
  Search,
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
      className="mt-5 overflow-hidden rounded-[16px] border"
      style={{
        backgroundColor: 'var(--code-bg)',
        borderColor: 'var(--hairline)',
      }}
    >
      <div
        className="flex items-center justify-between gap-3 border-b px-4 py-2"
        style={{borderBottomColor: 'var(--hairline)'}}
      >
        <span className="truncate text-[length:var(--text-sm)] font-medium" style={{color: 'var(--text-muted)'}}>
          {label}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-live="polite"
          className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-[length:var(--text-sm)] font-semibold transition-[background-color,color] duration-180"
          style={
            copied
              ? {backgroundColor: '#8F6B24', color: '#FAF9F6'}
              : {backgroundColor: '#111318', color: '#F5F3EE'}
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
          className="font-mono text-[length:var(--text-sm)] leading-relaxed"
          style={{color: 'var(--text-primary)'}}
        >
          {code}
        </code>
      </div>
    </div>
  );
}

function CalloutBox({callout}: {callout: GuideCallout}) {
  const label =
    callout.kind === 'privacy' ? 'Privacy' : callout.kind === 'beta' ? 'Beta note' : 'Tip';

  return (
    <aside
      className="mt-6 max-w-[65ch] rounded-[16px] border px-5 py-4"
      style={{
        backgroundColor: 'var(--surface-elevated)',
        borderColor: 'var(--hairline)',
      }}
    >
      <p className="text-[length:var(--text-sm)] font-bold" style={{color: 'var(--accent-text)'}}>
        {label} · {callout.title}
      </p>
      <p
        className="mt-1.5 text-[length:var(--text-body)] leading-relaxed"
        style={{color: 'var(--text-primary)'}}
      >
        {callout.body}
      </p>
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

  // Instant scroll reset on every guide navigation
  useEffect(() => {
    window.scrollTo({top: 0, behavior: 'instant' as ScrollBehavior});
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

  // Scroll-spy for right-hand "On this page" TOC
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
      {rootMargin: '-88px 0px -65% 0px', threshold: 0},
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

  const handleGuideLink = (targetSlug: string) => {
    setDrawerOpen(false);
    window.scrollTo({top: 0, behavior: 'instant' as ScrollBehavior});
    onNavigate(`/guides/${targetSlug}`);
  };

  const sidebarContent = (
    <div className="flex flex-col gap-5">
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
          placeholder="Search guides"
          className="min-h-[44px] w-full rounded-[12px] border pl-9 pr-3 text-[length:var(--text-sm)] outline-none transition-[border-color,background-color] duration-150 focus:border-[#8F6B24]"
          style={{
            backgroundColor: 'var(--surface-elevated)',
            borderColor: 'var(--hairline)',
            color: 'var(--text-primary)',
          }}
        />
      </label>

      <nav aria-label="Guide topics" className="flex flex-col">
        {filteredGuides.length === 0 ? (
          <p className="py-3 text-[length:var(--text-sm)] leading-relaxed" style={{color: 'var(--text-muted)'}}>
            No guides matched "{query}". Try APK, YTIE, backup, or Protobuf.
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
                  handleGuideLink(item.slug);
                }}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-[52px] flex-col justify-center px-2.5 py-2.5 transition-[background-color,color] duration-150 ${
                  active
                    ? 'rounded-[10px]'
                    : 'border-b hover:rounded-[10px] hover:border-b-transparent hover:bg-[#EAE7DF]'
                }`}
                style={{
                  borderBottomColor: active ? undefined : 'var(--hairline)',
                  backgroundColor: active ? 'var(--surface-elevated)' : undefined,
                }}
              >
                <span className="flex items-center justify-between gap-2">
                  <span
                    className="text-[length:var(--text-sm)] font-bold leading-snug"
                    style={{color: active ? 'var(--accent-text)' : 'var(--text-primary)'}}
                  >
                    {item.shortTitle}
                  </span>
                  {active && (
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 shrink-0 rounded-full bg-[#8F6B24]"
                    />
                  )}
                </span>
                <span className="mt-0.5 text-[length:var(--text-sm)]" style={{color: 'var(--text-muted)'}}>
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
    <section className="band-alabaster min-h-[calc(100vh-4rem)] w-full">
      <div className="mx-auto max-w-6xl px-5 pb-20 pt-24 sm:px-6 lg:pb-24 lg:pt-24">
        {/* Mobile / Tablet Drawer Trigger */}
        <div
          className="mb-6 flex items-center justify-between gap-3 border-b pb-4 lg:hidden"
          style={{borderBottomColor: 'var(--hairline)'}}
        >
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-expanded={drawerOpen}
            aria-controls="guides-mobile-drawer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 text-[length:var(--text-sm)] font-semibold transition-colors duration-150 hover:bg-[#EAE7DF]"
            style={{
              borderColor: 'var(--hairline-strong)',
              color: 'var(--text-primary)',
            }}
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
            <span>Browse guides</span>
          </button>
          <span className="truncate text-[length:var(--text-sm)]" style={{color: 'var(--text-muted)'}}>
            {guide.category} · {guide.readTime}
          </span>
        </div>

        {/* Mobile / Tablet Drawer */}
        {drawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Guides navigation">
            <button
              type="button"
              aria-label="Close guides drawer"
              onClick={() => setDrawerOpen(false)}
              className="absolute inset-0 bg-black/50"
            />
            <aside
              id="guides-mobile-drawer"
              className="band-alabaster relative flex h-full w-[min(320px,86vw)] flex-col overflow-y-auto border-r p-5"
              style={{borderRightColor: 'var(--hairline)'}}
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="font-display text-[length:var(--text-body)] font-extrabold">
                  Guides
                </span>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close guides navigation"
                  className="inline-flex h-11 w-11 items-center justify-center"
                  style={{color: 'var(--text-primary)'}}
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
              {sidebarContent}
            </aside>
          </div>
        )}

        {/* Immediate 3-Column Documentation Layout (zero marketing hero banner) */}
        <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:gap-10">
          {/* Left sticky search + 6-guide index */}
          <aside
            className="hidden lg:sticky lg:top-24 lg:block lg:w-[228px] lg:shrink-0 lg:border-r lg:pr-6"
            style={{borderRightColor: 'var(--hairline)'}}
          >
            {sidebarContent}
          </aside>

          {/* Center prose column (<= 65ch) */}
          <article className="min-w-0 flex-1">
            <header className="border-b pb-7" style={{borderBottomColor: 'var(--hairline)'}}>
              <h1
                className="font-display max-w-[24ch] font-extrabold leading-[1.05] tracking-[-0.035em] text-balance"
                style={{fontSize: 'var(--text-heading)', color: 'var(--text-primary)'}}
              >
                {guide.title}
              </h1>
              <p
                className="mt-3.5 max-w-[65ch] text-[length:var(--text-body)] leading-relaxed"
                style={{color: 'var(--text-muted)'}}
              >
                {guide.summary}
              </p>
              <p className="mt-3 text-[length:var(--text-sm)]" style={{color: 'var(--text-muted)'}}>
                {guide.category} · {guide.readTime}
              </p>
            </header>

            <div className="mt-10 space-y-12">
              {guide.sections.map((section) => (
                <section key={section.id} id={section.id} className="scroll-mt-24">
                  <h2
                    className="font-display text-[length:var(--text-heading)] font-extrabold leading-[1.1] tracking-[-0.03em]"
                    style={{color: 'var(--text-primary)'}}
                  >
                    {section.heading}
                  </h2>

                  {section.paragraphs?.map((text, idx) => (
                    <p
                      key={idx}
                      className="mt-3.5 max-w-[65ch] text-[length:var(--text-body)] leading-[1.7]"
                      style={{color: 'var(--text-muted)'}}
                    >
                      {text}
                    </p>
                  ))}

                  {section.steps && section.steps.length > 0 && (
                    <ol
                      className="mt-5 max-w-[65ch] divide-y border-b border-t"
                      style={{borderColor: 'var(--hairline)'}}
                    >
                      {section.steps.map((step, idx) => (
                        <li key={step.title} className="flex gap-4 py-4">
                          <span
                            className="w-5 shrink-0 pt-0.5 text-[length:var(--text-body)] font-bold tabular-nums"
                            style={{color: '#8F6B24'}}
                          >
                            {idx + 1}.
                          </span>
                          <div className="min-w-0">
                            <h3
                              className="text-[length:var(--text-body)] font-bold"
                              style={{color: 'var(--text-primary)'}}
                            >
                              {step.title}
                            </h3>
                            <p
                              className="mt-1 text-[length:var(--text-body)] leading-relaxed"
                              style={{color: 'var(--text-muted)'}}
                            >
                              {step.body}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ol>
                  )}

                  {section.bullets && section.bullets.length > 0 && (
                    <ul
                      className="mt-4 max-w-[65ch] space-y-2.5 pl-5 text-[length:var(--text-body)] leading-[1.65]"
                      style={{color: 'var(--text-muted)'}}
                    >
                      {section.bullets.map((bullet, idx) => (
                        <li key={idx} className="list-disc marker:text-[#8F6B24]">
                          {bullet}
                        </li>
                      ))}
                    </ul>
                  )}

                  {section.table && (
                    <div
                      className="mt-6 overflow-x-auto border-b border-t"
                      style={{borderColor: 'var(--hairline)'}}
                    >
                      <table className="w-full min-w-[460px] border-collapse text-left">
                        <thead>
                          <tr
                            className="border-b"
                            style={{borderBottomColor: 'var(--hairline-strong)'}}
                          >
                            {section.table.headers.map((header) => (
                              <th
                                key={header}
                                scope="col"
                                className="whitespace-nowrap py-3 pr-6 text-[length:var(--text-sm)] font-semibold"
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
                                  className={`py-3.5 pr-6 align-top leading-relaxed ${
                                    cIdx === 0
                                      ? 'whitespace-nowrap font-mono text-[length:var(--text-sm)] font-semibold'
                                      : 'text-[length:var(--text-body)]'
                                  }`}
                                  style={{
                                    color:
                                      cIdx === 0 ? 'var(--text-primary)' : 'var(--text-muted)',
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
                    <CopyableCodeBlock
                      label={section.codeBlock.label}
                      code={section.codeBlock.code}
                    />
                  )}

                  {section.callout && <CalloutBox callout={section.callout} />}

                  {section.links && section.links.length > 0 && (
                    <div className="mt-5 flex flex-wrap gap-5">
                      {section.links.map((link) => (
                        <a
                          key={link.href}
                          href={link.href}
                          target={link.external ? '_blank' : undefined}
                          rel={link.external ? 'noopener noreferrer' : undefined}
                          className="inline-flex min-h-[44px] items-center gap-1 text-[length:var(--text-sm)] font-semibold underline decoration-current/35 underline-offset-4 transition-opacity duration-150 hover:opacity-75"
                          style={{color: 'var(--accent-text)'}}
                        >
                          <span>{link.label}</span>
                          {link.external && (
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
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
              className="mt-14 grid gap-6 border-t pt-8 sm:grid-cols-2"
              style={{borderTopColor: 'var(--hairline)'}}
            >
              {prevGuide ? (
                <a
                  href={`/guides/${prevGuide.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleGuideLink(prevGuide.slug);
                  }}
                  className="flex min-h-[56px] flex-col justify-center transition-opacity duration-150 hover:opacity-75"
                >
                  <span
                    className="inline-flex items-center gap-1.5 text-[length:var(--text-sm)] font-medium"
                    style={{color: 'var(--text-muted)'}}
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Previous</span>
                  </span>
                  <span
                    className="mt-1 text-[length:var(--text-body)] font-bold"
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
                    handleGuideLink(nextGuide.slug);
                  }}
                  className="flex min-h-[56px] flex-col items-start justify-center transition-opacity duration-150 hover:opacity-75 sm:items-end sm:text-right"
                >
                  <span
                    className="inline-flex items-center gap-1.5 text-[length:var(--text-sm)] font-medium"
                    style={{color: 'var(--text-muted)'}}
                  >
                    <span>Next</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span
                    className="mt-1 text-[length:var(--text-body)] font-bold"
                    style={{color: 'var(--text-primary)'}}
                  >
                    {nextGuide.title}
                  </span>
                </a>
              )}
            </nav>
          </article>

          {/* Right sticky "On this page" TOC with scroll-spy */}
          <aside className="hidden xl:sticky xl:top-24 xl:block xl:w-[172px] xl:shrink-0">
            <p
              className="text-[length:var(--text-sm)] font-bold"
              style={{color: 'var(--text-primary)'}}
            >
              On this page
            </p>
            <nav aria-label="On this page" className="mt-3 flex flex-col gap-2.5">
              {guide.sections.map((section) => {
                const active = activeSectionId === section.id;
                return (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => handleJump(section.id)}
                    className="text-left text-[length:var(--text-sm)] leading-snug transition-colors duration-150"
                    style={{
                      color: active ? 'var(--accent-text)' : 'var(--text-muted)',
                      fontWeight: active ? 700 : 400,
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
    </section>
  );
}
