import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_DAY_PLAN,
  addCustomDedicatedSong,
  advanceSecretResetTaps,
  computeMemoryFrameLayout,
  createInitialProgress,
  detectHorizontalSwipe,
  findNextLockedGiftId,
  getAdjacentTab,
  getGiftCardStatus,
  getGiftProgressSummary,
  getTabTransitionDirection,
  isDefaultMemorySlot,
  pickNextRandomItemId,
  removeCustomDedicatedSong,
  revealNextStanza,
  toggleSavedFavorite,
  toggleViewedGift,
  unlockGiftById,
} from './experienceState';

test('createInitialProgress respects autostart flag and resets all progress fields cleanly', () => {
  const normal = createInitialProgress(false);
  assert.equal(normal.hasEntered, false);
  assert.equal(normal.activeTab, 'carta');
  assert.equal(normal.revealedStanzas, 1);
  assert.equal(normal.lanternsReleased, 0);
  assert.deepEqual(normal.discoveredCouponIds, []);
  assert.deepEqual(normal.redeemedCouponIds, []);
  assert.deepEqual(normal.unlockedGiftIds, []);
  assert.deepEqual(normal.viewedGiftIds, []);
  assert.deepEqual(normal.savedFavoriteIds, []);
  assert.deepEqual(normal.customSongs, []);
  assert.deepEqual(normal.dayPlan, INITIAL_DAY_PLAN);

  const auto = createInitialProgress(true);
  assert.equal(auto.hasEntered, true);
});

test('getAdjacentTab clamps to bounds cleanly', () => {
  assert.equal(getAdjacentTab('carta', 'prev'), 'carta');
  assert.equal(getAdjacentTab('carta', 'next'), 'recuerdos');
  assert.equal(getAdjacentTab('recuerdos', 'next'), 'musica');
  assert.equal(getAdjacentTab('dia', 'prev'), 'musica');
  assert.equal(getAdjacentTab('regalos', 'next'), 'regalos');
});

test('revealNextStanza increments and clamps at totalCount', () => {
  assert.equal(revealNextStanza(1, 5), 2);
  assert.equal(revealNextStanza(5, 5), 5);
  assert.equal(revealNextStanza(0, 0), 0);
});

test('toggleSavedFavorite adds and removes item IDs deterministically', () => {
  const first = toggleSavedFavorite([], 'artist-morat');
  assert.deepEqual(first.nextIds, ['artist-morat']);
  assert.equal(first.saved, true);

  const second = toggleSavedFavorite(first.nextIds, 'artist-morat');
  assert.deepEqual(second.nextIds, []);
  assert.equal(second.saved, false);
});

test('addCustomDedicatedSong validates title and supports removal', () => {
  const ignored = addCustomDedicatedSong([], {
    title: '   ',
    artist: 'Morat',
    dedicatedBy: 'Darien → Jaqui',
    momentNote: 'Nota',
  });
  assert.equal(ignored.length, 0);

  const added = addCustomDedicatedSong(
    [],
    {
      title: 'Mi canción real',
      artist: 'Iván Cornejo',
      dedicatedBy: 'De los dos',
      momentNote: 'Para escuchar en el carro',
    },
    'song-1'
  );
  assert.equal(added.length, 1);
  assert.equal(added[0].id, 'song-1');

  const removed = removeCustomDedicatedSong(added, 'song-1');
  assert.equal(removed.length, 0);
});

test('sequential gift unlocking finds next locked gift and prevents duplicates', () => {
  const all = ['g1', 'g2', 'g3'];
  assert.equal(findNextLockedGiftId(all, []), 'g1');
  assert.equal(findNextLockedGiftId(all, ['g1']), 'g2');
  assert.equal(findNextLockedGiftId(all, ['g1', 'g2', 'g3']), null);
  assert.deepEqual(unlockGiftById(['g1'], 'g1'), ['g1']);
  assert.deepEqual(unlockGiftById(['g1'], 'g2'), ['g1', 'g2']);
});

test('getGiftCardStatus and getGiftProgressSummary keep received strictly within unlocked', () => {
  const all = ['g1', 'g2', 'g3', 'g4'];
  const unlocked = ['g1', 'g2'];
  // Even if stale storage had g3 marked viewed while locked, it must not count as received
  const viewed = ['g1', 'g3'];
  const nextLocked = findNextLockedGiftId(all, unlocked);

  assert.equal(getGiftCardStatus('g1', unlocked, viewed, nextLocked), 'received');
  assert.equal(getGiftCardStatus('g2', unlocked, viewed, nextLocked), 'unlocked');
  assert.equal(getGiftCardStatus('g3', unlocked, viewed, nextLocked), 'next');
  assert.equal(getGiftCardStatus('g4', unlocked, viewed, nextLocked), 'locked');

  const summary = getGiftProgressSummary(all, unlocked, viewed);
  assert.deepEqual(summary, {
    total: 4,
    unlockedCount: 2,
    receivedCount: 1,
    pendingDeliveryCount: 1,
    remainingLockedCount: 2,
  });
});

test('pickNextRandomItemId avoids repeating current item when multiple exist', () => {
  const ids = ['n1', 'n2', 'n3'];
  assert.equal(pickNextRandomItemId(ids, 'n1', 0), 'n2');
  assert.equal(pickNextRandomItemId(ids, 'n1', 0.99), 'n3');
  assert.equal(pickNextRandomItemId(['n1'], 'n1', 0.5), 'n1');
});

test('detectHorizontalSwipe ignores mostly-vertical scrolls and small jitters', () => {
  assert.equal(detectHorizontalSwipe(-70, 10), 'left');
  assert.equal(detectHorizontalSwipe(80, -15), 'right');
  assert.equal(detectHorizontalSwipe(-30, 5), null);
  assert.equal(detectHorizontalSwipe(-65, 90), null);
});

test('toggleViewedGift toggles viewed gift state deterministically', () => {
  const first = toggleViewedGift([], 'gift-ropa');
  assert.deepEqual(first.nextIds, ['gift-ropa']);
  assert.equal(first.viewed, true);

  const second = toggleViewedGift(first.nextIds, 'gift-ropa');
  assert.deepEqual(second.nextIds, []);
  assert.equal(second.viewed, false);
});

test('getTabTransitionDirection detects forward, backward, and none', () => {
  assert.equal(getTabTransitionDirection('carta', 'musica'), 'forward');
  assert.equal(getTabTransitionDirection('regalos', 'recuerdos'), 'backward');
  assert.equal(getTabTransitionDirection('carta', 'carta'), 'none');
});

test('advanceSecretResetTaps triggers only on the 3rd tap and resets counter', () => {
  const tap1 = advanceSecretResetTaps(0);
  assert.deepEqual(tap1, { nextCount: 1, triggered: false });

  const tap2 = advanceSecretResetTaps(tap1.nextCount);
  assert.deepEqual(tap2, { nextCount: 2, triggered: false });

  const tap3 = advanceSecretResetTaps(tap2.nextCount);
  assert.deepEqual(tap3, { nextCount: 0, triggered: true });
});

test('computeMemoryFrameLayout adapts frame aspect ratio and fit mode by photo orientation', () => {
  const unknown = computeMemoryFrameLayout(undefined);
  assert.equal(unknown.orientation, 'unknown');
  assert.equal(unknown.aspectRatio, '4 / 3');

  const portrait34 = computeMemoryFrameLayout({ width: 867, height: 1156 });
  assert.equal(portrait34.orientation, 'portrait');
  assert.equal(portrait34.aspectRatio, '750 / 1000');
  assert.equal(portrait34.fitMode, 'cover');
  assert.equal(portrait34.objectPosition, '50% 24%');

  const ultraTall = computeMemoryFrameLayout({ width: 720, height: 1280 });
  assert.equal(ultraTall.orientation, 'portrait');
  assert.equal(ultraTall.aspectRatio, '3 / 4');
  assert.equal(ultraTall.fitMode, 'contain');

  const square = computeMemoryFrameLayout({ width: 1080, height: 1080 });
  assert.equal(square.orientation, 'square');
  assert.equal(square.aspectRatio, '1 / 1');

  const landscape = computeMemoryFrameLayout({ width: 1600, height: 1200 });
  assert.equal(landscape.orientation, 'landscape');
  assert.equal(landscape.aspectRatio, '1333 / 1000');
  assert.equal(landscape.fitMode, 'cover');

  const panoramic = computeMemoryFrameLayout({ width: 2400, height: 900 });
  assert.equal(panoramic.orientation, 'landscape');
  assert.equal(panoramic.aspectRatio, '16 / 9');
  assert.equal(panoramic.fitMode, 'contain');
});

test('isDefaultMemorySlot distinguishes base 4 frames from newly added photos', () => {
  assert.equal(isDefaultMemorySlot('recuerdo-1'), true);
  assert.equal(isDefaultMemorySlot('recuerdo-4'), true);
  assert.equal(isDefaultMemorySlot('recuerdo-1796685423675'), false);
});
