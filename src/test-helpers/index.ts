import { RBTree } from "../red-black-tree";

// Детерминированный ГПСЧ: одинаковые данные при каждом запуске, поэтому снэпшот стабилен.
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
