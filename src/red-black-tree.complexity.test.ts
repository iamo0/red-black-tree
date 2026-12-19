import { describe, it, expect } from 'bun:test';
import { RBTree, RBTreeNode } from './red-black-tree';
import { filled, shuffled } from './test-helpers';

const SIZES = [1_000, 10_000, 100_000];

const round = (x: number) => Number(x.toFixed(2));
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

function treeHeight<T>(tree: RBTree<T>): number {
  const height = (node: RBTreeNode<T> | null): number =>
    node === null ? 0 : 1 + Math.max(height(node.left), height(node.right));
  return height(tree.root);
}

type Stats = Record<string, { comparesPerOp: number; height: number }>;

describe('RedBlackTree: complexity (deterministic counters, fixed seed)', () => {
  describe('insert: random order', () => {
    it('insert comparisons and height fit in O(log n) and match the snapshot', () => {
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

  describe('insert: ascending keys (worst case for a plain BST)', () => {
    it('the tree stays balanced: height and comparisons in O(log n), match the snapshot', () => {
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

  describe('find: all keys present', () => {
    it('search comparisons do not exceed the tree height and match the snapshot', () => {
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

  describe('find: keys absent', () => {
    it('failed search comparisons do not exceed the tree height and match the snapshot', () => {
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

  describe('delete: half of the keys in random order', () => {
    it('delete comparisons do not exceed the height, the tree stays balanced, matches the snapshot', () => {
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
