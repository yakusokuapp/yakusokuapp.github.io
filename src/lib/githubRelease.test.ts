import test from 'node:test';
import assert from 'node:assert/strict';
import {formatBytes, pickBestApk} from './githubRelease';

test('formatBytes formats valid MB sizes and rejects invalid numbers', () => {
  assert.equal(formatBytes(66374860), '63.3 MB');
  assert.equal(formatBytes(0), '');
  assert.equal(formatBytes(-10), '');
  assert.equal(formatBytes(Number.NaN), '');
});

test('pickBestApk prefers arm64-v8a then universal then first apk', () => {
  const withArm64 = pickBestApk([
    {name: 'yakusoku-universal.apk', browser_download_url: 'https://example.com/u.apk', size: 100},
    {name: 'yakusoku-arm64-v8a.apk', browser_download_url: 'https://example.com/a.apk', size: 100},
  ]);
  assert.equal(withArm64.label, 'arm64-v8a APK');
  assert.equal(withArm64.asset?.name, 'yakusoku-arm64-v8a.apk');

  const withUniversal = pickBestApk([
    {name: 'yakusoku-x86_64.apk', browser_download_url: 'https://example.com/x.apk', size: 100},
    {name: 'yakusoku-universal.apk', browser_download_url: 'https://example.com/u.apk', size: 100},
  ]);
  assert.equal(withUniversal.label, 'universal APK');

  const noApks = pickBestApk([
    {name: 'checksums.txt', browser_download_url: 'https://example.com/c.txt', size: 10},
  ]);
  assert.equal(noApks.asset, null);
  assert.equal(noApks.label, 'Latest Release');
});
