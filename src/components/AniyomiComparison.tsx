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
      'Custom YTIE on-device Kotlin engine across anime and manga with TasteFusion transfer, Connected Tracker Taste Sync, and Deep Residual MLP Ranker',
    aniyomi: 'Catalog and source browsing',
  },
  {
    aspect: 'Local profiles',
    yakusoku:
      'AES-256-GCM encrypted .txt profile export and import (PBKDF2-SHA256, 310,000 iterations)',
    aniyomi: 'Standard .tachibk backups (Yakusoku keeps .tachibk compatibility too)',
  },
  {
    aspect: 'Anime and manga UX',
    yakusoku:
      'Unified navigation, stats, history, direct Protobuf Index V2 Manga repos (index.pb / index.pb.gz), and silent hourly library updates',
    aniyomi: 'Separate traditional layouts',
  },
  {
    aspect: 'Appearance',
    yakusoku:
      'Live global accent and surface customization (6 accents across 3 Dark and 3 Light surfaces, dark Video Player and PiP overlays)',
    aniyomi: 'Standard Material themes',
  },
  {
    aspect: 'Offline downloads',
    yakusoku: 'Intentionally removed (streaming and online reading only)',
    aniyomi: 'Built-in offline downloader',
  },
];

export function AniyomiComparison() {
  return (
    <section
      id="aniyomi-comparison"
      aria-labelledby="aniyomi-comparison-heading"
      className="relative mx-auto max-w-6xl border-t px-5 py-20 sm:px-6 lg:py-24"
      style={{borderColor: 'var(--hairline)'}}
    >
      <ScrollReveal3D>
        <div className="mb-10 max-w-2xl sm:mb-12">
          <h2
            id="aniyomi-comparison-heading"
            className="font-semibold leading-[1.12] tracking-[-0.025em] text-balance"
            style={{fontSize: 'var(--text-heading)', color: 'var(--text-primary)'}}
          >
            Built on Aniyomi: what Yakusoku adds.
          </h2>
          <p
            className="mt-3 text-[length:var(--text-body)] leading-relaxed"
            style={{color: 'var(--text-secondary)'}}
          >
            Built with gratitude on{' '}
            <a
              href={ANIYOMI_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-current/30 underline-offset-4 transition-opacity duration-150 hover:opacity-80"
              style={{color: 'var(--text-primary)'}}
            >
              Aniyomi
            </a>
            ,{' '}
            <a
              href={MIHON_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-current/30 underline-offset-4 transition-opacity duration-150 hover:opacity-80"
              style={{color: 'var(--text-primary)'}}
            >
              Mihon
            </a>
            , and the legacy of Tachiyomi, focusing on unified discovery, local-first privacy, and
            calm visual polish.
          </p>
        </div>
      </ScrollReveal3D>

      <ScrollReveal3D delay={60}>
        <div className="w-full overflow-x-clip">
          <table className="block w-full border-collapse text-left md:table">
            <thead className="sr-only md:not-sr-only md:table-header-group">
              <tr className="border-b md:table-row" style={{borderColor: 'var(--border-strong)'}}>
                <th
                  scope="col"
                  className="pb-3.5 pr-6 text-[length:var(--text-sm)] font-medium md:w-[22%]"
                  style={{color: 'var(--text-muted)'}}
                >
                  Area
                </th>
                <th
                  scope="col"
                  className="pb-3.5 pr-8 text-[length:var(--text-sm)] font-semibold md:w-[44%]"
                  style={{color: 'var(--accent-text)'}}
                >
                  Yakusoku
                </th>
                <th
                  scope="col"
                  className="pb-3.5 text-[length:var(--text-sm)] font-medium md:w-[34%]"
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
                  className="block py-6 md:table-row md:py-0"
                  style={{borderTopColor: 'var(--hairline)'}}
                >
                  <th
                    scope="row"
                    className="block text-[length:var(--text-body)] font-semibold md:table-cell md:py-6 md:pr-6 md:align-top"
                    style={{color: 'var(--text-primary)'}}
                  >
                    {row.aspect}
                  </th>
                  <td
                    className="mt-2.5 block text-[length:var(--text-body)] leading-relaxed md:mt-0 md:table-cell md:py-6 md:pr-8 md:align-top"
                    style={{color: 'var(--text-primary)'}}
                  >
                    <span
                      className="mb-0.5 block text-[length:var(--text-sm)] font-semibold md:hidden"
                      style={{color: 'var(--accent-text)'}}
                    >
                      Yakusoku
                    </span>
                    {row.yakusoku}
                  </td>
                  <td
                    className="mt-2.5 block text-[length:var(--text-body)] leading-relaxed md:mt-0 md:table-cell md:py-6 md:align-top"
                    style={{color: 'var(--text-secondary)'}}
                  >
                    <span
                      className="mb-0.5 block text-[length:var(--text-sm)] font-medium md:hidden"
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
