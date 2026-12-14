import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeCelestialLanternFlightPlan,
  computeLanternFlightPlan,
} from './lanternFlight.ts';

test('computeLanternFlightPlan climbs past the top of tall mobile closing cards', () => {
  const containerHeightPx = 1240;
  const launchBottomPx = 420;

  for (let idx = 0; idx < 5; idx += 1) {
    const plan = computeLanternFlightPlan({
      containerHeightPx,
      launchBottomPx,
      index: idx,
    });

    // At the end of the animation, top reaches past containerHeightPx (above the heading)
    const finalAltitudeFromBottom = plan.startBottomPx + plan.riseDistancePx;
    assert.ok(
      finalAltitudeFromBottom > containerHeightPx + 80,
      `Lantern ${idx} should travel past top edge (${finalAltitudeFromBottom} > ${containerHeightPx + 80})`
    );
    assert.ok(plan.fadeOutStartSec >= plan.durationSec * 0.72);
    assert.ok(plan.durationSec >= 6.8 && plan.durationSec <= 13);
  }
});

test('computeLanternFlightPlan handles desktop height and clamps invalid inputs', () => {
  const desktopPlan = computeLanternFlightPlan({
    containerHeightPx: 620,
    launchBottomPx: 64,
    index: 1,
  });

  assert.ok(desktopPlan.startBottomPx + desktopPlan.riseDistancePx > 620);

  const fallbackPlan = computeLanternFlightPlan({
    containerHeightPx: Number.NaN,
    launchBottomPx: -50,
    index: 0,
  });

  assert.ok(fallbackPlan.riseDistancePx >= 480);
  assert.ok(fallbackPlan.startBottomPx >= 12);
});

test('computeCelestialLanternFlightPlan spans the full height up to the top border', () => {
  const plan = computeCelestialLanternFlightPlan(1220, 410);
  assert.equal(plan.startBottomPx, 410);
  assert.ok(plan.startBottomPx + plan.riseDistancePx > 1220);
  assert.ok(plan.leg1Y < 0 && plan.leg2Y < plan.leg1Y && plan.leg3Y < plan.leg2Y);
});
