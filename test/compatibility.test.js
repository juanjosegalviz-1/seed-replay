import test from 'node:test';
import assert from 'node:assert/strict';
import { RNG } from 'seed-replay';

// Reference vectors captured from the published v0.1.0 release
// (`git show v0.1.0:index.js`). They pin replay compatibility, so any
// change to them means an existing seed no longer replays the same run.

const toUint32 = (value) => value * 2 ** 32;

test('boundary seeds replay the v0.1.0 reference draws', () => {
  const seeds = [0, 1, 0x100000000, 0x100000001];
  const expected = [
    [1144304738, 1416247, 958946056], // 0
    [2693262067, 11749833, 2265367787], // 1
    [1144304738, 1416247, 958946056], // 2**32 wraps to 0
    [2693262067, 11749833, 2265367787], // 2**32 + 1 wraps to 1
  ];

  assert.deepEqual(seeds.map((seed) => {
    const rng = new RNG(seed);
    return [rng.float(), rng.float(), rng.float()].map(toUint32);
  }), expected);
});

test('4096 draws from the uint32 seed limits match the v0.1.0 digest', () => {
  // FNV-1a over the raw 32-bit draws so the digest depends on order.
  const digestStream = (seed) => {
    const rng = new RNG(seed);
    let digest = 2166136261;
    const samples = [];
    for (let i = 0; i < 4096; i++) {
      const value = toUint32(rng.float());
      digest = Math.imul(digest ^ value, 16777619) >>> 0;
      if (i === 0 || i === 2047 || i === 4095) samples.push(value);
    }
    return [digest, ...samples];
  };

  assert.deepEqual([0, 0xffffffff].map(digestStream), [
    [2452438379, 1144304738, 3771928818, 2857791827],
    [3356413995, 3850105811, 870854240, 1744834087],
  ]);
});

test('next keeps its stream when passed around as a callback', () => {
  const rng = new RNG(0xdeadbeef);
  const { next } = rng;

  assert.deepEqual(
    [next(), next(), next(), next(), ...[0, 1, 2, 3].map(next)].map(toUint32),
    [4043151706, 1147597007, 3315858022, 1538288752,
      2042435954, 3600176436, 484360372, 1362401224],
  );
  // Wrapper methods still advance the same underlying stream.
  assert.equal(toUint32(rng.float()), 379893202);
});
