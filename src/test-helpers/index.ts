import { expect } from 'bun:test';
import { RBTree, RBTreeNode } from '../red-black-tree';

export const numCmp = (a: number, b: number) => a - b;

export function makeRng(seed: number) {
  let s = seed >>> 0;
  return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 2 ** 32;
}

export function filled(keys: number[], cmp: (a: number, b: number) => number) {
  const tree = new RBTree<number>(cmp);
  for (const k of keys) tree.insert(k);
  return tree;
}

export function shuffled(n: number, seed = 1): number[] {
  const rnd = makeRng(seed);
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

export function treeHeight<T>(tree: RBTree<T>): number {
  const height = (node: RBTreeNode<T> | null): number =>
    node === null ? 0 : 1 + Math.max(height(node.left), height(node.right));
  return height(tree.root);
}

export function blackHeight<T>(node: RBTreeNode<T> | null): number {
  if (node === null) return 1;
  const lh = blackHeight(node.left);
  if (lh < 0) return -1;
  const rh = blackHeight(node.right);
  if (rh < 0) return -1;
  if (lh !== rh) return -1;
  return lh + (node.color === 'black' ? 1 : 0);
}

export function isBlackHeightConsistent<T>(tree: RBTree<T>): boolean {
  return blackHeight(tree.root) >= 0;
}

export function redRedViolations<T>(tree: RBTree<T>): string[] {
  const violations: string[] = [];
  tree.inOrder((node) => {
    if (node.color === 'red') {
      if (node.left !== null && node.left.color === 'red') {
        violations.push(`${node.value}(R)→${node.left.value}(R)`);
      }
      if (node.right !== null && node.right.color === 'red') {
        violations.push(`${node.value}(R)→${node.right.value}(R)`);
      }
    }
    return true;
  });
  return violations;
}

export function inOrderValues<T>(tree: RBTree<T>): T[] {
  const values: T[] = [];
  tree.inOrder((node) => {
    values.push(node.value);
    return true;
  });
  return values;
}

export function assertInvariants<T>(tree: RBTree<T>) {
  if (tree.root !== null) {
    expect(tree.root.color).toBe('black');
  }

  expect(redRedViolations(tree)).toEqual([]);
  expect(blackHeight(tree.root)).toBeGreaterThanOrEqual(1);

  const values = inOrderValues(tree);
  const sorted = [...values].sort(tree.comparator);
  expect(values).toEqual(sorted);
}
