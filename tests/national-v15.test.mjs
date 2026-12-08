import test from 'node:test';
import assert from 'node:assert/strict';
import '../public/js/domain/logic.js';
const progress = globalThis.ShuffleLogic.nationalCatalogueProgress;
test('catalogue progress compares watched films against the full reported total', () => {
  assert.deepEqual(progress(100, 9100), {remaining:9000, fraction:100/9100});
  assert.deepEqual(progress(10000, 9100), {remaining:0, fraction:1});
});
test('unknown data is not treated as zero watched or zero catalogue films', () => {
  assert.deepEqual(progress(null, 9100), {remaining:null, fraction:null});
  assert.deepEqual(progress(100, null), {remaining:null, fraction:null});
  assert.deepEqual(progress(0, 0), {remaining:0, fraction:null});
});
