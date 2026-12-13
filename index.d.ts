/**
 * Creates a Mulberry32 pseudo-random number generator.
 *
 * @param seed Seed value, coerced to an unsigned 32-bit integer.
 * @returns A function that returns the next number in the interval `[0, 1)`.
 */
export function mulberry32(seed: number): () => number;

/**
 * Deterministic pseudo-random number generator with a replayable state.
 *
 * Every instance owns an independent Mulberry32 stream. The generator is
 * predictable and is not suitable for cryptographic use.
 */
export class RNG {
  /**
   * Creates a generator with the given seed.
   *
   * @param seed Seed value, coerced to an unsigned 32-bit integer. Defaults to `1`.
   */
  constructor(seed?: number);

  /** Returns the next number in the interval `[0, 1)`. */
  next: () => number;

  /** Returns the next number in the interval `[0, 1)`. */
  float(): number;

  /** Returns a linearly interpolated number between `a` and `b`. */
  range(a: number, b: number): number;

  /** Returns an integer between `a` and `b`, inclusive. */
  int(a: number, b: number): number;

  /** Returns one element of `arr`, or `undefined` if `arr` is empty. */
  pick<T>(arr: readonly T[]): T | undefined;

  /** Returns `true` with probability `p`, where `p` is between `0` and `1`. */
  chance(p: number): boolean;

  /** Returns `-1` or `1` with equal probability. */
  sign(): -1 | 1;

  /** Returns a shallow shuffled copy of `arr` using Fisher–Yates. */
  shuffle<T>(arr: readonly T[]): T[];

  /**
   * Returns the current generator position as an unsigned 32-bit integer.
   * The value can be passed to {@link RNG.setState} to resume from this point.
   */
  getState(): number;

  /**
   * Restores a position previously returned by {@link RNG.getState}.
   *
   * @param state Unsigned 32-bit integer between `0` and `0xffffffff`.
   * @throws {TypeError} If `state` is not a number.
   * @throws {RangeError} If `state` is not an integer in the uint32 range.
   */
  setState(state: number): void;

  /** Returns an independent generator positioned at the same state. */
  clone(): RNG;
}
