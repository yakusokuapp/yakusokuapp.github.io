import {useEffect, useState, type ReactNode} from 'react';
import {ArrowUpRight, ChevronDown, Download, ExternalLink} from 'lucide-react';
import {API_RELEASES_URL, RELEASES_LIST_URL} from '../data/assets';
import {formatBareUrlLabel, isSafeHref, splitBareUrlTrailing} from '../lib/markdownUtils';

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
  if (!Number.isFinite(bytes) || bytes <= 0) return 'Unknown size';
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

/**
 * Safely and recursively parses inline Markdown (inline code, links, bold, italic, bare URLs)
 * including nested constructs like **`index.pb`** and *[Aniyomi](https://...)*.
 */
function renderInlineMarkdown(
  text: string,
  keyPrefix: string,
  depth = 0,
  insideLink = false,
): ReactNode[] {
  if (!text || depth > 4) return text ? [text] : [];

  const nodes: ReactNode[] = [];
  const tokenRegex =
    /(`[^`]+`|\[(?:[^\]\\]|\\.)+\]\(https?:\/\/[^\s)]+\)|\*\*\*(?:(?!\*\*\*).)+\*\*\*|\*\*(?:(?!\*\*).)+\*\*|\*(?!\s)(?:[^*\n]|(?<=\S)\*(?=\S))*?(?<!\s)\*|https?:\/\/[^\s<>]+)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let partIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `${keyPrefix}-${partIdx++}`;

    if (token.startsWith('`') && token.endsWith('`') && token.length >= 2) {
      nodes.push(
        <code
          key={key}
          className="rounded-[6px] px-1.5 py-0.5 font-mono text-[length:var(--text-sm)]"
          style={{
            backgroundColor: 'var(--code-bg)',
            color: 'var(--text-primary)',
          }}
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith('[')) {
      const linkMatch = token.match(/^\[((?:[^\]\\]|\\.)+)\]\((https?:\/\/[^\s)]+)\)$/);
      if (linkMatch && isSafeHref(linkMatch[2]) && !insideLink) {
        nodes.push(
          <a
            key={key}
            href={linkMatch[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="break-words underline decoration-current/40 underline-offset-4 transition-opacity duration-150 hover:opacity-75"
            style={{color: 'var(--accent-text)'}}
          >
            {renderInlineMarkdown(linkMatch[1], `${key}-a`, depth + 1, true)}
          </a>,
        );
      } else {
        nodes.push(token);
      }
    } else if (token.startsWith('***') && token.endsWith('***') && token.length >= 6) {
      nodes.push(
        <strong key={key} className="font-bold" style={{color: 'var(--text-primary)'}}>
          <em className="italic">
            {renderInlineMarkdown(token.slice(3, -3), `${key}-bi`, depth + 1, insideLink)}
          </em>
        </strong>,
      );
    } else if (token.startsWith('**') && token.endsWith('**') && token.length >= 4) {
      nodes.push(
        <strong key={key} className="font-bold" style={{color: 'var(--text-primary)'}}>
          {renderInlineMarkdown(token.slice(2, -2), `${key}-b`, depth + 1, insideLink)}
        </strong>,
      );
    } else if (token.startsWith('*') && token.endsWith('*') && token.length >= 2) {
      nodes.push(
        <em key={key} className="italic">
          {renderInlineMarkdown(token.slice(1, -1), `${key}-i`, depth + 1, insideLink)}
        </em>,
      );
    } else if (token.startsWith('http://') || token.startsWith('https://')) {
      if (insideLink) {
        nodes.push(token);
      } else {
        const {url, trailing} = splitBareUrlTrailing(token);
        if (isSafeHref(url)) {
          const formatted = formatBareUrlLabel(url);
          nodes.push(
            <a
              key={key}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className={`${
                formatted.isCompare ? 'whitespace-nowrap' : 'break-words'
              } underline decoration-current/40 underline-offset-4 transition-opacity duration-150 hover:opacity-75`}
              style={{color: 'var(--accent-text)'}}
            >
              {formatted.label}
            </a>,
          );
          if (trailing) nodes.push(trailing);
        } else {
          nodes.push(token);
        }
      }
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
 * Safely parses block-level Markdown release notes with clear Bricolage Grotesque ### subheadings.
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
      i++;
      elements.push(
        <pre
          key={`code-${releaseId}-${i}`}
          className="mt-4 overflow-x-auto rounded-[16px] border p-4 font-mono text-[length:var(--text-sm)] leading-relaxed"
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

    // Blockquote
    if (/^>\s?/.test(trimmed)) {
      const quoteLines: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i].trim())) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      const quoteText = quoteLines.filter(Boolean).join(' ');
      elements.push(
        <blockquote
          key={`bq-${releaseId}-${i}`}
          className="mt-5 max-w-[65ch] rounded-[16px] border px-5 py-3.5 text-[length:var(--text-body)] italic leading-relaxed"
          style={{
            backgroundColor: 'var(--surface-elevated)',
            borderColor: 'var(--hairline)',
            color: 'var(--text-primary)',
          }}
        >
          {renderInlineMarkdown(quoteText, `bq-${releaseId}-${i}`)}
        </blockquote>,
      );
      continue;
    }

    // Headings with unmistakable Bricolage Grotesque hierarchy
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const content = renderInlineMarkdown(headingMatch[2], `h-${releaseId}-${i}`);
      if (level <= 2) {
        elements.push(
          <h3
            key={`h-${releaseId}-${i}`}
            className="font-display mt-8 text-[1.4rem] font-extrabold leading-tight tracking-[-0.025em] first:mt-0"
            style={{color: '#111318'}}
          >
            {content}
          </h3>,
        );
      } else if (level === 3) {
        elements.push(
          <h3
            key={`h-${releaseId}-${i}`}
            className="font-display mt-8 text-[1.25rem] font-extrabold leading-snug tracking-[-0.025em] first:mt-0"
            style={{color: '#111318'}}
          >
            {content}
          </h3>,
        );
      } else {
        elements.push(
          <h4
            key={`h-${releaseId}-${i}`}
            className="font-display mt-6 text-[length:var(--text-body)] font-extrabold tracking-[-0.015em] first:mt-0"
            style={{color: '#111318'}}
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
          className="my-6 border-t"
          style={{borderTopColor: 'var(--hairline)'}}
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
          className="mt-3 max-w-[65ch] space-y-2 pl-5 text-[length:var(--text-body)] leading-relaxed"
          style={{color: 'var(--text-muted)'}}
        >
          {items.map((item, idx) => (
            <li key={idx} className="list-disc marker:text-[#8F6B24]">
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
          className="mt-3 max-w-[65ch] list-decimal space-y-2 pl-5 text-[length:var(--text-body)] leading-relaxed"
          style={{color: 'var(--text-muted)'}}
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
        className="mt-3.5 max-w-[65ch] text-[length:var(--text-body)] leading-relaxed first:mt-0"
        style={{color: 'var(--text-muted)'}}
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
    window.scrollTo({top: 0, behavior: 'instant' as ScrollBehavior});
  }, []);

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
    <section className="band-alabaster min-h-[calc(100vh-4rem)] w-full">
      <div className="mx-auto max-w-4xl px-5 pb-20 pt-24 sm:px-6 lg:pb-24 lg:pt-24">
        <header className="border-b pb-7" style={{borderBottomColor: 'var(--hairline)'}}>
          <h1
            className="font-display font-extrabold leading-[1.06] tracking-[-0.035em]"
            style={{fontSize: 'var(--text-heading)', color: 'var(--text-primary)'}}
          >
            Changelogs
          </h1>
          <p
            className="mt-3 max-w-[65ch] text-[length:var(--text-body)] leading-relaxed"
            style={{color: 'var(--text-muted)'}}
          >
            Release notes fetched directly from GitHub Releases with matching APK builds for each
            version.
          </p>
          <a
            href={RELEASES_LIST_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex min-h-[44px] items-center gap-1 text-[length:var(--text-sm)] font-semibold underline decoration-current/35 underline-offset-4 transition-opacity duration-150 hover:opacity-75 md:min-h-0"
            style={{color: 'var(--accent-text)'}}
          >
            <span>Open all releases on GitHub</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </header>

        {/* Loading state */}
        {status === 'loading' && (
          <div
            className="divide-y border-b"
            style={{borderColor: 'var(--hairline)'}}
            aria-busy="true"
            aria-label="Loading releases"
          >
            {[0, 1, 2].map((idx) => (
              <div key={idx} className="py-10">
                <div className="h-7 w-40" style={{backgroundColor: 'var(--surface-elevated)'}} />
                <div className="mt-5 max-w-[65ch] space-y-2.5">
                  <div className="h-4 w-full" style={{backgroundColor: 'var(--surface-elevated)'}} />
                  <div className="h-4 w-5/6" style={{backgroundColor: 'var(--surface-elevated)'}} />
                  <div className="h-4 w-2/3" style={{backgroundColor: 'var(--surface-elevated)'}} />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Rate-limit / error fallback */}
        {(status === 'error' || (status === 'live' && releases.length === 0)) && (
          <div className="border-b py-12" style={{borderBottomColor: 'var(--hairline)'}}>
            <p className="text-[length:var(--text-body)] font-bold" style={{color: 'var(--text-primary)'}}>
              {status === 'error'
                ? 'Unable to load live release notes right now.'
                : 'No published releases found yet.'}
            </p>
            <p
              className="mt-2 max-w-[60ch] text-[length:var(--text-body)] leading-relaxed"
              style={{color: 'var(--text-muted)'}}
            >
              GitHub may be rate-limiting public API requests or temporarily unreachable. Read
              every changelog and grab APK assets directly on GitHub Releases.
            </p>
            <a
              href={RELEASES_LIST_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="poster-btn mt-6 inline-flex min-h-[46px] items-center gap-2 px-6 text-[length:var(--text-sm)] font-semibold"
            >
              <span>Open GitHub Releases</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        )}

        {/* Live Releases Feed */}
        {status === 'live' && releases.length > 0 && (
          <ol className="divide-y border-b" style={{borderColor: 'var(--hairline)'}}>
            {releases.map((rel, index) => {
              const isLatest = index === 0;
              const apkAssets = (rel.assets ?? []).filter((asset) =>
                asset.name.toLowerCase().endsWith('.apk'),
              );
              const drawerOpen = Boolean(openApkIds[rel.id]);

              return (
                <li key={rel.id} className="py-10">
                  <article>
                    <div className="flex flex-wrap items-baseline justify-between gap-3">
                      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <h2
                          className="font-display font-extrabold tabular-nums leading-tight tracking-[-0.03em]"
                          style={{
                            fontSize: 'var(--text-heading)',
                            color: '#8F6B24',
                          }}
                        >
                          {rel.tag_name}
                        </h2>
                        {isLatest && (
                          <span
                            className="text-[length:var(--text-sm)] font-semibold"
                            style={{color: 'var(--text-primary)'}}
                          >
                            Latest release
                          </span>
                        )}
                      </div>

                      <div
                        className="flex items-center gap-2.5 text-[length:var(--text-sm)]"
                        style={{color: 'var(--text-muted)'}}
                      >
                        <time dateTime={rel.published_at} className="tabular-nums">
                          {formatReleaseDate(rel.published_at)}
                        </time>
                        <span aria-hidden="true">·</span>
                        <a
                          href={rel.html_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold transition-opacity duration-150 hover:opacity-75"
                          style={{color: 'var(--text-primary)'}}
                        >
                          <span>GitHub</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    </div>

                    {/* Release notes */}
                    <div className="mt-6">
                      {rel.body?.trim() ? (
                        <SafeMarkdownBody markdown={rel.body} releaseId={rel.id} />
                      ) : (
                        <p className="text-[length:var(--text-body)]" style={{color: 'var(--text-muted)'}}>
                          No detailed release notes provided for this build.
                        </p>
                      )}
                    </div>

                    {/* Collapsible APK Downloads Drawer */}
                    {apkAssets.length > 0 && (
                      <div
                        className="mt-8 overflow-hidden rounded-[16px] border"
                        style={{
                          backgroundColor: 'var(--surface-elevated)',
                          borderColor: 'var(--hairline)',
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => toggleDrawer(rel.id)}
                          aria-expanded={drawerOpen}
                          aria-controls={`apks-${rel.id}`}
                          className="flex min-h-[52px] w-full items-center justify-between gap-3 px-4 py-3 text-left text-[length:var(--text-sm)] font-bold transition-opacity duration-150 hover:opacity-80"
                          style={{color: 'var(--text-primary)'}}
                        >
                          <span>
                            APK Downloads{' '}
                            <span
                              className="font-normal tabular-nums"
                              style={{color: 'var(--text-muted)'}}
                            >
                              ({apkAssets.length})
                            </span>
                          </span>
                          <ChevronDown
                            className="h-4 w-4 shrink-0 transition-transform duration-180 ease-[cubic-bezier(0.22,1,0.36,1)]"
                            style={{
                              color: 'var(--text-muted)',
                              transform: drawerOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                            }}
                            aria-hidden="true"
                          />
                        </button>

                        {drawerOpen && (
                          <ul
                            id={`apks-${rel.id}`}
                            className="divide-y border-t px-4"
                            style={{
                              backgroundColor: 'var(--surface-bg)',
                              borderColor: 'var(--hairline)',
                            }}
                          >
                            {apkAssets.map((asset) => (
                              <li
                                key={asset.id}
                                className="flex flex-col gap-2.5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                              >
                                <div className="min-w-0">
                                  <p
                                    className="truncate font-mono text-[length:var(--text-sm)] font-medium"
                                    style={{color: 'var(--text-primary)'}}
                                  >
                                    {asset.name}
                                  </p>
                                  <p
                                    className="mt-0.5 text-[length:var(--text-sm)] tabular-nums"
                                    style={{color: 'var(--text-muted)'}}
                                  >
                                    {formatSizeMb(asset.size)}
                                  </p>
                                </div>
                                <a
                                  href={asset.browser_download_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-4 text-[length:var(--text-sm)] font-semibold transition-[background-color,color,border-color] duration-150 hover:bg-[#111318] hover:text-[#F5F3EE]"
                                  style={{
                                    borderColor: 'var(--hairline-strong)',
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
    </section>
  );
}
