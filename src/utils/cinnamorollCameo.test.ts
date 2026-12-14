import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CAMEO_PLACEMENTS,
  CAMEO_REGULAR_DIALOGUES,
  CAMEO_UPSIDE_DOWN_DIALOGUES,
  getNextCameoAppearance,
} from './cinnamorollCameo';

test('Cinnamoroll covers all 4 viewport edges and includes upside-down placements', () => {
  const edges = new Set(CAMEO_PLACEMENTS.map((p) => p.edge));
  assert.deepEqual(edges, new Set(['top', 'bottom', 'left', 'right']));

  const upsideDownCount = CAMEO_PLACEMENTS.filter((p) => p.upsideDown).length;
  assert.ok(upsideDownCount >= 3, 'Should include multiple upside-down top placements');
  assert.ok(
    CAMEO_REGULAR_DIALOGUES.length + CAMEO_UPSIDE_DOWN_DIALOGUES.length >= 16,
    'Should include a rich pool of dialogues'
  );
});

test('getNextCameoAppearance cycles placements without repeating consecutive edges/spots', () => {
  const seenPlacements = new Set<string>();
  let prevId = '';

  for (let step = 0; step < CAMEO_PLACEMENTS.length; step++) {
    const appearance = getNextCameoAppearance(step, 0);
    assert.notEqual(appearance.placement.id, prevId);
    prevId = appearance.placement.id;
    seenPlacements.add(appearance.placement.id);

    if (appearance.placement.upsideDown) {
      assert.ok(CAMEO_UPSIDE_DOWN_DIALOGUES.includes(appearance.dialogue));
    } else {
      assert.ok(CAMEO_REGULAR_DIALOGUES.includes(appearance.dialogue));
    }
  }

  assert.equal(seenPlacements.size, CAMEO_PLACEMENTS.length);
});
