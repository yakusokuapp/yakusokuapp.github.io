import {useEffect, useState, type ReactNode} from 'react';
import {ArrowUpRight, ChevronDown, Download, ExternalLink, Package} from 'lucide-react';
import {API_RELEASES_URL, RELEASES_LIST_URL} from '../data/assets';

interface GitHubAsset {
  id: number;
  name: string;
  browser_download_url: string;
  size: number;
}

interface GitHubRelease {
  id: number;
  tag_name: string;
  name: string | null;
  html_url: string;
  published_at: string;
  body: string | null;
  prerelease: boolean;
  assets: GitHubAsset[];
}

function formatSizeMb(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '—';
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatReleaseDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

function isSafeHref(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Safely parses inline Markdown (links, inline code, bold, italic) into React nodes.
 * Zero dangerouslySetInnerHTML / raw HTML injection.
 */
function renderInlineMarkdown(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const tokenRegex = /(`[^`]+`|\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*\n]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let partIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `${keyPrefix}-${partIdx++}`;

    if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={key}
          className="rounded-md border px-1.5 py-0.5 font-mono text-[12.5px]"
          style={{
            backgroundColor: 'var(--code-bg)',
            borderColor: 'var(--hairline)',
            color: 'var(--text-primary)',
          }}
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith('[')) {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch && isSafeHref(linkMatch[2])) {
        nodes.push(
          <a
            key={key}
            href={linkMatch[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-current/40 underline-offset-4 transition-opacity hover:opacity-80"
            style={{color: 'var(--accent-text)'}}
          >
            {linkMatch[1]}
          </a>,
        );
      } else {
        nodes.push(token);
      }
    } else if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong key={key} className="font-semibold" style={{color: 'var(--text-primary)'}}>
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(
        <em key={key} className="italic">
          {token.slice(1, -1)}
        </em>,
      );
    } else {
      nodes.push(token);
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

/**
 * Safely parses block-level Markdown release notes into clean React elements.
 */
function SafeMarkdownBody({markdown, releaseId}: {markdown: string; releaseId: number}) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const elements: ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith('```')) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing fence
      elements.push(
        <pre
          key={`code-${releaseId}-${i}`}
          className="mt-3 overflow-x-auto rounded-xl border p-3.5 font-mono text-xs leading-relaxed"
          style={{
            backgroundColor: 'var(--code-bg)',
            borderColor: 'var(--hairline)',
            color: 'var(--text-primary)',
          }}
        >
          <code>{codeLines.join('\n')}</code>
        </pre>,
      );
      continue;
    }

    // Headings
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const content = renderInlineMarkdown(headingMatch[2], `h-${releaseId}-${i}`);
      if (level <= 2) {
        elements.push(
          <h3
            key={`h-${releaseId}-${i}`}
            className="mt-6 text-base font-semibold tracking-tight first:mt-0 sm:text-lg"
            style={{color: 'var(--text-primary)'}}
          >
            {content}
          </h3>,
        );
      } else {
        elements.push(
          <h4
            key={`h-${releaseId}-${i}`}
            className="mt-5 text-sm font-semibold first:mt-0"
            style={{color: 'var(--text-primary)'}}
          >
            {content}
          </h4>,
        );
      }
      i++;
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      elements.push(
        <hr
          key={`hr-${releaseId}-${i}`}
          className="my-5 border-t"
          style={{borderColor: 'var(--hairline)'}}
        />,
      );
      i++;
      continue;
    }

    // Unordered list
    if (/^[-*+]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*+]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*+]\s+/, ''));
        i++;
      }
      elements.push(
        <ul
          key={`ul-${releaseId}-${i}`}
          className="mt-2.5 space-y-2 pl-5 text-sm leading-relaxed sm:text-[15px]"
          style={{color: 'var(--text-secondary)'}}
        >
          {items.map((item, idx) => (
            <li key={idx} className="list-disc marker:text-[color:var(--accent-text)]">
              {renderInlineMarkdown(item, `li-${releaseId}-${i}-${idx}`)}
            </li>
          ))}
        </ul>,
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i++;
      }
      elements.push(
        <ol
          key={`ol-${releaseId}-${i}`}
          className="mt-2.5 list-decimal space-y-2 pl-5 text-sm leading-relaxed sm:text-[15px]"
          style={{color: 'var(--text-secondary)'}}
        >
          {items.map((item, idx) => (
            <li key={idx}>{renderInlineMarkdown(item, `oli-${releaseId}-${i}-${idx}`)}</li>
          ))}
        </ol>,
      );
      continue;
    }

    // Paragraph
    elements.push(
      <p
        key={`p-${releaseId}-${i}`}
        className="mt-3 text-sm leading-relaxed first:mt-0 sm:text-[15px]"
        style={{color: 'var(--text-secondary)'}}
      >
        {renderInlineMarkdown(trimmed, `p-${releaseId}-${i}`)}
      </p>,
    );
    i++;
  }

  return <div>{elements}</div>;
}

export function ChangelogsPage() {
  const [releases, setReleases] = useState<GitHubRelease[]>([]);
  const [status, setStatus] = useState<'loading' | 'live' | 'error'>('loading');
  const [openApkIds, setOpenApkIds] = useState<Record<number, boolean>>({});

  useEffect(() => {
    const controller = new AbortController();

    async function loadReleases() {
      try {
        const res = await fetch(API_RELEASES_URL, {
          signal: controller.signal,
          headers: {Accept: 'application/vnd.github+json'},
        });
        if (!res.ok) {
          throw new Error(`GitHub API returned ${res.status}`);
        }
        const data: unknown = await res.json();
        if (!Array.isArray(data)) {
          throw new Error('Unexpected releases response');
        }
        const parsed = data as GitHubRelease[];
        setReleases(parsed);
        if (parsed[0]) {
          setOpenApkIds({[parsed[0].id]: true});
        }
        setStatus('live');
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        setStatus('error');
      }
    }

    loadReleases();
    return () => controller.abort();
  }, []);

  const toggleDrawer = (id: number) => {
    setOpenApkIds((prev) => ({...prev, [id]: !prev[id]}));
  };

  return (
    <div className="mx-auto max-w-4xl px-5 pb-20 pt-24 sm:px-6 lg:pb-28 lg:pt-28">
      <header className="border-b pb-8" style={{borderColor: 'var(--hairline)'}}>
        <p className="text-xs font-medium" style={{color: 'var(--accent-text)'}}>
          Release History
        </p>
        <h1
          className="mt-2.5 text-[clamp(1.85rem,3.6vw,2.75rem)] font-semibold leading-[1.12] tracking-[-0.024em] text-balance"
          style={{color: 'var(--text-primary)'}}
        >
          Changelogs
        </h1>
        <p
          className="mt-3.5 max-w-2xl text-[15px] leading-[1.7] sm:text-base"
          style={{color: 'var(--text-secondary)'}}
        >
          Every Yakusoku beta release fetched live from GitHub Releases—including notes and direct
          APK downloads.
        </p>
        <a
          href={RELEASES_LIST_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium transition-opacity hover:opacity-80"
          style={{color: 'var(--accent-text)'}}
        >
          <span>View all releases on GitHub</span>
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </header>

      {/* Loading Skeleton */}
      {status === 'loading' && (
        <div className="mt-10 space-y-6" aria-busy="true" aria-label="Loading releases">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="animate-pulse rounded-[24px] border p-6 sm:p-7"
              style={{
                backgroundColor: 'rgba(var(--card-rgb), 0.72)',
                borderColor: 'var(--hairline)',
              }}
            >
              <div className="flex items-center gap-3">
                <div className="h-6 w-28 rounded-md" style={{backgroundColor: 'var(--elevated)'}} />
                <div className="h-4 w-32 rounded-md" style={{backgroundColor: 'var(--elevated)'}} />
              </div>
              <div className="mt-5 space-y-2.5">
                <div className="h-3.5 w-full rounded" style={{backgroundColor: 'var(--elevated)'}} />
                <div className="h-3.5 w-5/6 rounded" style={{backgroundColor: 'var(--elevated)'}} />
                <div className="h-3.5 w-2/3 rounded" style={{backgroundColor: 'var(--elevated)'}} />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Graceful Rate-Limit / Network Fallback */}
      {(status === 'error' || (status === 'live' && releases.length === 0)) && (
        <div
          className="mt-10 rounded-[24px] border p-7 text-center sm:p-10"
          style={{
            backgroundColor: 'rgba(var(--card-rgb), 0.8)',
            borderColor: 'var(--hairline)',
          }}
        >
          <p className="text-base font-semibold" style={{color: 'var(--text-primary)'}}>
            {status === 'error'
              ? 'Unable to load live release notes right now.'
              : 'No published releases found yet.'}
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed" style={{color: 'var(--text-secondary)'}}>
            GitHub’s public API may be rate-limited or temporarily unreachable. You can always read
            every changelog and download APKs directly on GitHub.
          </p>
          <a
            href={RELEASES_LIST_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-accent mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 text-sm font-semibold"
          >
            <span>Open GitHub Releases</span>
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      )}

      {/* Live Timeline */}
      {status === 'live' && releases.length > 0 && (
        <ol className="relative mt-10 space-y-8">
          <div
            aria-hidden="true"
            className="absolute bottom-4 left-[11px] top-4 hidden w-px sm:block"
            style={{backgroundColor: 'var(--hairline)'}}
          />

          {releases.map((rel, index) => {
            const isLatest = index === 0;
            const apkAssets = (rel.assets ?? []).filter((asset) =>
              asset.name.toLowerCase().endsWith('.apk'),
            );
            const drawerOpen = Boolean(openApkIds[rel.id]);

            return (
              <li key={rel.id} className="relative sm:pl-10">
                <span
                  aria-hidden="true"
                  className="absolute left-[5px] top-7 hidden h-[13px] w-[13px] rounded-full border-2 sm:block"
                  style={{
                    backgroundColor: isLatest ? 'var(--accent)' : 'var(--card)',
                    borderColor: isLatest ? 'var(--accent)' : 'var(--border-strong)',
                  }}
                />

                <article
                  className="overflow-hidden rounded-[24px] border p-6 backdrop-blur-xl sm:p-7"
                  style={{
                    backgroundColor: 'rgba(var(--card-rgb), 0.82)',
                    borderColor: isLatest ? 'var(--accent-border)' : 'var(--hairline)',
                  }}
                >
                  <div
                    className="flex flex-wrap items-center justify-between gap-3 border-b pb-5"
                    style={{borderColor: 'var(--hairline)'}}
                  >
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2
                        className="font-mono text-lg font-semibold tabular-nums sm:text-xl"
                        style={{color: 'var(--text-primary)'}}
                      >
                        {rel.tag_name}
                      </h2>
                      {isLatest && (
                        <span
                          className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
                          style={{
                            backgroundColor: 'var(--accent-tint)',
                            borderColor: 'var(--accent-border)',
                            color: 'var(--accent-text)',
                          }}
                        >
                          Latest
                        </span>
                      )}
                      {rel.name && rel.name !== rel.tag_name && (
                        <span className="text-sm" style={{color: 'var(--text-muted)'}}>
                          {rel.name}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-3 text-xs" style={{color: 'var(--text-muted)'}}>
                      <time dateTime={rel.published_at} className="tabular-nums">
                        {formatReleaseDate(rel.published_at)}
                      </time>
                      <span aria-hidden="true">·</span>
                      <a
                        href={rel.html_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium transition-opacity hover:opacity-80"
                        style={{color: 'var(--accent-text)'}}
                      >
                        <span>GitHub</span>
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </a>
                    </div>
                  </div>

                  {/* Release Notes Markdown (safely rendered React nodes) */}
                  <div className="mt-5">
                    {rel.body?.trim() ? (
                      <SafeMarkdownBody markdown={rel.body} releaseId={rel.id} />
                    ) : (
                      <p className="text-sm" style={{color: 'var(--text-muted)'}}>
                        No detailed release notes provided for this build.
                      </p>
                    )}
                  </div>

                  {/* Collapsible APK Downloads Drawer */}
                  {apkAssets.length > 0 && (
                    <div
                      className="mt-6 overflow-hidden rounded-2xl border"
                      style={{
                        backgroundColor: 'var(--code-bg)',
                        borderColor: 'var(--hairline)',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => toggleDrawer(rel.id)}
                        aria-expanded={drawerOpen}
                        aria-controls={`apks-${rel.id}`}
                        className="flex min-h-[48px] w-full items-center justify-between gap-3 px-4 text-left text-sm font-medium transition-colors"
                        style={{color: 'var(--text-primary)'}}
                      >
                        <span className="inline-flex items-center gap-2">
                          <Package
                            className="h-4 w-4 shrink-0"
                            style={{color: 'var(--accent-text)'}}
                            aria-hidden="true"
                          />
                          <span>APK Downloads</span>
                          <span className="text-xs tabular-nums" style={{color: 'var(--text-muted)'}}>
                            ({apkAssets.length})
                          </span>
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                            drawerOpen ? 'rotate-180' : ''
                          }`}
                          style={{color: 'var(--text-muted)'}}
                          aria-hidden="true"
                        />
                      </button>

                      {drawerOpen && (
                        <ul
                          id={`apks-${rel.id}`}
                          className="divide-y border-t"
                          style={{borderColor: 'var(--hairline)'}}
                        >
                          {apkAssets.map((asset) => (
                            <li
                              key={asset.id}
                              className="flex flex-col gap-2.5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                              style={{borderTopColor: 'var(--hairline)'}}
                            >
                              <div className="min-w-0">
                                <p
                                  className="truncate font-mono text-xs font-medium"
                                  style={{color: 'var(--text-primary)'}}
                                >
                                  {asset.name}
                                </p>
                                <p
                                  className="mt-0.5 text-xs tabular-nums"
                                  style={{color: 'var(--text-muted)'}}
                                >
                                  {formatSizeMb(asset.size)}
                                </p>
                              </div>
                              <a
                                href={asset.browser_download_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-4 text-xs font-semibold transition-colors hover:border-[color:var(--accent)]"
                                style={{
                                  backgroundColor: 'var(--card)',
                                  borderColor: 'var(--hairline)',
                                  color: 'var(--text-primary)',
                                }}
                              >
                                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Download</span>
                              </a>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </article>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
