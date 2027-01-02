import {ANIYOMI_URL, MIHON_URL} from '../data/assets';

interface ComparisonRow {
  area: string;
  yakusoku: string;
  aniyomi: string;
}

const COMPARISON_ROWS: ComparisonRow[] = [
  {
    area: 'Recommendations',
    yakusoku:
      'On-device YTIE engine across anime and manga with TasteFusion transfer, Deep Residual MLP Ranker, and Connected Tracker Taste Sync',
    aniyomi: 'Catalog and source browsing',
  },
  {
    area: 'Local profiles',
    yakusoku:
      'Password-protected AES-256-GCM .txt profile export and import (PBKDF2-SHA256, 310,000 iterations) plus .tachibk support',
    aniyomi: 'Standard .tachibk backups only',
  },
  {
    area: 'Anime and manga UX',
    yakusoku:
      'Unified Home, Explore, Library, Updates, and History across both media with direct Protobuf Index V2 Manga feeds and silent hourly updates',
    aniyomi: 'Separate traditional layouts',
  },
  {
    area: 'Appearance',
    yakusoku:
      '3 Dark surfaces, 3 Light surfaces, and 6 accent hues with dark Video Player and PiP overlays preserved',
    aniyomi: 'Standard Material themes',
  },
  {
    area: 'Offline downloads',
    yakusoku: 'Intentionally removed (online streaming and reading only)',
    aniyomi: 'Built-in offline downloader',
  },
];

export function AniyomiComparison() {
  return (
    <div id="aniyomi-comparison">
      <div className="max-w-2xl">
        <h2 className="poster-heading">Built on Aniyomi: what Yakusoku changes.</h2>
        <p
          className="mt-3 max-w-[65ch] text-[length:var(--text-body)]"
          style={{color: 'var(--text-muted)'}}
        >
          Built with gratitude on{' '}
          <a
            href={ANIYOMI_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium underline decoration-current/35 underline-offset-4 transition-opacity duration-150 hover:opacity-75"
            style={{color: 'var(--text-primary)'}}
          >
            Aniyomi
          </a>
          ,{' '}
          <a
            href={MIHON_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium underline decoration-current/35 underline-offset-4 transition-opacity duration-150 hover:opacity-75"
            style={{color: 'var(--text-primary)'}}
          >
            Mihon
          </a>
          , and the legacy of Tachiyomi under Apache License 2.0.
        </p>
      </div>

      <div className="mt-8 w-full overflow-x-clip">
        <table className="block w-full border-collapse text-left md:table">
          <thead className="sr-only md:not-sr-only md:table-header-group">
            <tr
              className="border-b md:table-row"
              style={{borderBottomColor: 'var(--hairline-strong)'}}
            >
              <th
                scope="col"
                className="pb-3 pr-6 text-[length:var(--text-sm)] font-semibold md:w-[22%]"
                style={{color: 'var(--text-muted)'}}
              >
                Area
              </th>
              <th
                scope="col"
                className="pb-3 pr-8 text-[length:var(--text-sm)] font-semibold md:w-[46%]"
                style={{color: '#8F6B24'}}
              >
                Yakusoku
              </th>
              <th
                scope="col"
                className="pb-3 text-[length:var(--text-sm)] font-semibold md:w-[32%]"
                style={{color: 'var(--text-muted)'}}
              >
                Stock Aniyomi
              </th>
            </tr>
          </thead>

          <tbody className="block divide-y md:table-row-group" style={{borderColor: 'var(--hairline)'}}>
            {COMPARISON_ROWS.map((row) => (
              <tr
                key={row.area}
                className="block border-b py-4 md:table-row md:py-0"
                style={{borderBottomColor: 'var(--hairline)'}}
              >
                <th
                  scope="row"
                  className="block text-[length:var(--text-body)] font-bold md:table-cell md:py-4 md:pr-6 md:align-top"
                  style={{color: 'var(--text-primary)'}}
                >
                  {row.area}
                </th>
                <td
                  className="mt-1.5 block text-[length:var(--text-body)] leading-relaxed md:mt-0 md:table-cell md:py-4 md:pr-8 md:align-top"
                  style={{color: 'var(--text-primary)'}}
                >
                  <span
                    className="mb-0.5 block text-[length:var(--text-sm)] font-semibold md:hidden"
                    style={{color: '#8F6B24'}}
                  >
                    Yakusoku
                  </span>
                  {row.yakusoku}
                </td>
                <td
                  className="mt-1.5 block text-[length:var(--text-body)] leading-relaxed md:mt-0 md:table-cell md:py-4 md:align-top"
                  style={{color: 'var(--text-muted)'}}
                >
                  <span
                    className="mb-0.5 block text-[length:var(--text-sm)] font-semibold md:hidden"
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
    </div>
  );
}
