# seed-replay

Reproduce a procedural map or a failing simulation from one integer seed.
This dependency-free ES module was extracted from a browser game. Each
generator owns its state, so unrelated draws never change another stream.

## Try it

From the repository root with Node.js 22 or 24, run `npm test` and
`npm run demo -- 42`. Repeat with the same seed to replay the route.
No installation or build step is required.

Copy `index.js` and `LICENSE` into your project. In a browser module or Node ESM:

```js
import { RNG } from './index.js';

const terrain = new RNG(42);
const weather = new RNG(7727);
const order = terrain.shuffle(['forest', 'lake', 'desert']);
console.log(order, weather.chance(0.25));
```

To reproduce a bug, record the seed, library version, input arrays in order,
and the exact sequence of calls. Adding one draw changes subsequent results.
Use separate streams for independent systems.

## API

`new RNG(seed = 1)` converts the numeric seed to an unsigned 32-bit integer.
`mulberry32(seed)` returns just the draw function.

| Method | Result |
| --- | --- |
| `float()` or `next()` | Number in `[0, 1)` |
| `range(a, b)` | Linear interpolation from `a` toward `b` |
| `int(a, b)` | Integer, both endpoints included |
| `pick(array)` | One element, or `undefined` for an empty array |
| `chance(p)` | Boolean for probability `p` from 0 to 1 |
| `sign()` | `-1` or `1` |
| `shuffle(array)` | Shallow shuffled copy using Fisher–Yates |

Use finite ordered bounds and small integer ranges for `int`. Arguments are
not validated. The 32-bit generator is predictable and unsuitable for secrets.

## Contributing

For replay issues, include a minimal script, expected and actual output, and
runtime version. Add regression tests under `test/` and run `npm test` before
opening a pull request. Changes to existing seeded sequences break replay
compatibility; flag them explicitly.

## Credits

MIT license. [Mulberry32](https://gist.github.com/tommyettinger/46a874533244883189143505d203312c)
by Tommy Ettinger; [public-domain JS reference by bryc](https://github.com/bryc/code/blob/master/jshash/PRNGs.md#mulberry32).
