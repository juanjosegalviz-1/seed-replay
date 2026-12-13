# Changelog

All notable changes to this project are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions use
[Semantic Versioning](https://semver.org/).

## [0.2.0] - 2026-12-13

### Added

- `RNG#getState(): number` returns the current position as an unsigned 32-bit
  integer, so a run can be recorded mid-stream.
- `RNG#setState(state: number): void` restores that position from a uint32 and
  rejects invalid values with `TypeError` or `RangeError`.
- `RNG#clone(): RNG` returns an independent generator at the same position.
- `index.d.ts` type declarations for the public API, including the new methods.
- `demo/index.html`, a browser demo for seeded draws and saving and restoring checkpoints,
  published to GitHub Pages at <https://juanjosegalviz-1.github.io/seed-replay/demo/>.

### Changed

- README documents GitHub installation at `#v0.2.0`, JSON replay reports with
  `getState()`/`setState()`, `clone()`, TypeScript usage, the live demo, the CI
  badge and collaboration guidelines.

### Compatibility

- Existing seeded sequences are unchanged: the same seed and call order produce
  the same numbers as 0.1.0.
- State is the Mulberry32 32-bit value; changing how it is stored or advanced
  is a breaking change for recorded replay reports.

## [0.1.0] - 2026-12-13

### Added

- Initial extraction of `mulberry32` and the `RNG` class from a browser game.
- `float`/`next`, `range`, `int`, `pick`, `chance`, `sign` and immutable
  `shuffle` using Fisher–Yates.
- Node test suite and GitHub Actions CI on Node.js 22 and 24.
