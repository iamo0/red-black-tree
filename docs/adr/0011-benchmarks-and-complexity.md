# ADR-0011: Benchmarks and deterministic complexity tests

- Status: Accepted

## Context
We need both: (a) a fast complexity regression in CI, and (b) real performance
measurements on a specific machine.

## Decision

**Deterministic complexity checks** (`red-black-tree.complexity.test.ts`):
- a counting comparator counts comparisons;
- for `n ∈ {1_000, 10_000, 100_000}` check `comparesPerOp ≤ 2·log2(n+1)`;
- for `find`, additionally `comparesPerOp ≤ height`;
- values are pinned via `toMatchSnapshot()`.

**Benchmarks** (`red-black-tree.bench.ts`):
- `WARMUP = 3`, `RUNS = 7`, median taken;
- baseline is a per-machine JSON in `baselines/<platform>-<arch>-<cpu>.json`;
- normal mode — compare against baseline, ±15% treated as noise;
- `BENCH_SAVE=1` — overwrite this machine's file;
- growth bounds: `LOG_GROWTH_LIMIT = 4` (×10 n → at most ×4 time),
  `PER_ELEMENT_GROWTH_LIMIT = 2.5` (for traversals).

## Consequences
- CI runs only `complexity` (deterministic).
- Benchmarks run locally, compared against the saved baseline.
