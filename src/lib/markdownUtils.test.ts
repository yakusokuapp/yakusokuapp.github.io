import test from 'node:test';
import assert from 'node:assert/strict';
import {formatBareUrlLabel, isSafeHref, splitBareUrlTrailing} from './markdownUtils';

test('isSafeHref allows only http and https protocols', () => {
  assert.equal(isSafeHref('https://github.com/yakusokuapp/yakusoku'), true);
  assert.equal(isSafeHref('http://example.com'), true);
  assert.equal(isSafeHref('javascript:alert(1)'), false);
  assert.equal(isSafeHref('data:text/html,<script>'), false);
  assert.equal(isSafeHref('not a url'), false);
});

test('splitBareUrlTrailing strips trailing sentence punctuation cleanly', () => {
  assert.deepEqual(
    splitBareUrlTrailing('https://github.com/yakusokuapp/yakusoku.'),
    {url: 'https://github.com/yakusokuapp/yakusoku', trailing: '.'},
  );
  assert.deepEqual(
    splitBareUrlTrailing('https://example.com/a_(b)).'),
    {url: 'https://example.com/a_(b)', trailing: ').'},
  );
});

test('formatBareUrlLabel condenses GitHub compare URLs cleanly', () => {
  assert.deepEqual(
    formatBareUrlLabel(
      'https://github.com/yakusokuapp/yakusoku/compare/v0.1.0-beta.2...v0.1.0-beta.3',
    ),
    {
      label: 'Compare changes (v0.1.0-beta.2 to v0.1.0-beta.3)',
      isCompare: true,
    },
  );
  assert.deepEqual(
    formatBareUrlLabel('https://github.com/yakusokuapp/yakusoku'),
    {
      label: 'https://github.com/yakusokuapp/yakusoku',
      isCompare: false,
    },
  );
});
