import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SECRET_COUPONS,
  canTriggerSecretMiniGame,
  getCouponCollectionSummary,
  toggleRedeemedCoupon,
  unlockSecretCoupon,
} from './secretCoupons';

test('SECRET_COUPONS includes all 6 interactive Easter-egg rewards', () => {
  assert.equal(SECRET_COUPONS.length, 6);
  const ids = new Set(SECRET_COUPONS.map((c) => c.id));
  assert.ok(ids.has('coupon-carta-peel'));
  assert.ok(ids.has('coupon-mandarina-drop'));
  assert.ok(ids.has('coupon-cinnamoroll-catch'));
  assert.ok(ids.has('coupon-cantoya-especial'));
  assert.ok(ids.has('coupon-recuerdos-flash'));
  assert.ok(ids.has('coupon-musica-vinilo'));
});

test('unlockSecretCoupon prevents duplicates and reports isNew accurately', () => {
  const first = unlockSecretCoupon([], 'coupon-mandarina-drop');
  assert.equal(first.isNew, true);
  assert.deepEqual(first.nextIds, ['coupon-mandarina-drop']);

  const duplicate = unlockSecretCoupon(first.nextIds, 'coupon-mandarina-drop');
  assert.equal(duplicate.isNew, false);
  assert.deepEqual(duplicate.nextIds, ['coupon-mandarina-drop']);
});

test('toggleRedeemedCoupon only allows redeeming discovered coupons and computes accurate summary', () => {
  const lockedAttempt = toggleRedeemedCoupon([], [], 'coupon-carta-peel');
  assert.equal(lockedAttempt.redeemed, false);
  assert.deepEqual(lockedAttempt.nextIds, []);

  const discovered = ['coupon-carta-peel', 'coupon-cinnamoroll-catch'];
  const redeemed = toggleRedeemedCoupon([], discovered, 'coupon-carta-peel');
  assert.equal(redeemed.redeemed, true);
  assert.deepEqual(redeemed.nextIds, ['coupon-carta-peel']);

  const summary = getCouponCollectionSummary(discovered, [
    ...redeemed.nextIds,
    'coupon-cantoya-especial', // stale locked ID must be ignored
  ]);
  assert.deepEqual(summary, {
    total: 6,
    discoveredCount: 2,
    redeemedCount: 1,
    remainingCount: 4,
  });
});

test('canTriggerSecretMiniGame blocks re-triggering until progress is reset', () => {
  assert.equal(canTriggerSecretMiniGame([], 'coupon-cantoya-especial'), true);
  assert.equal(
    canTriggerSecretMiniGame(['coupon-cantoya-especial'], 'coupon-cantoya-especial'),
    false
  );
  // Other undiscovered mini-games remain available
  assert.equal(
    canTriggerSecretMiniGame(['coupon-cantoya-especial'], 'coupon-musica-vinilo'),
    true
  );
});
