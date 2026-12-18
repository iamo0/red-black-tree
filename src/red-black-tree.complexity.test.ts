import { describe, it, expect } from 'bun:test';
import { RBTree, RBTreeNode } from './red-black-tree';
import { filled, shuffled } from './test-helpers';

const SIZES = [1_000, 10_000, 100_000];

const round = (x: number) => Number(x.toFixed(2));
// Для красно-чёрного дерева высота не превышает 2·log2(n+1); поиск по дереву — не больше высоты сравнений.
const maxHeight = (n: number) => 2 * Math.log2(n + 1);

function createCountingComparator() {
  const counter = {
    calls: 0,
    cmp: (a: number, b: number) => {
      counter.calls++;
      return a - b;
    },
    reset: () => {
      counter.calls = 0;
    },
  };
  return counter;
}

// Высота = число узлов на самом длинном пути от корня до листа.
function treeHeight<T>(tree: RBTree<T>): number {
  const height = (node: RBTreeNode<T> | null): number =>
    node === null ? 0 : 1 + Math.max(height(node.left), height(node.right));
  return height(tree.root);
}

type Stats = Record<string, { comparesPerOp: number; height: number }>;

describe('RedBlackTree: сложность (детерминированные счётчики, фиксированный seed)', () => {
  describe('пункт 1.1: insert, случайный порядок', () => {
    it('сравнений на вставку и высота укладываются в O(log n) и совпадают со снэпшотом', () => {
      const stats: Stats = {};

      for (const n of SIZES) {
        const counter = createCountingComparator();
        const tree = new RBTree<number>(counter.cmp);
        for (const key of shuffled(n)) tree.insert(key);

        const comparesPerOp = counter.calls / n;
        const height = treeHeight(tree);

        expect(height).toBeLessThanOrEqual(maxHeight(n));
        expect(comparesPerOp).toBeLessThanOrEqual(maxHeight(n));
        stats[`n=${n}`] = { comparesPerOp: round(comparesPerOp), height };
      }

      expect(stats).toMatchSnapshot();
    });
  });

  describe('пункт 1.2: insert, ключи по возрастанию (худший случай для обычного BST)', () => {
    it('дерево остаётся сбалансированным: высота и сравнения в O(log n), совпадают со снэпшотом', () => {
      const stats: Stats = {};

      for (const n of SIZES) {
        const counter = createCountingComparator();
        const tree = new RBTree<number>(counter.cmp);
        for (let key = 0; key < n; key++) tree.insert(key);

        const comparesPerOp = counter.calls / n;
        const height = treeHeight(tree);

        expect(height).toBeLessThanOrEqual(maxHeight(n));
        expect(comparesPerOp).toBeLessThanOrEqual(maxHeight(n));
        stats[`n=${n}`] = { comparesPerOp: round(comparesPerOp), height };
      }

      expect(stats).toMatchSnapshot();
    });
  });

  describe('пункт 1.3: find, все ключи есть', () => {
    it('сравнений на поиск не больше высоты дерева и совпадает со снэпшотом', () => {
      const stats: Stats = {};

      for (const n of SIZES) {
        const counter = createCountingComparator();
        const tree = filled(shuffled(n), counter.cmp);
        counter.reset();
        for (const key of shuffled(n, 2)) expect(tree.has(key)).toBe(true);

        const comparesPerOp = counter.calls / n;
        const height = treeHeight(tree);

        expect(comparesPerOp).toBeLessThanOrEqual(height);
        stats[`n=${n}`] = { comparesPerOp: round(comparesPerOp), height };
      }

      expect(stats).toMatchSnapshot();
    });
  });

  describe('пункт 1.4: find, ключей нет', () => {
    it('сравнений на неудачный поиск не больше высоты дерева и совпадает со снэпшотом', () => {
      const stats: Stats = {};

      for (const n of SIZES) {
        const counter = createCountingComparator();
        const tree = filled(shuffled(n), counter.cmp);
        counter.reset();
        for (const key of shuffled(n, 2)) expect(tree.has(key + n)).toBe(false);

        const comparesPerOp = counter.calls / n;
        const height = treeHeight(tree);

        expect(comparesPerOp).toBeLessThanOrEqual(height);
        stats[`n=${n}`] = { comparesPerOp: round(comparesPerOp), height };
      }

      expect(stats).toMatchSnapshot();
    });
  });

  describe('пункт 1.5: delete половины ключей в случайном порядке', () => {
    it('сравнений на удаление не больше высоты, дерево остаётся сбалансированным, совпадает со снэпшотом', () => {
      const stats: Stats = {};

      for (const n of SIZES) {
        const counter = createCountingComparator();
        const tree = filled(shuffled(n), counter.cmp);
        const toDelete = shuffled(n, 3).slice(0, n / 2);
        const heightBefore = treeHeight(tree);
        counter.reset();
        for (const key of toDelete) expect(tree.delete(key)).toBe(true);

        const comparesPerOp = counter.calls / toDelete.length;
        const height = treeHeight(tree);

        expect(comparesPerOp).toBeLessThanOrEqual(heightBefore);
        expect(height).toBeLessThanOrEqual(maxHeight(n / 2));
        stats[`n=${n}`] = { comparesPerOp: round(comparesPerOp), height };
      }

      expect(stats).toMatchSnapshot();
    });
  });
});
