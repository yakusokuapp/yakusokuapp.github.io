import {useEffect, useState, type ReactNode} from 'react';
import {ArrowUpRight, ChevronDown, Download, ExternalLink} from 'lucide-react';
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
 * Safely splits trailing punctuation from a bare auto-linked URL.
 */
function splitBareUrlTrailing(rawUrl: string): {url: string; trailing: string} {
  let url = rawUrl;
  let trailing = '';

  while (url.length > 0) {
    const last = url[url.length - 1];
    if (last === '.' || last === ',' || last === ';' || last === ':' || last === '!' || last === '?') {
      trailing = last + trailing;
      url = url.slice(0, -1);
      continue;
    }
    if (last === ')') {
      const openCount = (url.match(/\(/g) ?? []).length;
      const closeCount = (url.match(/\)/g) ?? []).length;
      if (closeCount > openCount) {
        trailing = last + trailing;
        url = url.slice(0, -1);
        continue;
      }
    }
    break;
  }

  return {url, trailing};
}

/**
 * Safely and recursively parses inline Markdown (inline code, links, bold, italic, bare URLs)
 * including nested constructs like **`index.pb`** and *[Aniyomi](https://...)*.
 * Zero dangerouslySetInnerHTML / raw HTML injection.
 */
function renderInlineMarkdown(
  text: string,
  keyPrefix: string,
  depth = 0,
  insideLink = false,
): ReactNode[] {
  if (!text || depth > 4) return text ? [text] : [];

  const nodes: ReactNode[] = [];
  // Order matters: inline code first, then links, then bold-italic, bold, italic, then bare URLs.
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
          className="rounded px-1.5 py-0.5 font-mono text-[length:var(--text-sm)]"
          style={{
            backgroundColor: 'var(--code-bg)',
            border: '1px solid var(--hairline)',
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
            className="underline decoration-current/40 underline-offset-4 transition-opacity duration-150 hover:opacity-80"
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
        <strong key={key} className="font-semibold" style={{color: 'var(--text-primary)'}}>
          <em className="italic">
            {renderInlineMarkdown(token.slice(3, -3), `${key}-bi`, depth + 1, insideLink)}
          </em>
        </strong>,
      );
    } else if (token.startsWith('**') && token.endsWith('**') && token.length >= 4) {
      nodes.push(
        <strong key={key} className="font-semibold" style={{color: 'var(--text-primary)'}}>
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
          nodes.push(
            <a
              key={key}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="break-all underline decoration-current/40 underline-offset-4 transition-opacity duration-150 hover:opacity-80"
              style={{color: 'var(--accent-text)'}}
            >
              {url}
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
          className="mt-4 overflow-x-auto rounded-xl p-4 font-mono text-[length:var(--text-sm)] leading-relaxed"
          style={{
            backgroundColor: 'var(--code-bg)',
            border: '1px solid var(--hairline)',
            color: 'var(--text-primary)',
          }}
        >
          <code>{codeLines.join('\n')}</code>
        </pre>,
      );
      continue;
    }

    // Blockquote (consecutive lines starting with >)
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
          className="mt-4 max-w-[65ch] border-l-2 py-1 pl-4 text-[length:var(--text-body)] leading-relaxed"
          style={{
            borderLeftColor: 'var(--accent-border)',
            color: 'var(--text-secondary)',
          }}
        >
          {renderInlineMarkdown(quoteText, `bq-${releaseId}-${i}`)}
        </blockquote>,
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
            className="mt-7 text-lg font-semibold tracking-[-0.015em] first:mt-0"
            style={{color: 'var(--text-primary)'}}
          >
            {content}
          </h3>,
        );
      } else {
        elements.push(
          <h4
            key={`h-${releaseId}-${i}`}
            className="mt-5 text-[length:var(--text-body)] font-semibold first:mt-0"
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
          className="my-6 border-t"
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
          className="mt-3 max-w-[65ch] space-y-2 pl-5 text-[length:var(--text-body)] leading-relaxed"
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
          className="mt-3 max-w-[65ch] list-decimal space-y-2 pl-5 text-[length:var(--text-body)] leading-relaxed"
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
        className="mt-3.5 max-w-[65ch] text-[length:var(--text-body)] leading-relaxed first:mt-0"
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
    <div className="mx-auto max-w-4xl px-5 pb-20 pt-24 sm:px-6 lg:pb-28 lg:pt-24">
      <header className="border-b pb-7" style={{borderColor: 'var(--hairline)'}}>
        <h1
          className="text-[clamp(1.85rem,3.4vw,2.6rem)] font-bold leading-[1.08] tracking-[-0.028em] text-balance"
          style={{color: 'var(--text-primary)'}}
        >
          Changelogs
        </h1>
        <p
          className="mt-3 max-w-[65ch] text-[length:var(--text-body)] leading-relaxed"
          style={{color: 'var(--text-secondary)'}}
        >
          Every Yakusoku beta release fetched live from GitHub Releases with full notes and direct
          APK downloads.
        </p>
        <a
          href={RELEASES_LIST_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex min-h-[44px] items-center gap-1 text-[length:var(--text-sm)] font-semibold underline decoration-current/30 underline-offset-4 transition-opacity duration-150 hover:opacity-80 md:min-h-0"
          style={{color: 'var(--accent-text)'}}
        >
          <span>View all releases on GitHub</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </header>

      {/* Static Loading Placeholder */}
      {status === 'loading' && (
        <div
          className="mt-8 divide-y border-b"
          style={{borderColor: 'var(--hairline)'}}
          aria-busy="true"
          aria-label="Loading releases"
        >
          {[0, 1, 2].map((idx) => (
            <div key={idx} className="py-8">
              <div className="h-6 w-36 rounded" style={{backgroundColor: 'var(--elevated)'}} />
              <div className="mt-5 space-y-2.5 max-w-[65ch]">
                <div className="h-4 w-full rounded" style={{backgroundColor: 'var(--elevated)'}} />
                <div className="h-4 w-5/6 rounded" style={{backgroundColor: 'var(--elevated)'}} />
                <div className="h-4 w-2/3 rounded" style={{backgroundColor: 'var(--elevated)'}} />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Rate-Limit / Network Fallback */}
      {(status === 'error' || (status === 'live' && releases.length === 0)) && (
        <div
          className="mt-10 border-b pb-12"
          style={{borderColor: 'var(--hairline)'}}
        >
          <p className="text-[length:var(--text-body)] font-semibold" style={{color: 'var(--text-primary)'}}>
            {status === 'error'
              ? 'Unable to load live release notes right now.'
              : 'No published releases found yet.'}
          </p>
          <p
            className="mt-2 max-w-[60ch] text-[length:var(--text-body)] leading-relaxed"
            style={{color: 'var(--text-secondary)'}}
          >
            GitHub’s public API may be rate-limited or temporarily unreachable. You can always read
            every changelog and download APKs directly on GitHub.
          </p>
          <a
            href={RELEASES_LIST_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-accent mt-6 inline-flex min-h-[46px] items-center gap-2 rounded-full px-6 text-[length:var(--text-sm)] font-semibold"
          >
            <span>Open GitHub Releases</span>
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      )}

      {/* Live Releases List */}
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
                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                      <h2
                        className="text-xl font-bold tabular-nums tracking-[-0.02em] sm:text-2xl"
                        style={{color: 'var(--text-primary)'}}
                      >
                        {rel.tag_name}
                      </h2>
                      {isLatest && (
                        <span
                          className="text-[length:var(--text-sm)] font-semibold"
                          style={{color: 'var(--accent-text)'}}
                        >
                          · Latest
                        </span>
                      )}
                      {rel.name && rel.name !== rel.tag_name && (
                        <span className="text-[length:var(--text-sm)]" style={{color: 'var(--text-muted)'}}>
                          {rel.name}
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
                        className="inline-flex items-center gap-1 font-medium transition-opacity duration-150 hover:opacity-80"
                        style={{color: 'var(--accent-text)'}}
                      >
                        <span>GitHub</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>

                  {/* Release Notes Markdown */}
                  <div className="mt-5">
                    {rel.body?.trim() ? (
                      <SafeMarkdownBody markdown={rel.body} releaseId={rel.id} />
                    ) : (
                      <p className="text-[length:var(--text-body)]" style={{color: 'var(--text-muted)'}}>
                        No detailed release notes provided for this build.
                      </p>
                    )}
                  </div>

                  {/* Collapsible APK Downloads */}
                  {apkAssets.length > 0 && (
                    <div
                      className="mt-7 rounded-xl px-4 py-1"
                      style={{
                        backgroundColor: 'var(--code-bg)',
                        border: '1px solid var(--hairline)',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => toggleDrawer(rel.id)}
                        aria-expanded={drawerOpen}
                        aria-controls={`apks-${rel.id}`}
                        className="flex min-h-[48px] w-full items-center justify-between gap-3 text-left text-[length:var(--text-sm)] font-semibold"
                        style={{color: 'var(--text-primary)'}}
                      >
                        <span>
                          APK Downloads{' '}
                          <span className="font-normal tabular-nums" style={{color: 'var(--text-muted)'}}>
                            ({apkAssets.length})
                          </span>
                        </span>
                        <ChevronDown
                          className="h-4 w-4 shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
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
                          className="divide-y border-t"
                          style={{borderColor: 'var(--hairline)'}}
                        >
                          {apkAssets.map((asset) => (
                            <li
                              key={asset.id}
                              className="flex flex-col gap-2.5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                              style={{borderTopColor: 'var(--hairline)'}}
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
                                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-4 text-[length:var(--text-sm)] font-semibold transition-[border-color,color] duration-150 hover:border-[color:var(--accent)]"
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
