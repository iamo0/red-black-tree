import { describe, it, expect } from 'bun:test';
import { RBTree } from './red-black-tree';
import { filled, makeRng, shuffled } from './test-helpers';

const SIZES = [1_000, 10_000, 100_000];
const WARMUP = 3; // прогревочные прогоны (JIT), в результат не входят
const RUNS = 7; // замеры; берём медиану
const TIMEOUT_MS = 60_000;

// Рост времени на операцию при увеличении n в 10 раз:
// O(log n) → примерно ×1.2–2.5, O(n) → ×10.
// Границы выбраны так, чтобы шум не ронял тест, а скрытый линейный проход — ронял.
const LOG_GROWTH_LIMIT = 4;
const PER_ELEMENT_GROWTH_LIMIT = 2.5;

const numCmp = (a: number, b: number) => a - b;

// Timed — то, что засекаем; возвращает число выполненных операций.
// Setup — то, что НЕ засекаем: строит свежее состояние для каждого замера и возвращает Timed.
type Timed = () => number;
type Setup = () => Timed;

const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)]!;
const gc = () => (globalThis as { Bun?: { gc(force: boolean): void } }).Bun?.gc(true);

function nsPerOp(prepare: (n: number) => Setup, n: number): number {
  const setup = prepare(n);
  const samples: number[] = [];

  for (let i = 0; i < WARMUP + RUNS; i++) {
    const timed = setup();
    gc(); // мусор прошлого прогона не должен попасть в замер
    const start = performance.now();
    const ops = timed();
    const ms = performance.now() - start;
    if (i >= WARMUP) samples.push((ms * 1e6) / ops);
  }

  return median(samples);
}

// Возвращает рост времени при последнем увеличении n в 10 раз и печатает таблицу замеров.
function growth(name: string, prepare: (n: number) => Setup): number {
  const times = SIZES.map((n) => nsPerOp(prepare, n));
  const ratio = times[times.length - 1]! / times[times.length - 2]!;
  const row = SIZES.map((n, i) => `n=${n}: ${times[i]!.toFixed(0)} ns`).join(', ');
  console.log(`${name} — ${row}; рост при n ×10: ×${ratio.toFixed(2)}`);
  return ratio;
}

describe('RedBlackTree: рост времени при увеличении n (замер, не детерминирован)', () => {
  describe('пункт 1.1: insert, случайный порядок', () => {
    it('время на вставку растёт не быстрее O(log n)', () => {
      const ratio = growth('insert, случайный порядок', (n) => {
        const keys = shuffled(n);
        return () => () => {
          const tree = new RBTree<number>(numCmp);
          for (const key of keys) tree.insert(key);
          return n;
        };
      });

      expect(ratio).toBeLessThan(LOG_GROWTH_LIMIT);
    }, TIMEOUT_MS);
  });

  describe('пункт 1.2: insert, ключи по возрастанию', () => {
    it('время на вставку растёт не быстрее O(log n)', () => {
      const ratio = growth('insert, по возрастанию', (n) => {
        const keys = Array.from({ length: n }, (_, i) => i);
        return () => () => {
          const tree = new RBTree<number>(numCmp);
          for (const key of keys) tree.insert(key);
          return n;
        };
      });

      expect(ratio).toBeLessThan(LOG_GROWTH_LIMIT);
    }, TIMEOUT_MS);
  });

  describe('пункт 1.3: find, все ключи есть', () => {
    it('время на поиск растёт не быстрее O(log n)', () => {
      const ratio = growth('find, все ключи есть', (n) => {
        const tree = filled(shuffled(n), numCmp);
        const probes = shuffled(n, 2);
        return () => () => {
          for (const key of probes) tree.has(key);
          return n;
        };
      });

      expect(ratio).toBeLessThan(LOG_GROWTH_LIMIT);
    }, TIMEOUT_MS);
  });

  describe('пункт 1.4: find, ключей нет', () => {
    it('время на неудачный поиск растёт не быстрее O(log n)', () => {
      const ratio = growth('find, ключей нет', (n) => {
        const tree = filled(shuffled(n), numCmp);
        const probes = shuffled(n, 2).map((key) => key + n); // гарантированно отсутствуют
        return () => () => {
          for (const key of probes) tree.has(key);
          return n;
        };
      });

      expect(ratio).toBeLessThan(LOG_GROWTH_LIMIT);
    }, TIMEOUT_MS);
  });

  describe('пункт 1.5: delete, все ключи в случайном порядке', () => {
    it('время на удаление растёт не быстрее O(log n)', () => {
      const ratio = growth('delete, все ключи', (n) => {
        const keys = shuffled(n);
        const order = shuffled(n, 3);
        return () => {
          const tree = filled(keys, numCmp); // построение — в setup, вне замера
          return () => {
            for (const key of order) tree.delete(key);
            return n;
          };
        };
      });

      expect(ratio).toBeLessThan(LOG_GROWTH_LIMIT);
    }, TIMEOUT_MS);
  });

  describe('пункт 1.6: смесь 50% insert / 50% delete', () => {
    it('время на операцию растёт не быстрее O(log n)', () => {
      const ratio = growth('mixed, insert/delete', (n) => {
        const base = shuffled(n);
        const rnd = makeRng(4);
        const ops = Array.from({ length: n }, () => ({ insert: rnd() < 0.5, key: Math.floor(rnd() * n * 2) }));
        return () => {
          const tree = filled(base, numCmp);
          return () => {
            for (const op of ops) op.insert ? tree.insert(op.key) : tree.delete(op.key);
            return n;
          };
        };
      });

      expect(ratio).toBeLessThan(LOG_GROWTH_LIMIT);
    }, TIMEOUT_MS);
  });

  describe('пункт 1.7: обход for...of', () => {
    it('время на элемент остаётся примерно константой', () => {
      const ratio = growth('for...of, на элемент', (n) => {
        const tree = filled(shuffled(n), numCmp);
        return () => () => {
          let count = 0;
          for (const _ of tree) count++;
          return count;
        };
      });

      expect(ratio).toBeLessThan(PER_ELEMENT_GROWTH_LIMIT);
    }, TIMEOUT_MS);
  });

  describe('пункт 1.8: bfs', () => {
    it('время на элемент остаётся примерно константой', () => {
      const ratio = growth('bfs, на элемент', (n) => {
        const tree = filled(shuffled(n), numCmp);
        return () => () => {
          let count = 0;
          tree.bfs(() => (count++, true));
          return count;
        };
      });

      expect(ratio).toBeLessThan(PER_ELEMENT_GROWTH_LIMIT);
    }, TIMEOUT_MS);
  });
});
