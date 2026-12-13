import test from 'node:test';
import assert from 'node:assert/strict';
import { RNG, mulberry32 } from 'seed-replay';

const UINT32_MAX = 0xffffffff;
const SEED_42_FLOATS = [
  0.6011037519201636,
  0.44829055899754167,
  0.8524657934904099,
  0.6697340414393693,
  0.17481389874592423,
];
const SEED_42_STATES = [42, 1831565855, 3663131668, 1199730185, 3031295998, 567894515];

test('getState exposes the unsigned 32-bit state and advances on each draw', () => {
  const rng = new RNG(42);
  assert.equal(rng.getState(), SEED_42_STATES[0]);

  for (let i = 0; i < SEED_42_FLOATS.length; i++) {
    assert.equal(rng.float(), SEED_42_FLOATS[i]);
    assert.equal(rng.getState(), SEED_42_STATES[i + 1]);
    assert.ok(Number.isInteger(rng.getState()));
    assert.ok(rng.getState() >= 0 && rng.getState() <= UINT32_MAX);
  }

  assert.equal(new RNG(-1).getState(), UINT32_MAX);
  assert.equal(new RNG(0).getState(), 0);
});

test('resumes exactly from a JSON-serialized state', () => {
  const original = new RNG(0xdecafbad);
  for (let i = 0; i < 17; i++) original.float();

  const saved = JSON.parse(JSON.stringify({ state: original.getState() })).state;
  const resumed = new RNG(0);
  resumed.setState(saved);

  assert.equal(resumed.getState(), original.getState());
  const expected = Array.from({ length: 32 }, () => original.float());
  const actual = Array.from({ length: 32 }, () => resumed.float());
  assert.deepEqual(actual, expected);
  assert.equal(resumed.getState(), original.getState());
});

test('setState rewinds and replays an already consumed sequence', () => {
  const rng = new RNG(2024);
  for (let i = 0; i < 5; i++) rng.float();
  const checkpoint = rng.getState();
  const first = Array.from({ length: 10 }, () => rng.float());

  rng.setState(checkpoint);
  const second = Array.from({ length: 10 }, () => rng.float());
  assert.deepEqual(second, first);
});

test('clone creates an independent stream from the same state', () => {
  const rng = new RNG(777);
  for (let i = 0; i < 9; i++) rng.float();

  const start = rng.getState();
  const clone = rng.clone();
  assert.notEqual(clone, rng);
  assert.ok(clone instanceof RNG);
  assert.equal(clone.getState(), start);

  const reference = new RNG(0);
  reference.setState(start);
  for (let i = 0; i < 16; i++) {
    const expected = reference.float();
    assert.equal(rng.float(), expected);
    assert.equal(clone.float(), expected);
  }

  clone.float();
  clone.float();
  rng.float();
  assert.notEqual(clone.getState(), rng.getState());

  clone.setState(start);
  assert.equal(clone.getState(), start);
  assert.notEqual(rng.getState(), start);
});

test('setState rejects invalid states without mutating the generator', () => {
  const rng = new RNG(123);
  rng.float();
  const before = rng.getState();

  const typeErrors = [undefined, null, '42', 42n, {}, [], true, () => {}, new Number(42)];
  for (const invalid of typeErrors) {
    assert.throws(() => rng.setState(invalid), TypeError);
    assert.equal(rng.getState(), before);
  }

  const rangeErrors = [NaN, Infinity, -Infinity, 1.5, -1, -42, 0x100000000, Number.MAX_SAFE_INTEGER];
  for (const invalid of rangeErrors) {
    assert.throws(() => rng.setState(invalid), RangeError);
    assert.equal(rng.getState(), before);
  }

  assert.equal(rng.setState(0), undefined);
  assert.equal(rng.getState(), 0);
  assert.equal(rng.setState(UINT32_MAX), undefined);
  assert.equal(rng.getState(), UINT32_MAX);
});

test('bit-for-bit compatibility and extractable next', () => {
  const rng = new RNG(42);
  const next = rng.next;
  assert.equal(typeof next, 'function');
  assert.deepEqual(
    Array.from({ length: SEED_42_FLOATS.length }, () => next()),
    SEED_42_FLOATS,
  );
  assert.equal(rng.getState(), 567894515);

  const detached = new RNG(42).next;
  const peer = new RNG(42);
  for (let i = 0; i < 100; i++) {
    assert.equal(detached(), peer.float());
  }

  const bare = mulberry32(42);
  const owned = new RNG(42);
  for (let i = 0; i < 100; i++) {
    assert.equal(bare(), owned.float());
  }
});
