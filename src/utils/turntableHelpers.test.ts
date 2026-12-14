import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeAudioProgressPercent,
  computePreviewWindow,
  filterDedicatedSongsByTitle,
  findMatchingDedicatedSongs,
  formatAudioTime,
  getDedicatedAlbumPalette,
  isDefaultDedicatedSongSlot,
  isDuplicateDedicatedSongTitle,
  normalizeSongSearchText,
  pickCenteredAlbumId,
} from './turntableHelpers';

test('formatAudioTime formats seconds cleanly and guards invalid inputs', () => {
  assert.equal(formatAudioTime(0), '0:00');
  assert.equal(formatAudioTime(-5), '0:00');
  assert.equal(formatAudioTime(Number.NaN), '0:00');
  assert.equal(formatAudioTime(9), '0:09');
  assert.equal(formatAudioTime(65), '1:05');
  assert.equal(formatAudioTime(222.8), '3:42');
});

test('computeAudioProgressPercent clamps values between 0 and 100', () => {
  assert.equal(computeAudioProgressPercent(0, 0), 0);
  assert.equal(computeAudioProgressPercent(50, 200), 25);
  assert.equal(computeAudioProgressPercent(250, 200), 100);
  assert.equal(computeAudioProgressPercent(-10, 200), 0);
});

test('getDedicatedAlbumPalette returns consistent warm vinyl palettes and cycles cleanly', () => {
  const first = getDedicatedAlbumPalette(0, 'Darien → Jaqui');
  const second = getDedicatedAlbumPalette(1, 'Jaqui → Darien');
  const extra = getDedicatedAlbumPalette(6, 'De los dos');

  assert.equal(first.motif, 'heart-wave');
  assert.equal(second.motif, 'duet-rings');
  assert.ok(extra.bg.length > 0);
  assert.ok(extra.accent.startsWith('#'));
});

test('isDefaultDedicatedSongSlot protects base 3 dedicated songs from accidental deletion', () => {
  assert.equal(isDefaultDedicatedSongSlot('dedicada-1'), true);
  assert.equal(isDefaultDedicatedSongSlot('dedicada-3'), true);
  assert.equal(isDefaultDedicatedSongSlot('dedicada-1796690000'), false);
});

test('pickCenteredAlbumId selects the single album closest to the reading focus band', () => {
  const viewportHeight = 844;
  const selected = pickCenteredAlbumId(
    [
      { id: 'artist:billie', top: -180, bottom: 90 },
      { id: 'artist:harry', top: 240, bottom: 510 },
      { id: 'artist:taylor', top: 550, bottom: 820 },
    ],
    viewportHeight
  );
  assert.equal(selected, 'artist:harry');

  // Out-of-band items return null so preview audio stops when scrolled past
  const outOfBand = pickCenteredAlbumId(
    [
      { id: 'artist:billie', top: -250, bottom: 50 },
      { id: 'artist:harry', top: 760, bottom: 1030 },
    ],
    viewportHeight
  );
  assert.equal(outOfBand, null);
});

test('computePreviewWindow picks a balanced song excerpt across short, medium, and full tracks', () => {
  assert.deepEqual(computePreviewWindow(0), { startTime: 0, endTime: 18 });
  assert.deepEqual(computePreviewWindow(16), { startTime: 0, endTime: 16 });
  assert.deepEqual(computePreviewWindow(45), { startTime: 9, endTime: 27 });
  assert.deepEqual(computePreviewWindow(210), { startTime: 35, endTime: 53 });
});

test('normalizeSongSearchText strips accents, case, and extra spaces', () => {
  assert.equal(normalizeSongSearchText('  Soñar   Contigo  '), 'sonar contigo');
  assert.equal(normalizeSongSearchText('MÚSICA DE DOS'), 'musica de dos');
});

test('filterDedicatedSongsByTitle finds existing songs by title ignoring accents and prioritizes title hits', () => {
  const songs = [
    { id: '1', title: 'Yellow', artist: 'Coldplay' },
    { id: '2', title: 'Soñar contigo', artist: 'Zenet' },
    { id: '3', title: 'Chachachá', artist: 'Jósean Log' },
  ];
  assert.deepEqual(
    filterDedicatedSongsByTitle(songs, 'sonar').map((s) => s.id),
    ['2']
  );
  assert.deepEqual(
    filterDedicatedSongsByTitle(songs, 'CHACHACHA').map((s) => s.id),
    ['3']
  );
  assert.equal(filterDedicatedSongsByTitle(songs, 'inexistente').length, 0);
});

test('findMatchingDedicatedSongs and isDuplicateDedicatedSongTitle prevent duplicate uploads while allowing new titles', () => {
  const songs = [
    { id: 'd1', title: 'Soñar contigo', artist: 'Zenet' },
    { id: 'd2', title: 'Soñar despierto', artist: 'Otro' },
  ];

  const exact = findMatchingDedicatedSongs('  sonar contigo ', songs);
  assert.equal(exact.exactMatch?.id, 'd1');
  assert.deepEqual(exact.partialMatches.map((s) => s.id), []);

  const partial = findMatchingDedicatedSongs('sonar', songs);
  assert.equal(partial.exactMatch, null);
  assert.deepEqual(partial.partialMatches.map((s) => s.id), ['d1', 'd2']);

  assert.equal(isDuplicateDedicatedSongTitle('SOÑAR CONTIGO', songs)?.id, 'd1');
  // Editing the same song keeps its own title valid
  assert.equal(isDuplicateDedicatedSongTitle('SOÑAR CONTIGO', songs, 'd1'), null);
  // Truly new song is allowed
  assert.equal(isDuplicateDedicatedSongTitle('Te quiero tanto', songs), null);
});


