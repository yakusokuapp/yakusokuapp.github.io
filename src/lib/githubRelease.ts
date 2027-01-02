import {useEffect, useState} from 'react';
import {FALLBACK_VERSION, RELEASES_LATEST_URL} from '../data/assets';

interface GitHubAsset {
  name: string;
  browser_download_url: string;
  size: number;
}

interface GitHubReleaseResponse {
  tag_name?: string;
  html_url?: string;
  published_at?: string;
  assets?: GitHubAsset[];
}

export interface LatestReleaseInfo {
  version: string;
  downloadUrl: string;
  allReleasesUrl: string;
  apkLabel: string;
  apkSize: string | null;
  publishedDate: string | null;
  status: 'loading' | 'live' | 'fallback';
}

const DEFAULT_RELEASE: LatestReleaseInfo = {
  version: FALLBACK_VERSION,
  downloadUrl: RELEASES_LATEST_URL,
  allReleasesUrl: RELEASES_LATEST_URL,
  apkLabel: 'arm64-v8a APK',
  apkSize: null,
  publishedDate: null,
  status: 'loading',
};

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '';
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(1)} MB`;
}

export function formatDate(iso: string | undefined): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function pickBestApk(assets: GitHubAsset[]): {asset: GitHubAsset | null; label: string} {
  const apkAssets = assets.filter((asset) => asset.name.toLowerCase().endsWith('.apk'));
  if (apkAssets.length === 0) {
    return {asset: null, label: 'Latest Release'};
  }

  const arm64 = apkAssets.find((asset) => asset.name.toLowerCase().includes('arm64-v8a'));
  if (arm64) return {asset: arm64, label: 'arm64-v8a APK'};

  const universal = apkAssets.find((asset) => asset.name.toLowerCase().includes('universal'));
  if (universal) return {asset: universal, label: 'universal APK'};

  return {asset: apkAssets[0], label: apkAssets[0].name};
}

export function useLatestRelease(): LatestReleaseInfo {
  const [release, setRelease] = useState<LatestReleaseInfo>(DEFAULT_RELEASE);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchRelease() {
      try {
        const res = await fetch(
          'https://api.github.com/repos/yakusokuapp/yakusoku/releases/latest',
          {
            signal: controller.signal,
            headers: {
              Accept: 'application/vnd.github+json',
            },
          },
        );

        if (!res.ok) {
          throw new Error(`GitHub API returned ${res.status}`);
        }

        const data: GitHubReleaseResponse = await res.json();
        const assets = Array.isArray(data.assets) ? data.assets : [];
        const {asset, label} = pickBestApk(assets);
        const releaseUrl = data.html_url || RELEASES_LATEST_URL;

        setRelease({
          version: data.tag_name?.trim() || FALLBACK_VERSION,
          downloadUrl: asset?.browser_download_url || releaseUrl,
          allReleasesUrl: releaseUrl,
          apkLabel: label,
          apkSize: asset ? formatBytes(asset.size) : null,
          publishedDate: formatDate(data.published_at),
          status: 'live',
        });
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        setRelease({
          version: FALLBACK_VERSION,
          downloadUrl: RELEASES_LATEST_URL,
          allReleasesUrl: RELEASES_LATEST_URL,
          apkLabel: 'arm64-v8a / universal',
          apkSize: null,
          publishedDate: null,
          status: 'fallback',
        });
      }
    }

    fetchRelease();
    return () => controller.abort();
  }, []);

  return release;
}
