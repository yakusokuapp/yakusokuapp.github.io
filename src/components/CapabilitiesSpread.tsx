import {ArrowUpRight} from 'lucide-react';

interface CapabilitiesSpreadProps {
  onNavigate: (to: string) => void;
}

export function CapabilitiesSpread({onNavigate}: CapabilitiesSpreadProps) {
  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    onNavigate(href);
  };

  return (
    <section
      id="capabilities"
      aria-labelledby="capabilities-heading"
      className="band-slate w-full"
    >
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-6 lg:py-16">
        <div
          aria-hidden="true"
          className="mb-5 h-[2px] w-10"
          style={{backgroundColor: 'var(--gold)'}}
        />
        <h2 id="capabilities-heading" className="poster-heading max-w-2xl">
          Built for readers and viewers who prefer owning their library.
        </h2>

        {/* Asymmetric editorial spread divided strictly by crisp 1px hairlines */}
        <div
          className="mt-8 grid border-t lg:grid-cols-12"
          style={{borderTopColor: 'var(--hairline)'}}
        >
          {/* Lead column: On-device taste intelligence (YTIE) */}
          <article
            className="flex flex-col justify-between border-b py-7 lg:col-span-7 lg:border-r lg:py-8 lg:pr-10"
            style={{borderColor: 'var(--hairline)'}}
          >
            <div className="max-w-[60ch]">
              <h3
                className="font-display text-[length:var(--text-body)] font-extrabold tracking-[-0.015em]"
                style={{color: 'var(--text-primary)'}}
              >
                On-device taste intelligence (YTIE)
              </h3>
              <p
                className="mt-3 text-[length:var(--text-body)] leading-relaxed"
                style={{color: 'var(--text-muted)'}}
              >
                Cross-media TasteFusion connects what you watch and what you read without sending
                your library to a server. An on-device Deep Residual MLP Ranker refines ordering
                locally, explains why each title appeared, and disables raw search-query text
                storage by default.
              </p>
              <p
                className="mt-4 text-[length:var(--text-body)] leading-relaxed"
                style={{color: 'var(--text-muted)'}}
              >
                Connected Tracker Taste Sync reads AniList and MyAnimeList alongside local synced
                tracks from Kitsu, Shikimori, Bangumi, Simkl, and MangaUpdates into a local-only
                snapshot that refreshes automatically and purges on logout or reset.
              </p>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t pt-5">
              <span
                className="text-[length:var(--text-sm)]"
                style={{color: 'var(--text-muted)'}}
              >
                Cross-media transfer · Deep Residual MLP · Local snapshot
              </span>
              <a
                href="/guides/ytie-recommendations"
                onClick={(e) => handleNav(e, '/guides/ytie-recommendations')}
                className="inline-flex min-h-[44px] items-center gap-1 whitespace-nowrap text-[length:var(--text-sm)] font-semibold transition-opacity duration-150 hover:opacity-80 md:min-h-0"
                style={{color: 'var(--gold)'}}
              >
                <span>Read YTIE guide</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </article>

          {/* Secondary column: Encrypted local profiles */}
          <article
            id="privacy"
            className="flex flex-col justify-between border-b py-7 lg:col-span-5 lg:py-8 lg:pl-10"
            style={{borderColor: 'var(--hairline)'}}
          >
            <div className="max-w-[58ch]">
              <h3
                className="font-display text-[length:var(--text-body)] font-extrabold tracking-[-0.015em]"
                style={{color: 'var(--text-primary)'}}
              >
                Encrypted local profiles
              </h3>
              <p
                className="mt-3 text-[length:var(--text-body)] leading-relaxed"
                style={{color: 'var(--text-muted)'}}
              >
                Zero cloud accounts, Firebase, or telemetry. Export your library, settings, and
                learned taste data as a password-protected{' '}
                <code className="font-mono text-[length:var(--text-sm)] text-[color:var(--text-primary)]">
                  .txt
                </code>{' '}
                file while keeping full{' '}
                <code className="font-mono text-[length:var(--text-sm)] text-[color:var(--text-primary)]">
                  .tachibk
                </code>{' '}
                backup compatibility.
              </p>
            </div>

            <dl className="mt-7 grid grid-cols-2 gap-x-6 gap-y-4 border-t pt-5 text-[length:var(--text-sm)]">
              <div>
                <dt style={{color: 'var(--text-muted)'}}>Cipher</dt>
                <dd className="mt-0.5 font-semibold" style={{color: 'var(--text-primary)'}}>
                  AES-256-GCM
                </dd>
              </div>
              <div>
                <dt style={{color: 'var(--text-muted)'}}>Key derivation</dt>
                <dd className="mt-0.5 font-semibold" style={{color: 'var(--text-primary)'}}>
                  PBKDF2-SHA256
                </dd>
              </div>
              <div className="col-span-2">
                <dt style={{color: 'var(--text-muted)'}}>Work factor</dt>
                <dd
                  className="mt-0.5 font-semibold tabular-nums"
                  style={{color: 'var(--text-primary)'}}
                >
                  310,000 iterations
                </dd>
              </div>
            </dl>
          </article>
        </div>

        {/* Lower full-width editorial band: Quiet updates and unified hubs */}
        <article
          className="grid gap-6 border-b py-7 lg:grid-cols-12 lg:items-end lg:gap-10 lg:py-8"
          style={{borderBottomColor: 'var(--hairline)'}}
        >
          <div className="lg:col-span-8">
            <h3
              className="font-display text-[length:var(--text-body)] font-extrabold tracking-[-0.015em]"
              style={{color: 'var(--text-primary)'}}
            >
              Quiet updates and unified hubs
            </h3>
            <p
              className="mt-3 max-w-[65ch] text-[length:var(--text-body)] leading-relaxed"
              style={{color: 'var(--text-muted)'}}
            >
              Silent hourly background library updates keep series fresh without noisy alerts.
              Adaptive source auto-selection chooses the most reliable source when titles match,
              and the On-Device Extension Store Scanner checks packages locally before install.
              Direct Protobuf Index V2 (
              <code className="font-mono text-[length:var(--text-sm)] text-[color:var(--text-primary)]">
                index.pb
              </code>{' '}
              /{' '}
              <code className="font-mono text-[length:var(--text-sm)] text-[color:var(--text-primary)]">
                index.pb.gz
              </code>
              ) runs alongside{' '}
              <code className="font-mono text-[length:var(--text-sm)] text-[color:var(--text-primary)]">
                repo.json
              </code>{' '}
              and{' '}
              <code className="font-mono text-[length:var(--text-sm)] text-[color:var(--text-primary)]">
                index.min.json
              </code>
              , with built-in GitHub Releases updates and Obtainium noted as a minor optional
              alternative.
            </p>
          </div>

          <div className="flex flex-col items-start gap-2 text-[length:var(--text-sm)] lg:col-span-4 lg:items-end">
            <span style={{color: 'var(--text-muted)'}}>
              Side-by-side install via{' '}
              <code className="font-mono text-[color:var(--text-primary)]">app.yakusoku</code>
            </span>
            <a
              href="/guides/extension-hubs"
              onClick={(e) => handleNav(e, '/guides/extension-hubs')}
              className="inline-flex min-h-[44px] items-center gap-1 whitespace-nowrap font-semibold transition-opacity duration-150 hover:opacity-80 md:min-h-0"
              style={{color: 'var(--gold)'}}
            >
              <span>Extension Hubs guide</span>
              <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </article>
      </div>
    </section>
  );
}
