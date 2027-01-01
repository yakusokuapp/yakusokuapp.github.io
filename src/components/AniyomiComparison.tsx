import {ANIYOMI_URL, MIHON_URL} from '../data/assets';
import {ScrollReveal3D} from './ScrollReveal3D';

interface ComparisonRow {
  aspect: string;
  yakusoku: string;
  aniyomi: string;
}

const COMPARISON_ROWS: ComparisonRow[] = [
  {
    aspect: 'Recommendations',
    yakusoku:
      'Custom YTIE on-device Kotlin engine across Anime & Manga (TasteFusion transfer, Connected Tracker Taste Sync, and Deep Residual MLP Ranker)',
    aniyomi: 'Catalog/source browsing',
  },
  {
    aspect: 'Local Profiles',
    yakusoku:
      'AES-256-GCM encrypted .txt profile export/import (PBKDF2-SHA256, 310k iterations)',
    aniyomi: 'Standard .tachibk backups (Yakusoku keeps .tachibk compatibility too)',
  },
  {
    aspect: 'Anime & Manga UX',
    yakusoku:
      'Unified navigation, stats, history, direct Protobuf Index V2 Manga repos (index.pb / index.pb.gz), and silent hourly library updates',
    aniyomi: 'Separate traditional layouts',
  },
  {
    aspect: 'Appearance',
    yakusoku:
      'Live global accent & surface customization (6 accents × 3 Dark + 3 Light surfaces, dark Video Player/PiP overlays)',
    aniyomi: 'Standard Material themes',
  },
  {
    aspect: 'Offline Downloads',
    yakusoku: 'Intentionally removed (streaming/online reading only)',
    aniyomi: 'Built-in offline downloader',
  },
];

export function AniyomiComparison() {
  return (
    <section
      id="aniyomi-comparison"
      aria-labelledby="aniyomi-comparison-heading"
      className="relative mx-auto max-w-6xl px-5 py-20 sm:px-6 lg:py-24"
    >
      <ScrollReveal3D>
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-medium" style={{color: 'var(--accent-text)'}}>
            Comparison
          </p>
          <h2
            id="aniyomi-comparison-heading"
            className="mt-2.5 text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-[1.15] tracking-tight text-balance"
            style={{color: 'var(--text-primary)'}}
          >
            Built on Aniyomi — What Yakusoku Adds
          </h2>
          <p
            className="mt-3 text-[15px] leading-relaxed"
            style={{color: 'var(--text-secondary)'}}
          >
            Built with gratitude on{' '}
            <a
              href={ANIYOMI_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-current/30 underline-offset-4 transition-opacity hover:opacity-80"
              style={{color: 'var(--text-primary)'}}
            >
              Aniyomi
            </a>
            ,{' '}
            <a
              href={MIHON_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-current/30 underline-offset-4 transition-opacity hover:opacity-80"
              style={{color: 'var(--text-primary)'}}
            >
              Mihon
            </a>
            , and the legacy of Tachiyomi—focusing on unified discovery, local-first privacy, and
            calm visual polish.
          </p>
        </div>
      </ScrollReveal3D>

      <ScrollReveal3D delay={80}>
        <div
          className="overflow-hidden rounded-[24px] border backdrop-blur-xl transition-colors duration-300"
          style={{
            backgroundColor: 'rgba(var(--card-rgb), 0.84)',
            borderColor: 'var(--hairline)',
          }}
        >
          <table className="block w-full border-collapse text-left md:table">
            <thead className="sr-only md:not-sr-only md:table-header-group">
              <tr
                className="border-b md:table-row"
                style={{
                  borderColor: 'var(--hairline)',
                  backgroundColor: 'var(--code-bg)',
                }}
              >
                <th
                  scope="col"
                  className="px-6 py-4 text-xs font-medium md:w-[22%]"
                  style={{color: 'var(--text-muted)'}}
                >
                  Area
                </th>
                <th
                  scope="col"
                  className="px-6 py-4 text-xs font-semibold md:w-[44%]"
                  style={{color: 'var(--accent-text)'}}
                >
                  Yakusoku
                </th>
                <th
                  scope="col"
                  className="px-6 py-4 text-xs font-medium md:w-[34%]"
                  style={{color: 'var(--text-muted)'}}
                >
                  Stock Aniyomi
                </th>
              </tr>
            </thead>

            <tbody className="block divide-y md:table-row-group" style={{borderColor: 'var(--hairline)'}}>
              {COMPARISON_ROWS.map((row) => (
                <tr
                  key={row.aspect}
                  className="block p-5 transition-colors md:table-row md:p-0"
                  style={{borderTopColor: 'var(--hairline)'}}
                >
                  <th
                    scope="row"
                    className="block text-sm font-semibold md:table-cell md:px-6 md:py-5 md:align-top"
                    style={{color: 'var(--text-primary)'}}
                  >
                    {row.aspect}
                  </th>
                  <td
                    className="mt-3 block rounded-xl border p-3.5 text-sm leading-relaxed md:mt-0 md:table-cell md:rounded-none md:border-0 md:bg-transparent md:px-6 md:py-5 md:align-top"
                    style={{
                      backgroundColor: 'var(--accent-tint)',
                      borderColor: 'var(--accent-border)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <span
                      className="mb-1 block text-[11px] font-semibold md:hidden"
                      style={{color: 'var(--accent-text)'}}
                    >
                      Yakusoku
                    </span>
                    {row.yakusoku}
                  </td>
                  <td
                    className="mt-2.5 block px-1 text-sm leading-relaxed md:mt-0 md:table-cell md:px-6 md:py-5 md:align-top"
                    style={{color: 'var(--text-secondary)'}}
                  >
                    <span
                      className="mb-1 block text-[11px] font-medium md:hidden"
                      style={{color: 'var(--text-muted)'}}
                    >
                      Stock Aniyomi
                    </span>
                    {row.aniyomi}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ScrollReveal3D>
    </section>
  );
}
