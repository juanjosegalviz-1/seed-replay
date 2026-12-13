import { RNG } from './index.js';

const seed = Number(process.argv[2] ?? 42);
if (!Number.isSafeInteger(seed)) throw new TypeError('Expected an integer seed');
const rng = new RNG(seed);
const route = rng.shuffle(['forest', 'lake', 'desert', 'mountain']);
console.log({ seed, route, weather: rng.pick(['sun', 'rain', 'fog']) });
