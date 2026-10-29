import { describe, it, expect } from 'bun:test';
import { RedBlackTree } from './red-black-tree';

describe('RedBlackTree', () => {
  describe('пункт 1.1: создание пустого дерева', () => {
    it('новое дерево имеет root = null', () => {
      const tree = new RedBlackTree<number>();
      expect(tree.root).toBeNull();
    });
  });

  describe('пункт 1.2: компаратор в конструкторе', () => {
    it('принимает кастомный компаратор и сохраняет его', () => {
      const cmp = (a: number, b: number) => a - b;
      const tree = new RedBlackTree<number>(cmp);
      expect(tree.comparator).toBe(cmp);
    });

    it('без аргумента использует компаратор по умолчанию', () => {
      const tree = new RedBlackTree<number>();
      expect(typeof tree.comparator).toBe('function');
      expect(tree.comparator(1, 2)).toBeLessThan(0);
      expect(tree.comparator(2, 1)).toBeGreaterThan(0);
      expect(tree.comparator(2, 2)).toBe(0);
    });
  });

  describe('пункт 1.3: вставка одного элемента создаёт корень', () => {
    it('после вставки в пустое дерево root указывает на узел со значением', () => {
      const tree = new RedBlackTree<number>();
      tree.insert(42);
      expect(tree.root).not.toBeNull();
      expect(tree.root!.value).toBe(42);
    });
  });

  describe('пункт 1.4: корень всегда чёрный', () => {
    it('первый вставленный узел становится чёрным корнем', () => {
      const tree = new RedBlackTree<number>();
      tree.insert(10);
      expect(tree.root!.color).toBe('black');
    });
  });
});
