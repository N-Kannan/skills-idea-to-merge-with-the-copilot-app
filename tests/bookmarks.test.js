import assert from 'node:assert/strict';
import test from 'node:test';
import {
  formatBookmark,
  loadBookmarks,
  nextSlug,
  normalizeUrl,
} from '../src/lib/bookmarks.ts';

test('normalizes URLs with and without https to the same value', () => {
  assert.equal(normalizeUrl('https://www.example.com'), 'https://www.example.com/');
  assert.equal(normalizeUrl('www.example.com'), 'https://www.example.com/');
  assert.equal(normalizeUrl('  www.example.com/path  '), 'https://www.example.com/path');
  assert.equal(normalizeUrl(''), null);
});

test('recovers gracefully from empty, corrupted, legacy, and non-array storage', () => {
  for (const value of [null, '', '{broken', '"legacy value"', '{"url":"https://example.com"}', '42']) {
    assert.deepEqual(loadBookmarks(value), []);
  }

  assert.deepEqual(
    loadBookmarks(JSON.stringify([
      { url: 'https://example.com', slug: 'mona-1' },
      { url: 'javascript:alert(1)', slug: 'mona-2' },
      { url: 'https://example.org', slug: 'invalid' },
      { url: 'https://example.net', slug: 'mona-1' },
      null,
    ])),
    [{ url: 'https://example.com/', slug: 'mona-1' }],
  );
});

test('formats a bookmark with the exact visible separator', () => {
  assert.equal(
    formatBookmark({ url: 'https://www.example.com/', slug: 'mona-7fk2' }),
    'https://www.example.com/ :: mona-7fk2',
  );
});

test('generates unique base62 slugs with a mona- prefix', () => {
  assert.equal(nextSlug([]), 'mona-1');
  assert.equal(nextSlug([{ url: 'https://example.com/', slug: 'mona-1' }]), 'mona-2');
});
