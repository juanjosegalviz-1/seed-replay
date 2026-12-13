import test from 'node:test';
import assert from 'node:assert/strict';
import { RNG, mulberry32 } from 'seed-replay';

test('seed 42 reproduces the original simulation across mixed draws', () => {
  const rng = new RNG(42);
  assert.deepEqual(Array.from({ length: 5 }, () => rng.float() * 2 ** 32),
    [2581720956, 1925393290, 3661312704, 2876485805, 750819978]);
  assert.deepEqual(rng.shuffle(Object.freeze([1, 2, 3, 4])), [4, 2, 1, 3]);
  assert.equal(rng.int(1, 6), 6);
  assert.equal(rng.pick(['a', 'b']), 'a');
  assert.equal(rng.range(2, 6), 2.9996949369087815);
  assert.equal(rng.sign(), 1);
  assert.equal(rng.chance(0.5), false);
});

test('interleaved streams stay independent and wrap seeds to 32 bits', () => {
  const a = mulberry32(-1);
  const b = new RNG(0xffffffff);
  const other = new RNG(0);
  for (let i = 0; i < 100; i++) {
    other.float();
    assert.equal(a(), b.next());
  }
});

test('singleton ranges, empty collections and probability endpoints', () => {
  const rng = new RNG();
  assert.equal(rng.int(-2, -2), -2);
  assert.equal(rng.pick([]), undefined);
  assert.deepEqual(rng.shuffle([]), []);
  assert.equal(rng.chance(0), false);
  assert.equal(rng.chance(1), true);
});
