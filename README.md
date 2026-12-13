# seed-replay

[![Test](https://github.com/juanjosegalviz-1/seed-replay/actions/workflows/test.yml/badge.svg)](https://github.com/juanjosegalviz-1/seed-replay/actions/workflows/test.yml)

Reproduce a procedural map or a failing simulation from one integer seed.
This dependency-free ES module was extracted from a browser game. Each
generator owns its state, so unrelated draws never change another stream.

**Live demo:** [juanjosegalviz-1.github.io/seed-replay/demo](https://juanjosegalviz-1.github.io/seed-replay/demo/)

## Install from GitHub

The package is distributed from this repository and is not published to the
npm registry. Install the v0.2.0 tag as a git dependency:

```bash
npm install github:juanjosegalviz-1/seed-replay#v0.2.0
```

Or vendor it: clone the tag and copy `index.js`, `index.d.ts` and `LICENSE`
into your project.

```bash
git clone --branch v0.2.0 https://github.com/juanjosegalviz-1/seed-replay.git
```

Requires an ESM runtime or bundler. Node.js 22 and 24 are tested.

## Quick start

```js
import { RNG } from 'seed-replay';

const terrain = new RNG(42);
const weather = new RNG(7727);
const order = terrain.shuffle(['forest', 'lake', 'desert']);
console.log(order, weather.chance(0.25));
```

## Replay a failing run

Record the seed, library version and the state at the point you want to resume.
This snippet runs as written:

```js
import { RNG } from 'seed-replay';

const rng = new RNG(42);
rng.float(); // any draws before the checkpoint
const checkpoint = JSON.stringify({ seed: 42, state: rng.getState() });

const afterCheckpoint = rng.float(); // the draw to reproduce

const saved = JSON.parse(checkpoint);
const replay = new RNG(saved.seed);
replay.setState(saved.state);

const replayed = replay.float();
console.log({ afterCheckpoint, replayed, equal: replayed === afterCheckpoint });
if (replayed !== afterCheckpoint) throw new Error('replay diverged');
```

State is an unsigned 32-bit integer, so JSON stores it exactly; the restored
generator repeats the next draw.

`clone()` forks a run without advancing the original:

```js
const preview = rng.clone();
const nextRoll = preview.int(1, 6);
// rng has not moved
```

## API

`new RNG(seed = 1)` converts the seed to an unsigned 32-bit integer.
`mulberry32(seed)` returns a draw function that can be called directly.

| Method | Result |
| --- | --- |
| `float()` or `next()` | Number in `[0, 1)` |
| `range(a, b)` | Linear interpolation from `a` toward `b` |
| `int(a, b)` | Integer, both endpoints included |
| `pick(array)` | One element, or `undefined` for an empty array |
| `chance(p)` | Boolean for probability `p` from 0 to 1 |
| `sign()` | `-1` or `1` |
| `shuffle(array)` | Shallow shuffled copy using Fisher–Yates |
| `getState(): number` | Current position as an unsigned 32-bit integer |
| `setState(state): void` | Restores a position from a uint32; throws on invalid values |
| `clone(): RNG` | Independent generator at the same position |

`setState` accepts only integers from `0` to `0xffffffff`; pass values from
`getState()` as-is. Unlike the constructor seed, it does not wrap: other types
throw `TypeError`, and non-integers or out-of-range numbers throw `RangeError`.

`int(a, b)` assumes finite ordered bounds and small integer ranges; unlike
`setState`, its arguments are not validated. The 32-bit generator is
predictable and unsuitable for secrets.

## TypeScript

Type declarations ship in `index.d.ts`; no `@types/` package is needed.

```ts
import { RNG } from 'seed-replay';

const rng: RNG = new RNG(42);
const state: number = rng.getState();
rng.setState(state);
const copy: RNG = rng.clone();
```

## Demo

The demo runs at <https://juanjosegalviz-1.github.io/seed-replay/demo/>.

To serve `demo/index.html` locally, start a static server from the repository
root; ES modules do not load over `file://`:

```bash
npx --yes serve .
```

Open <http://localhost:3000/demo/>. `python -m http.server 8000` works too,
then open <http://localhost:8000/demo/>.

## Tests and example

`npm test` runs `node --test` on Node.js 22 or 24, as in CI.
`npm run demo -- 42` runs the Node example. No build step is required.

## Replay compatibility

- Same seed, version and call order produce the same numbers; v0.1.0 sequences
  remain valid in v0.2.0.
- Adding or reordering a draw changes every later result. Treat changes to draw
  order, shuffle algorithm or state layout as breaking and note them in the
  changelog.
- Use separate streams for independent systems.

## Contributing

Fork the repository and create a branch per change. Add regression tests under
`test/` and run `npm test` before opening a pull request. For replay bugs,
include the seed, package version, `getState()` value (v0.2.0+), the call
sequence and the expected versus actual output. Flag any change that alters
existing seeded sequences as breaking.

## Project

[@juanjosegalviz-1](https://github.com/juanjosegalviz-1) is the project owner:
reviews and merges pull requests, sets release scope, and maintains the
versioning and replay-compatibility policy above.

## Credits

MIT license. [Mulberry32](https://gist.github.com/tommyettinger/46a874533244883189143505d203312c)
by Tommy Ettinger; [public-domain JS reference by bryc](https://github.com/bryc/code/blob/master/jshash/PRNGs.md#mulberry32).
See `LICENSE` for the full text.
