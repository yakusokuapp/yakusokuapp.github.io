import {REPO_URL, RELEASES_LIST_URL, SECURITY_ADVISORIES_URL, SECURITY_URL} from './assets';

export interface GuideStep {
  title: string;
  body: string;
  code?: string;
}

export interface GuideCallout {
  kind: 'tip' | 'privacy' | 'beta';
  title: string;
  body: string;
}

export interface GuideCodeBlock {
  label: string;
  code: string;
  language?: string;
}

export interface GuideTable {
  headers: string[];
  rows: string[][];
}

export interface GuideSection {
  id: string;
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  steps?: GuideStep[];
  callout?: GuideCallout;
  codeBlock?: GuideCodeBlock;
  table?: GuideTable;
  links?: {label: string; href: string; external?: boolean}[];
}

export interface GuideDoc {
  slug: string;
  shortTitle: string;
  title: string;
  summary: string;
  category: string;
  readTime: string;
  sections: GuideSection[];
}

export const GUIDES: GuideDoc[] = [
  {
    slug: 'getting-started',
    shortTitle: 'Getting Started',
    title: 'Getting Started & Installation',
    summary:
      'Pick the right APK build for your Android device, install safely past Play Protect, verify checksums, and run Yakusoku alongside your existing setup.',
    category: 'Setup',
    readTime: '3 min read',
    sections: [
      {
        id: 'choose-apk',
        heading: 'Choose the right APK architecture',
        paragraphs: [
          'Every Yakusoku release publishes architecture-specific APKs plus a universal build on GitHub Releases. Requires Android 8.0 or newer.',
        ],
        table: {
          headers: ['APK Variant', 'Best For', 'Recommendation'],
          rows: [
            ['arm64-v8a', 'Almost every modern Android phone (64-bit ARM)', 'Recommended default'],
            ['universal', 'Works on any supported CPU architecture', 'Choose if unsure'],
            ['armeabi-v7a', 'Older 32-bit Android phones and tablets', 'Legacy hardware'],
            ['x86_64 / x86', 'Android emulators, Chromebooks, or x86 tablets', 'Emulators & desktop'],
          ],
        },
        callout: {
          kind: 'tip',
          title: 'Built-in updater handles future builds automatically',
          body: 'Once installed, Yakusoku’s in-app updater detects your device ABI automatically when checking GitHub Releases for newer beta versions.',
        },
      },
      {
        id: 'install-safely',
        heading: 'Install safely past Google Play Protect',
        paragraphs: [
          'Because Yakusoku is distributed directly from GitHub Releases rather than the Google Play Store, Android and Play Protect show standard sideloading prompts on first install.',
        ],
        steps: [
          {
            title: 'Download the signed APK from GitHub Releases',
            body: 'Use the Download Beta button on this site or open the official GitHub Releases page to grab the matching APK for your device.',
          },
          {
            title: 'Allow installs from your browser or file manager',
            body: 'When Android prompts for unknown apps permission, enable it for the app you used to open the APK file.',
          },
          {
            title: 'Scan with Play Protect if prompted',
            body: 'If Play Protect displays an unknown app warning, tap Scan app (or More details → Install anyway) so Play Protect can inspect the signed release package.',
          },
          {
            title: 'Launch and complete local setup',
            body: 'No account sign-in or cloud onboarding is required. Your library, history, and preferences stay directly on your device.',
          },
        ],
      },
      {
        id: 'verify-checksums',
        heading: 'Verify SHA-256 checksums',
        paragraphs: [
          'Before installing a downloaded APK, you can optionally confirm its integrity against the SHA-256 hash listed on the corresponding GitHub Release page.',
        ],
        codeBlock: {
          label: 'Verify APK checksum (Linux / macOS / Termux)',
          code: 'sha256sum yakusoku-v0.1.0-beta.3-arm64-v8a.apk',
          language: 'sh',
        },
        links: [
          {
            label: 'Browse official GitHub Releases',
            href: RELEASES_LIST_URL,
            external: true,
          },
        ],
      },
      {
        id: 'side-by-side',
        heading: 'Side-by-side coexistence',
        paragraphs: [
          'Yakusoku uses its own Android application ID, so it installs cleanly alongside Aniyomi, Mihon, or other forks without overwriting existing libraries, settings, or databases.',
        ],
        codeBlock: {
          label: 'Package identifier',
          code: 'app.yakusoku',
          language: 'text',
        },
        callout: {
          kind: 'beta',
          title: 'Beta hobby project scope',
          body: 'Yakusoku is a free, open-source beta hobby project licensed under Apache License 2.0. It ships with no bundled media, sources, or extensions, and does not include offline downloads.',
        },
      },
    ],
  },
  {
    slug: 'extension-hubs',
    shortTitle: 'Extension Hubs',
    title: 'Extension Hubs (Anime & Manga)',
    summary:
      'Learn how unified Anime and Manga Extension Hubs work, which neutral repository index formats are supported, and how to use the Extension Store Scanner and Adaptive Source Auto-Selection.',
    category: 'Extensions',
    readTime: '4 min read',
    sections: [
      {
        id: 'unified-hubs',
        heading: 'How unified Extension Hubs work',
        paragraphs: [
          'Yakusoku organizes Anime and Manga extensions into dedicated, visually consistent Extension Hubs. You manage installed extensions, browse repositories you have added, and inspect updates from one place for each medium.',
          'Yakusoku is a client app only. It bundles zero media content, zero streaming/reading sources, and zero pre-installed extension repositories.',
        ],
        callout: {
          kind: 'privacy',
          title: 'Bring your own repositories',
          body: 'No third-party extension repository URLs are built into Yakusoku or endorsed on this website. Users are responsible for any repositories or extensions they choose to add.',
        },
      },
      {
        id: 'add-repositories',
        heading: 'Add repositories via the Add tab',
        paragraphs: [
          'Open either the Anime or Manga Extension Hub, switch to the Add tab, and paste a repository index URL you manage or trust.',
        ],
        steps: [
          {
            title: 'Open the Extension Hub',
            body: 'Navigate to Browse → Extensions inside Anime or Manga mode.',
          },
          {
            title: 'Switch to the Add tab',
            body: 'Paste the full HTTPS URL pointing to your repository metadata or index file.',
          },
          {
            title: 'Refresh and install only what you need',
            body: 'Once fetched, available extensions appear cleanly in the hub so you can install, update, or remove them individually.',
          },
        ],
        table: {
          headers: ['Supported Format', 'Media Scope', 'Notes'],
          rows: [
            ['repo.json', 'Anime & Manga', 'Standard repository descriptor format'],
            ['index.min.json', 'Anime & Manga', 'Compact JSON extension catalog index'],
            [
              'index.pb / index.pb.gz',
              'Manga (Index V2)',
              'Direct Protobuf Index V2 parsing (added in beta.2/beta.3)',
            ],
          ],
        },
      },
      {
        id: 'store-scanner',
        heading: 'On-Device Extension Store Scanner',
        paragraphs: [
          'When evaluating an unfamiliar APK or extension package locally, the On-Device Extension Store Scanner inspects repository metadata and package structure directly on your phone before you install or enable it.',
        ],
        bullets: [
          'Runs locally on your device without uploading extension APKs to external services.',
          'Highlights package IDs, versioning, and declared metadata so you can spot mismatches quickly.',
          'Pairs with standard Android package verification when sideloading extension updates.',
        ],
      },
      {
        id: 'adaptive-auto-select',
        heading: 'Adaptive Source Auto-Selection',
        paragraphs: [
          'When multiple installed sources carry the same title, Adaptive Source Auto-Selection picks the best matching source automatically and marks it with an "Auto" badge.',
        ],
        bullets: [
          'Prefers sources that consistently resolve faster and return complete episode or chapter lists.',
          'Stays transparent: the "Auto" badge lets you see when Yakusoku selected a source automatically and override it manually at any time.',
          'All source reliability history remains strictly local on your device.',
        ],
      },
    ],
  },
  {
    slug: 'ytie-recommendations',
    shortTitle: 'YTIE & Tracker Sync',
    title: 'YTIE & Connected Tracker Sync',
    summary:
      'How Yakusoku’s Kotlin-authoritative taste engine delivers cross-media Anime and Manga recommendations entirely on-device, plus how Connected Tracker Taste Sync solves cold-start privately.',
    category: 'Discovery',
    readTime: '4 min read',
    sections: [
      {
        id: 'how-ytie-works',
        heading: '100% on-device Kotlin taste engine',
        paragraphs: [
          'YTIE (Yakusoku Taste Intelligence Engine) is written directly in Kotlin and executes entirely on your phone. It ranks recommendations across both Anime and Manga without sending your library, watch history, or preferences to a cloud service.',
        ],
        bullets: [
          'Cross-media TasteFusion transfer: genres, pacing, and affinities learned from Anime inform Manga picks, and vice versa.',
          'Transparent reasons: every recommendation explains why it surfaced instead of behaving like an opaque black box.',
          'Per-media controls: toggle personalization independently for Anime or Manga, or wipe learned signals with a one-tap reset.',
        ],
      },
      {
        id: 'deep-residual-mlp',
        heading: 'Upgraded Deep Residual MLP Ranker',
        paragraphs: [
          'Starting in v0.1.0-beta.2 and refined in v0.1.0-beta.3, YTIE pairs its heuristic TasteFusion signals with an upgraded on-device Deep Residual MLP Ranker.',
        ],
        bullets: [
          'Lightweight inference runs directly on Android hardware with zero external model endpoints.',
          'Refines candidate ordering using your local completion habits, ratings, skips, and cross-media affinities.',
          'Falls back cleanly to transparent metadata signals when your library is brand new.',
        ],
      },
      {
        id: 'tracker-taste-sync',
        heading: 'Connected Tracker Taste Sync (cold-start fix)',
        paragraphs: [
          'If you already track series elsewhere and are starting fresh in Yakusoku, Connected Tracker Taste Sync pulls your existing list signals into a local-only taste snapshot so YTIE understands your taste immediately.',
        ],
        steps: [
          {
            title: 'Connect your preferred tracker',
            body: 'Sign in directly through Yakusoku’s tracker settings for AniList or MyAnimeList. Existing local tracks from Kitsu, Shikimori, Bangumi, Simkl, and MangaUpdates are also read into the local snapshot.',
          },
          {
            title: 'Build the local taste snapshot',
            body: 'YTIE reads completed, watching/reading, and rated entries into an on-device taste snapshot without mirroring your data to any Yakusoku server.',
          },
          {
            title: 'Automatic freshness check',
            body: 'The local snapshot refreshes automatically in the background whenever it becomes more than 24 hours stale.',
          },
        ],
        callout: {
          kind: 'privacy',
          title: 'Strict local lifecycle & search privacy',
          body: 'Signing out of a connected tracker or resetting YTIE purges its synced taste snapshot immediately. Raw search-query text storage is turned OFF by default and can stay disabled permanently.',
        },
      },
    ],
  },
  {
    slug: 'backups-and-profiles',
    shortTitle: 'Profiles & Backups',
    title: 'Encrypted Local Profiles & Backups',
    summary:
      'Create password-protected AES-256-GCM encrypted .txt profiles, retain full .tachibk backup compatibility, and move Yakusoku to a new phone with zero cloud accounts.',
    category: 'Privacy',
    readTime: '3 min read',
    sections: [
      {
        id: 'encryption-spec',
        heading: 'Password-protected .txt local profiles',
        paragraphs: [
          'Yakusoku lets you export your entire local profile (library entries, settings, and YTIE taste data) into a single portable, password-protected .txt file you can store wherever you choose.',
        ],
        table: {
          headers: ['Parameter', 'Implementation'],
          rows: [
            ['Cipher', 'AES-256-GCM (authenticated encryption)'],
            ['Key derivation', 'PBKDF2-SHA256'],
            ['Work factor', '310,000 iterations'],
            ['Export format', 'Portable password-protected .txt file'],
            ['Cloud storage', 'None (100% local export/import)'],
          ],
        },
        callout: {
          kind: 'privacy',
          title: 'Keep your password safe',
          body: 'Because encryption happens entirely on your device and Yakusoku has zero servers or recovery accounts, a forgotten profile password cannot be reset or recovered.',
        },
      },
      {
        id: 'tachibk-compatibility',
        heading: 'Standard .tachibk compatibility',
        paragraphs: [
          'If you are migrating from Aniyomi, Mihon, or a legacy Tachiyomi setup, Yakusoku continues to support standard .tachibk backup files alongside encrypted local profiles.',
        ],
        bullets: [
          'Import an existing .tachibk backup to bring your categories, library entries, and progress history over quickly.',
          'Export .tachibk backups whenever you want interoperability with compatible Aniyomi-family apps.',
          'Use encrypted .txt profiles when you also want password protection and full Yakusoku-specific settings and YTIE state preserved.',
        ],
      },
      {
        id: 'move-to-new-phone',
        heading: 'Move Yakusoku to a new phone',
        steps: [
          {
            title: 'Export from your old device',
            body: 'Open your Local Profile screen, choose Export encrypted profile (.txt), set a strong password, and save the file to local storage or a trusted drive.',
          },
          {
            title: 'Transfer the file directly',
            body: 'Copy the .txt file over USB, local Wi-Fi transfer, or your own preferred storage tool.',
          },
          {
            title: 'Import on your new phone',
            body: 'Install Yakusoku on the new device, select Import encrypted profile, enter your password, and re-add any extension repositories you use.',
          },
        ],
      },
    ],
  },
  {
    slug: 'appearance-and-updates',
    shortTitle: 'Appearance & Updates',
    title: 'Appearance, Light Mode & Library Updates',
    summary:
      'Customize Dark and Light surfaces with 6 accent themes, configure silent hourly background library updates, and keep Yakusoku up to date via the built-in updater or Obtainium.',
    category: 'Customization',
    readTime: '3 min read',
    sections: [
      {
        id: 'surfaces-and-accents',
        heading: 'Dark & Light surfaces and 6 accents',
        paragraphs: [
          'Starting with Light Mode parity, Yakusoku offers 6 global accent hues paired with 3 Dark surfaces and 3 Light surfaces. Switch live on the Home page’s Appearance Preview to try them all.',
        ],
        table: {
          headers: ['Mode', 'Surface Name', 'Character'],
          rows: [
            ['Dark', 'Obsidian', 'Default matte charcoal (#090B0F)'],
            ['Dark', 'AMOLED', 'True black for OLED panels (#000000)'],
            ['Dark', 'Slate', 'Cool midnight blue (#10151E)'],
            ['Light', 'Warm Alabaster', 'Soft warm paper (#F7F4EE)'],
            ['Light', 'Pure Paper', 'Crisp clean white (#FFFFFF)'],
            ['Light', 'Soft Stone', 'Muted neutral tint (#ECEAE4)'],
          ],
        },
        bullets: [
          'Accent hues: Gold, Crimson, Sakura, Emerald, Cobalt, and Silver.',
          'Video Player & Picture-in-Picture (PiP) preserve dark overlay chrome even when a Light surface is active for comfortable playback.',
        ],
      },
      {
        id: 'library-updates',
        heading: 'Silent hourly background library updates',
        paragraphs: [
          'Yakusoku supports silent hourly background library updates so new episodes and chapters appear without noisy foreground alerts.',
        ],
        steps: [
          {
            title: 'Open Library update settings',
            body: 'Go to Settings → Library → Automatic updates inside the app.',
          },
          {
            title: 'Choose your interval & constraints',
            body: 'Select hourly updates (or a longer interval to save battery) and pick network/charging preferences such as Wi-Fi only.',
          },
          {
            title: 'Keep notifications quiet',
            body: 'Silent background checks update counts and schedules unobtrusively without interrupting playback or reading.',
          },
        ],
      },
      {
        id: 'app-updates',
        heading: 'In-app updater & optional Obtainium tracking',
        paragraphs: [
          'Yakusoku’s built-in updater checks GitHub Releases directly from inside the app and selects the matching APK ABI automatically.',
          'If you prefer managing all sideloaded apps in one place, you can optionally add Yakusoku to Obtainium using the repository URL below.',
        ],
        codeBlock: {
          label: 'Optional Obtainium repository URL',
          code: REPO_URL,
          language: 'text',
        },
      },
    ],
  },
  {
    slug: 'troubleshooting',
    shortTitle: 'Troubleshooting',
    title: 'Troubleshooting & Reporting Issues',
    summary:
      'Quick answers for Play Protect warnings, extension hub HTTP errors, why offline downloads are absent, the pre-filled GitHub Issue Composer, and private security disclosures.',
    category: 'Help',
    readTime: '3 min read',
    sections: [
      {
        id: 'play-protect',
        heading: 'Google Play Protect warns about an unknown app',
        paragraphs: [
          'Play Protect displays this prompt for most apps installed outside the Play Store, especially newer beta builds with fewer downloads.',
        ],
        bullets: [
          'Verify you downloaded the APK directly from github.com/yakusokuapp/yakusoku/releases.',
          'Tap Scan app to let Play Protect inspect the signed package before installation.',
          'Optionally verify the SHA-256 hash shown on the release page before installing.',
        ],
      },
      {
        id: 'extension-network-errors',
        heading: 'Extension Hub network or HTTP errors',
        paragraphs: [
          'If an extension repository fails to load or throws an HTTP error (such as 403, 404, 429, or SSL timeouts), the issue is almost always upstream at the URL or on the local network.',
        ],
        bullets: [
          'Confirm the repository URL starts with https:// and points directly to a valid repo.json, index.min.json, index.pb, or index.pb.gz file.',
          'Check whether your DNS, VPN, firewall, or ISP blocks the host serving that index.',
          'For Manga Protobuf Index V2 feeds, make sure you are running v0.1.0-beta.2 or newer.',
        ],
      },
      {
        id: 'no-offline-downloads',
        heading: 'Why are offline downloads not included?',
        paragraphs: [
          'Offline downloads were intentionally removed from Yakusoku to keep storage handling, background services, and app complexity lean. Yakusoku focuses on online streaming, reading, local profiles, and on-device YTIE discovery.',
        ],
      },
      {
        id: 'issue-composer',
        heading: 'Report bugs with the in-app Issue Composer',
        paragraphs: [
          'When you hit a crash or layout bug, Yakusoku includes a pre-filled GitHub Issue Composer that gathers basic app version, Android version, and device ABI details automatically. You review everything before submitting in your browser.',
        ],
        callout: {
          kind: 'tip',
          title: 'Include reproducible steps',
          body: 'Note whether you were in Anime or Manga mode, which Dark/Light surface was active, and which APK architecture you installed. Never attach passwords or encrypted profile files to public issues.',
        },
      },
      {
        id: 'security-reporting',
        heading: 'Report security vulnerabilities privately',
        paragraphs: [
          'Please do NOT post security vulnerabilities in public GitHub Issues. Use GitHub Security Advisories as documented in SECURITY.md so issues can be triaged and patched safely.',
        ],
        links: [
          {
            label: 'Read SECURITY.md policy',
            href: SECURITY_URL,
            external: true,
          },
          {
            label: 'Open a private Security Advisory',
            href: SECURITY_ADVISORIES_URL,
            external: true,
          },
        ],
      },
    ],
  },
];

export function getGuideBySlug(slug: string): GuideDoc {
  return GUIDES.find((g) => g.slug === slug) ?? GUIDES[0];
}
