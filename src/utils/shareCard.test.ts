import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildShareCardMessage,
  normalizeShareAppUrl,
} from './shareCard.ts';

test('normalizeShareAppUrl validates GitHub Pages URLs and auto-prepends https', () => {
  const withScheme = normalizeShareAppUrl('https://darien.github.io/para-jaqui/');
  assert.equal(withScheme.ok, true);
  if (withScheme.ok) {
    assert.equal(withScheme.url, 'https://darien.github.io/para-jaqui/');
    assert.equal(withScheme.displayText, 'darien.github.io/para-jaqui');
    assert.equal(withScheme.isGithubPages, true);
  }

  const withoutScheme = normalizeShareAppUrl('darien.github.io/para-jaqui');
  assert.equal(withoutScheme.ok, true);
  if (withoutScheme.ok) {
    assert.equal(withoutScheme.url, 'https://darien.github.io/para-jaqui');
    assert.equal(withoutScheme.isGithubPages, true);
  }
});

test('normalizeShareAppUrl rejects empty, incomplete, and unsafe URLs', () => {
  assert.equal(normalizeShareAppUrl('   ').ok, false);
  assert.equal(normalizeShareAppUrl('javascript:alert(1)').ok, false);
  assert.equal(normalizeShareAppUrl('data:text/html,hi').ok, false);
  assert.equal(normalizeShareAppUrl('solo-texto').ok, false);
});

test('buildShareCardMessage formats title, note, and hyperlink cleanly', () => {
  const msg = buildShareCardMessage(
    'Para Jaqui',
    'Abre tu regalo aquí.',
    'https://darien.github.io/para-jaqui'
  );
  assert.ok(msg.includes('Para Jaqui'));
  assert.ok(msg.includes('Abre tu regalo aquí.'));
  assert.ok(msg.includes('https://darien.github.io/para-jaqui'));
});
