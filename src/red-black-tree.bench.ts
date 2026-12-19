import { describe, it, expect, beforeAll, afterAll } from 'bun:test';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import { dirname, join, relative } from 'node:path';
import { RBTree } from './red-black-tree';
import { filled, makeRng, numCmp, shuffled } from './test-helpers';

const SIZES = [1_000, 10_000, 100_000];
const WARMUP = 3;
const RUNS = 7;
const TIMEOUT_MS = 60_000;

const LOG_GROWTH_LIMIT = 4;
const PER_ELEMENT_GROWTH_LIMIT = 2.5;

const SAVE_MODE = process.env.BENCH_SAVE === '1';
const NOISE = 0.15;

type Results = Record<string, Record<string, number>>;

interface Baseline {
  bun: string
  cpu: string
  platform: string
  arch: string
  results: Results
}

interface Timed {
  (): number
}

interface Setup {
  (): Timed
}

interface Prepare {
  (n: number): Setup
}

interface BunRuntime {
  gc(force: boolean): void
}

const cpu = os.cpus()[0]?.model ?? 'unknown';
const slug = (text: string) => text
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '');
const BASELINE_PATH = join(import.meta.dir, 'baselines', `${os.platform()}-${os.arch()}-${slug(cpu)}.json`);

function readBaseline(): Baseline | null {
  return existsSync(BASELINE_PATH)
    ? (JSON.parse(readFileSync(BASELINE_PATH, 'utf-8')) as Baseline)
    : null;
}

const baseline = SAVE_MODE ? null : readBaseline();
const results: Results = {};

const median = (xs: number[]) => [...xs]
  .sort((a, b) => a - b)
  [Math.floor(xs.length / 2)]!;
const gc = () => (globalThis as { Bun?: BunRuntime }).Bun?.gc(true);

function percent(now: number, before: number) {
  const delta = now / before - 1;
  const rounded = Math.round(delta * 100);
  const text = `${rounded > 0 ? '+' : ''}${rounded}%`;

  return Math.abs(delta) <= NOISE
    ? text
    : `${text}, ${delta > 0 ? 'slower' : 'faster'}`;
}

function nsPerOp(prepare: Prepare, n: number): number {
  const setup = prepare(n);
  const samples: number[] = [];

  for (let i = 0; i < WARMUP + RUNS; i++) {
    const timed = setup();
    gc();
    const start = performance.now();
    const ops = timed();
    const ms = performance.now() - start;

    if (i >= WARMUP) {
      samples.push((ms * 1e6) / ops);
    }
  }

  return median(samples);
}

function growth(name: string, prepare: Prepare): number {
  const times = SIZES.map((n) => nsPerOp(prepare, n));
  const ratio = times[times.length - 1]! / times[times.length - 2]!;
  results[name] = Object.fromEntries(SIZES.map((n, i) => [String(n), Math.round(times[i]!)]));

  const before = baseline?.results[name];
  const row = SIZES.map((n, i) => {
    const prev = before?.[String(n)];

    return `n=${n}: ${times[i]!.toFixed(0)} ns${prev ? ` (${percent(times[i]!, prev)})` : ''}`;
  }).join(', ');
  console.log(`${name} — ${row}; growth at n ×10: ×${ratio.toFixed(2)}`);

  return ratio;
}

const shown = relative(process.cwd(), BASELINE_PATH);

beforeAll(() => {
  if (SAVE_MODE) {
    return;
  }

  if (baseline === null) {
    console.log(`baseline for this machine not found (${shown}). Create: bun run bench:save`);
  } else if (baseline.bun !== Bun.version) {
    console.log(`Warning: baseline captured on bun ${baseline.bun}, now ${Bun.version}; comparison may be inaccurate (${shown})`);
  } else {
    console.log(`baseline: ${shown}`);
  }
});

afterAll(() => {
  if (!SAVE_MODE) {
    return;
  }

  const previous = readBaseline();
  const keep = previous?.bun === Bun.version ? previous.results : {};
  const saved: Baseline = {
    bun: Bun.version,
    cpu,
    platform: os.platform(),
    arch: os.arch(),
    results: { ...keep, ...results },
  };

  mkdirSync(dirname(BASELINE_PATH), { recursive: true });
  writeFileSync(BASELINE_PATH, JSON.stringify(saved, null, 2) + '\n');
  console.log(`baseline saved: ${shown}`);
});

describe('RedBlackTree: time growth with increasing n (benchmark, not deterministic)', () => {
  describe('insert: random order', () => {
    it('per-insert time grows no faster than O(log n)', () => {
      const ratio = growth('insert, random order', (n) => {
        const keys = shuffled(n);

        return () => () => {
          const tree = new RBTree<number>(numCmp);
          for (const key of keys) {
            tree.insert(key);
          }

          return n;
        };
      });

      expect(ratio).toBeLessThan(LOG_GROWTH_LIMIT);
    }, TIMEOUT_MS);
  });

  describe('insert: ascending keys', () => {
    it('per-insert time grows no faster than O(log n)', () => {
      const ratio = growth('insert, ascending', (n) => {
        const keys = Array.from({ length: n }, (_, i) => i);

        return () => () => {
          const tree = new RBTree<number>(numCmp);
          for (const key of keys) {
            tree.insert(key);
          }

          return n;
        };
      });

      expect(ratio).toBeLessThan(LOG_GROWTH_LIMIT);
    }, TIMEOUT_MS);
  });

  describe('find: all keys present', () => {
    it('per-search time grows no faster than O(log n)', () => {
      const ratio = growth('find, all keys present', (n) => {
        const tree = filled(shuffled(n), numCmp);
        const probes = shuffled(n, 2);

        return () => () => {
          for (const key of probes) {
            tree.has(key);
          }

          return n;
        };
      });

      expect(ratio).toBeLessThan(LOG_GROWTH_LIMIT);
    }, TIMEOUT_MS);
  });

  describe('find: keys absent', () => {
    it('per-failed-search time grows no faster than O(log n)', () => {
      const ratio = growth('find, keys absent', (n) => {
        const tree = filled(shuffled(n), numCmp);
        const probes = shuffled(n, 2).map((key) => key + n);

        return () => () => {
          for (const key of probes) {
            tree.has(key);
          }

          return n;
        };
      });

      expect(ratio).toBeLessThan(LOG_GROWTH_LIMIT);
    }, TIMEOUT_MS);
  });

  describe('delete: all keys in random order', () => {
    it('per-delete time grows no faster than O(log n)', () => {
      const ratio = growth('delete, all keys', (n) => {
        const keys = shuffled(n);
        const order = shuffled(n, 3);

        return () => {
          const tree = filled(keys, numCmp);

          return () => {
            for (const key of order) {
              tree.delete(key);
            }

            return n;
          };
        };
      });

      expect(ratio).toBeLessThan(LOG_GROWTH_LIMIT);
    }, TIMEOUT_MS);
  });

  describe('mixed: 50% insert / 50% delete', () => {
    it('per-operation time grows no faster than O(log n)', () => {
      const ratio = growth('mixed, insert/delete', (n) => {
        const base = shuffled(n);
        const rnd = makeRng(4);
        const ops = Array.from({ length: n }, () => ({
          insert: rnd() < 0.5,
          key: Math.floor(rnd() * n * 2),
        }));

        return () => {
          const tree = filled(base, numCmp);

          return () => {
            for (const op of ops) {
              if (op.insert) {
                tree.insert(op.key);
              } else {
                tree.delete(op.key);
              }
            }

            return n;
          };
        };
      });

      expect(ratio).toBeLessThan(LOG_GROWTH_LIMIT);
    }, TIMEOUT_MS);
  });

  describe('for...of', () => {
    it('per-element time stays roughly constant', () => {
      const ratio = growth('for...of, per element', (n) => {
        const tree = filled(shuffled(n), numCmp);

        return () => () => {
          let count = 0;
          for (const _ of tree) {
            count++;
          }

          return count;
        };
      });

      expect(ratio).toBeLessThan(PER_ELEMENT_GROWTH_LIMIT);
    }, TIMEOUT_MS);
  });

  describe('bfs', () => {
    it('per-element time stays roughly constant', () => {
      const ratio = growth('bfs, per element', (n) => {
        const tree = filled(shuffled(n), numCmp);

        return () => () => {
          let count = 0;
          tree.bfs((node) => {
            count++;

            return true;
          });

          return count;
        };
      });

      expect(ratio).toBeLessThan(PER_ELEMENT_GROWTH_LIMIT);
    }, TIMEOUT_MS);
  });
});
