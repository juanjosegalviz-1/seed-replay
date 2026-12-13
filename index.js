// Mulberry32 by Tommy Ettinger, based on bryc's public-domain JavaScript port.
function assertValidState(state) {
  if (typeof state !== 'number') {
    throw new TypeError('RNG state must be an unsigned 32-bit integer');
  }
  if (!Number.isInteger(state) || state < 0 || state > 0xffffffff) {
    throw new RangeError('RNG state must be an integer between 0 and 0xffffffff');
  }
}

function createMulberry32(seed) {
  let a = seed >>> 0;

  const next = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  return {
    next,
    getState: () => a >>> 0,
    setState(state) {
      assertValidState(state);
      a = state >>> 0;
    },
  };
}

export function mulberry32(seed) {
  return createMulberry32(seed).next;
}

export class RNG {
  #generator;

  constructor(seed = 1) {
    this.#generator = createMulberry32(seed);
    // Own property, not a prototype method: `const next = rng.next` keeps
    // working and still advances this generator's state.
    this.next = this.#generator.next;
  }

  getState() { return this.#generator.getState(); }
  setState(state) { this.#generator.setState(state); }

  clone() {
    const copy = new RNG(0);
    copy.setState(this.getState());
    return copy;
  }

  float() { return this.next(); }
  range(a, b) { return a + (b - a) * this.next(); }
  int(a, b) { return Math.floor(this.range(a, b + 1)); }
  pick(arr) { return arr[Math.floor(this.next() * arr.length)]; }
  chance(p) { return this.next() < p; }
  sign() { return this.next() < 0.5 ? -1 : 1; }
  shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
}
