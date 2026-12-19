import { describe, it, expect, mock } from 'bun:test';
import { RBTree, RBTreeNode } from './red-black-tree';

describe('RedBlackTree', () => {
  describe('RBTreeNode export', () => {
    it('RBTreeNode is exported as a class and constructs with (value, color, left, right)', () => {
      const left = new RBTreeNode(2, 'black');
      const right = new RBTreeNode(8, 'black');
      const node = new RBTreeNode(5, 'red', left, right);

      expect(node.value).toBe(5);
      expect(node.color).toBe('red');
      expect(node.left).toBe(left);
      expect(node.right).toBe(right);

      const leaf = new RBTreeNode(1, 'black');
      expect(leaf.left).toBeNull();
      expect(leaf.right).toBeNull();
    });
  });

  describe('empty tree creation', () => {
    it('a new tree has root = null', () => {
      const tree = new RBTree<number>();
      expect(tree.root).toBeNull();
    });
  });

  describe('comparator in constructor', () => {
    it('accepts a custom comparator and stores it', () => {
      const cmp = (a: number, b: number) => a - b;
      const tree = new RBTree<number>(cmp);
      expect(tree.comparator).toBe(cmp);
    });

    it('uses the default comparator when called without an argument', () => {
      const tree = new RBTree<number>();
      expect(typeof tree.comparator).toBe('function');
      expect(tree.comparator(1, 2)).toBeLessThan(0);
      expect(tree.comparator(2, 1)).toBeGreaterThan(0);
      expect(tree.comparator(2, 2)).toBe(0);
    });
  });

  describe('inserting a single element creates the root', () => {
    it('after insert into an empty tree, root points to a node with the value', () => {
      const tree = new RBTree<number>();
      tree.insert(42);
      expect(tree.root).not.toBeNull();
      expect(tree.root!.value).toBe(42);
    });
  });

  describe('root is always black', () => {
    it('the first inserted node becomes a black root', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      expect(tree.root!.color).toBe('black');
    });
  });

  describe('inOrder: left → node → right', () => {
    it('invokes the callback for each node in ascending order and returns true', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.root!.left = { value: 5, color: 'red', left: null, right: null };
      tree.root!.right = { value: 15, color: 'red', left: null, right: null };
      tree.root!.left!.left = { value: 2, color: 'black', left: null, right: null };
      tree.root!.left!.right = { value: 7, color: 'black', left: null, right: null };

      const seen: number[] = [];
      const result = tree.inOrder((node) => {
        seen.push(node.value);
        return true;
      });

      expect(seen).toEqual([2, 5, 7, 10, 15]);
      expect(result).toBe(true);
    });
  });

  describe('inOrder: empty tree', () => {
    it('callback is not invoked, returns true', () => {
      const tree = new RBTree<number>();
      let calls = 0;
      const result = tree.inOrder(() => {
        calls++;
        return true;
      });

      expect(calls).toBe(0);
      expect(result).toBe(true);
    });
  });

  describe('inOrder: early exit', () => {
    it('returning false from the callback stops the traversal and inOrder returns false', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.root!.left = { value: 5, color: 'red', left: null, right: null };
      tree.root!.right = { value: 15, color: 'red', left: null, right: null };
      tree.root!.left!.left = { value: 2, color: 'black', left: null, right: null };
      tree.root!.left!.right = { value: 7, color: 'black', left: null, right: null };

      const seen: number[] = [];
      const result = tree.inOrder((node) => {
        seen.push(node.value);
        return node.value !== 5;
      });

      expect(seen).toEqual([2, 5]);
      expect(result).toBe(false);
    });
  });

  describe('bfs: breadth-first traversal', () => {
    it('invokes the callback level by level, left to right, for a tree with uneven branches; returns true', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.root!.left = new RBTreeNode(5, 'black');
      tree.root!.right = new RBTreeNode(15, 'black');
      tree.root!.left!.left = new RBTreeNode(2, 'red');
      tree.root!.left!.right = new RBTreeNode(7, 'red');
      tree.root!.right!.right = new RBTreeNode(20, 'red');
      tree.root!.left!.left!.left = new RBTreeNode(1, 'black');
      tree.root!.right!.right!.left = new RBTreeNode(17, 'black');

      const seen: number[] = [];
      const result = tree.bfs((node) => {
        seen.push(node.value);
        return true;
      });

      expect(seen).toEqual([10, 5, 15, 2, 7, 20, 1, 17]);
      expect(result).toBe(true);
    });

    it('iterative BFS preserves traversal order and early exit on a large tree', () => {
      const tree = new RBTree<number>();
      for (let i = 0; i < 4095; i++) {
        tree.insert(i);
      }

      const visited: number[] = [];
      const result = tree.bfs((node) => {
        visited.push(node.value);
        return visited.length < 37;
      });
      expect(result).toBe(false);
      expect(visited).toHaveLength(37);
      expect(new Set(visited).size).toBe(37);
    });
  });

  describe('bfs: early exit', () => {
    it('returning false from the callback stops the traversal and bfs returns false', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.root!.left = new RBTreeNode(5, 'black');
      tree.root!.right = new RBTreeNode(15, 'black');
      tree.root!.left!.left = new RBTreeNode(2, 'red');
      tree.root!.left!.right = new RBTreeNode(7, 'red');
      tree.root!.right!.right = new RBTreeNode(20, 'red');
      tree.root!.left!.left!.left = new RBTreeNode(1, 'black');
      tree.root!.right!.right!.left = new RBTreeNode(17, 'black');

      const seen: number[] = [];
      const result = tree.bfs((node) => {
        seen.push(node.value);
        return node.value !== 7;
      });

      expect(seen).toEqual([10, 5, 15, 2, 7]);
      expect(result).toBe(false);
    });
  });

  describe('find: existing node', () => {
    it('returns the node with the target value in a manually built tree', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.root!.left = new RBTreeNode(5, 'black');
      tree.root!.right = new RBTreeNode(15, 'black');
      tree.root!.left!.left = new RBTreeNode(2, 'red');
      tree.root!.left!.right = new RBTreeNode(7, 'red');

      const foundLeft = tree.find(7);
      expect(foundLeft).not.toBeNull();
      expect(foundLeft!.value).toBe(7);

      const foundRoot = tree.find(10);
      expect(foundRoot).not.toBeNull();
      expect(foundRoot).toBe(tree.root);
    });
  });

  describe('find: missing value', () => {
    it('returns null for values not present in the tree', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.root!.left = new RBTreeNode(5, 'black');
      tree.root!.right = new RBTreeNode(15, 'black');
      tree.root!.left!.left = new RBTreeNode(2, 'red');
      tree.root!.left!.right = new RBTreeNode(7, 'red');

      expect(tree.find(6)).toBeNull();
      expect(tree.find(99)).toBeNull();
      expect(tree.find(0)).toBeNull();
    });
  });

  describe('find: empty tree', () => {
    it('returns null', () => {
      const tree = new RBTree<number>();
      expect(tree.find(10)).toBeNull();
    });
  });

  describe('has: boolean wrapper over find', () => {
    it('returns true for existing and false for missing values', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.root!.left = new RBTreeNode(5, 'black');
      tree.root!.right = new RBTreeNode(15, 'black');
      tree.root!.left!.left = new RBTreeNode(2, 'red');
      tree.root!.left!.right = new RBTreeNode(7, 'red');

      expect(tree.has(10)).toBe(true);
      expect(tree.has(2)).toBe(true);
      expect(tree.has(7)).toBe(true);
      expect(tree.has(15)).toBe(true);

      expect(tree.has(6)).toBe(false);
      expect(tree.has(99)).toBe(false);
      expect(tree.has(0)).toBe(false);

      const empty = new RBTree<number>();
      expect(empty.has(1)).toBe(false);
    });
  });

  describe('insert: smaller goes left', () => {
    it('after inserting 10, 5, 15, 3 — structure 10 ← 5 ← 3 and 10 → 15', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.insert(5);
      tree.insert(15);
      tree.insert(3);

      expect(tree.root!.value).toBe(10);
      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(5);
      expect(tree.root!.left!.left).not.toBeNull();
      expect(tree.root!.left!.left!.value).toBe(3);
      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(15);
    });
  });

  describe('insert: greater goes right', () => {
    it('after inserting 10, 15, 5, 20 — structure 10 → 15 → 20 and 10 ← 5', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.insert(15);
      tree.insert(5);
      tree.insert(20);

      expect(tree.root!.value).toBe(10);
      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(15);
      expect(tree.root!.right!.right).not.toBeNull();
      expect(tree.root!.right!.right!.value).toBe(20);
      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(5);
    });
  });

  describe('insert: duplicate is ignored', () => {
    it('re-inserting an existing value does not change the structure', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.insert(5);
      tree.insert(15);
      tree.insert(5);
      tree.insert(10);
      tree.insert(15);

      expect(tree.root!.value).toBe(10);
      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(5);
      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(15);

      expect(tree.root!.left!.left).toBeNull();
      expect(tree.root!.left!.right).toBeNull();
      expect(tree.root!.right!.left).toBeNull();
      expect(tree.root!.right!.right).toBeNull();

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([5, 10, 15]);
    });
  });

  describe('insert: new node is red', () => {
    it('nodes inserted into a tree with a black parent are red', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.insert(5);
      tree.insert(15);

      expect(tree.root!.color).toBe('black');
      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.color).toBe('red');
      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.color).toBe('red');
    });
  });

  describe('insert/find: custom comparator', () => {
    it('reverse comparator flips insertion direction and works for find/has', () => {
      const reverse = (a: number, b: number) => b - a;
      const tree = new RBTree<number>(reverse);

      tree.insert(10);
      tree.insert(5);
      tree.insert(15);

      expect(tree.root!.value).toBe(10);
      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(15);
      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(5);

      expect(tree.find(5)).not.toBeNull();
      expect(tree.find(5)!.value).toBe(5);
      expect(tree.find(10)).not.toBeNull();
      expect(tree.find(15)).not.toBeNull();

      expect(tree.has(5)).toBe(true);
      expect(tree.has(10)).toBe(true);
      expect(tree.has(15)).toBe(true);

      expect(tree.find(7)).toBeNull();
      expect(tree.has(7)).toBe(false);
    });
  });

  describe('insert fixup: case 1 — red uncle', () => {
    it('after inserting 10, 5, 15, 3 the nodes 5, 15 and root 10 are recolored', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.insert(5);
      tree.insert(15);
      tree.insert(3);

      expect(tree.root!.value).toBe(10);
      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(5);
      expect(tree.root!.left!.left).not.toBeNull();
      expect(tree.root!.left!.left!.value).toBe(3);
      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(15);

      expect(tree.root!.color).toBe('black');
      expect(tree.root!.left!.color).toBe('black');
      expect(tree.root!.right!.color).toBe('black');
      expect(tree.root!.left!.left!.color).toBe('red');
    });
  });

  describe('insert fixup: case 2 — zigzag', () => {
    it('after inserting 10, 5, 15, 1, 2 the zigzag is resolved by rotation, then case 3', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.insert(5);
      tree.insert(15);
      tree.insert(1);
      tree.insert(2);

      expect(tree.root!.value).toBe(10);
      expect(tree.root!.color).toBe('black');

      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(2);
      expect(tree.root!.left!.color).toBe('black');

      expect(tree.root!.left!.left).not.toBeNull();
      expect(tree.root!.left!.left!.value).toBe(1);
      expect(tree.root!.left!.left!.color).toBe('red');

      expect(tree.root!.left!.right).not.toBeNull();
      expect(tree.root!.left!.right!.value).toBe(5);
      expect(tree.root!.left!.right!.color).toBe('red');

      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(15);
      expect(tree.root!.right!.color).toBe('black');

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([1, 2, 5, 10, 15]);
    });
  });

  describe('insert fixup: case 3 — line', () => {
    it('after inserting 10, 15, 5, 1, 0 the line is resolved by rotation about grandparent and recoloring', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.insert(15);
      tree.insert(5);
      tree.insert(1);
      tree.insert(0);

      expect(tree.root!.value).toBe(10);
      expect(tree.root!.color).toBe('black');

      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(1);
      expect(tree.root!.left!.color).toBe('black');

      expect(tree.root!.left!.left).not.toBeNull();
      expect(tree.root!.left!.left!.value).toBe(0);
      expect(tree.root!.left!.left!.color).toBe('red');

      expect(tree.root!.left!.right).not.toBeNull();
      expect(tree.root!.left!.right!.value).toBe(5);
      expect(tree.root!.left!.right!.color).toBe('red');

      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(15);
      expect(tree.root!.right!.color).toBe('black');

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([0, 1, 5, 10, 15]);
    });
  });

  describe('insert fixup: mirror cases 1–3', () => {
    it('mirror of case 1: red uncle on the left — insert(17) into [10, 15, 5]', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.insert(15);
      tree.insert(5);
      tree.insert(17);

      expect(tree.root!.value).toBe(10);
      expect(tree.root!.color).toBe('black');

      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(5);
      expect(tree.root!.left!.color).toBe('black');

      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(15);
      expect(tree.root!.right!.color).toBe('black');

      expect(tree.root!.right!.right).not.toBeNull();
      expect(tree.root!.right!.right!.value).toBe(17);
      expect(tree.root!.right!.right!.color).toBe('red');

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([5, 10, 15, 17]);
    });

    it('mirror of case 2: zigzag to the right — insert(17) into [10, 5, 15, 20]', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.insert(5);
      tree.insert(15);
      tree.insert(20);
      tree.insert(17);

      expect(tree.root!.value).toBe(10);
      expect(tree.root!.color).toBe('black');

      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(5);
      expect(tree.root!.left!.color).toBe('black');

      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(17);
      expect(tree.root!.right!.color).toBe('black');

      expect(tree.root!.right!.left).not.toBeNull();
      expect(tree.root!.right!.left!.value).toBe(15);
      expect(tree.root!.right!.left!.color).toBe('red');

      expect(tree.root!.right!.right).not.toBeNull();
      expect(tree.root!.right!.right!.value).toBe(20);
      expect(tree.root!.right!.right!.color).toBe('red');

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([5, 10, 15, 17, 20]);
    });

    it('mirror of case 3: line to the right — insert(21) into [10, 5, 15, 20]', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.insert(5);
      tree.insert(15);
      tree.insert(20);
      tree.insert(21);

      expect(tree.root!.value).toBe(10);
      expect(tree.root!.color).toBe('black');

      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(5);
      expect(tree.root!.left!.color).toBe('black');

      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(20);
      expect(tree.root!.right!.color).toBe('black');

      expect(tree.root!.right!.left).not.toBeNull();
      expect(tree.root!.right!.left!.value).toBe(15);
      expect(tree.root!.right!.left!.color).toBe('red');

      expect(tree.root!.right!.right).not.toBeNull();
      expect(tree.root!.right!.right!.value).toBe(21);
      expect(tree.root!.right!.right!.color).toBe('red');

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([5, 10, 15, 20, 21]);
    });
  });

  describe('invariant: root is black', () => {
    it('after each sequential insert 1..7 (including root changes via rotation) root.color === "black"', () => {
      const tree = new RBTree<number>();
      for (const v of [1, 2, 3, 4, 5, 6, 7]) {
        tree.insert(v);
        expect(tree.root).not.toBeNull();
        expect(tree.root!.color).toBe('black');
      }
    });
  });

  describe('invariant: no two reds in a row', () => {
    function redRedViolations(tree: RBTree<number>): string[] {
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

    it('after each insert in the ascending sequence 1..10 there are no two reds in a row', () => {
      const tree = new RBTree<number>();
      for (const v of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) {
        tree.insert(v);
        expect(redRedViolations(tree)).toEqual([]);
      }
    });

    it('after each insert in the descending sequence 10..1 there are no two reds in a row', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 9, 8, 7, 6, 5, 4, 3, 2, 1]) {
        tree.insert(v);
        expect(redRedViolations(tree)).toEqual([]);
      }
    });

    it('after each insert in the mixed sequence there are no two reds in a row', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15, 1, 2, 8, 12, 18, 3, 17, 0]) {
        tree.insert(v);
        expect(redRedViolations(tree)).toEqual([]);
      }
    });

    it('the final tree contains at least one red node (sanity: the invariant is not checked trivially)', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15, 1, 2, 8, 12, 18, 3, 17, 0]) {
        tree.insert(v);
      }
      let redCount = 0;
      tree.inOrder((node) => {
        if (node.color === 'red') redCount++;
        return true;
      });
      expect(redCount).toBeGreaterThan(0);
    });
  });

  describe('invariant: black height (null is black)', () => {
    function blackHeight(node: RBTreeNode<number> | null): number {
      if (node === null) return 1;
      const lh = blackHeight(node.left);
      if (lh < 0) return -1;
      const rh = blackHeight(node.right);
      if (rh < 0) return -1;
      if (lh !== rh) return -1;
      return lh + (node.color === 'black' ? 1 : 0);
    }

    function isConsistent(tree: RBTree<number>): boolean {
      return blackHeight(tree.root) >= 0;
    }

    it('helper sanity: a single black root [10] yields bh = 2 (10 + null)', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      expect(blackHeight(tree.root)).toBe(2);
    });

    it('helper sanity: an empty tree yields bh = 1 (null only)', () => {
      const tree = new RBTree<number>();
      expect(blackHeight(tree.root)).toBe(1);
    });

    it('after each insert in 1..10 all paths have the same black height', () => {
      const tree = new RBTree<number>();
      for (const v of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) {
        tree.insert(v);
        expect(isConsistent(tree)).toBe(true);
      }
    });

    it('after each insert in 10..1 all paths have the same black height', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 9, 8, 7, 6, 5, 4, 3, 2, 1]) {
        tree.insert(v);
        expect(isConsistent(tree)).toBe(true);
      }
    });

    it('after each insert in the mixed sequence the black height is the same', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15, 1, 2, 8, 12, 18, 3, 17, 0, 7, 20]) {
        tree.insert(v);
        expect(isConsistent(tree)).toBe(true);
      }
    });
  });

  describe('delete: red leaf', () => {
    it('delete(5) on [10, 5, 15] removes red leaf 5, returns true, structure is preserved', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.insert(5);
      tree.insert(15);

      expect(tree.root!.left!.value).toBe(5);
      expect(tree.root!.left!.color).toBe('red');
      expect(tree.root!.left!.left).toBeNull();
      expect(tree.root!.left!.right).toBeNull();

      expect(tree.delete(5)).toBe(true);

      expect(tree.has(5)).toBe(false);
      expect(tree.find(5)).toBeNull();

      expect(tree.root!.left).toBeNull();

      expect(tree.root!.value).toBe(10);
      expect(tree.root!.color).toBe('black');
      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(15);
      expect(tree.root!.right!.color).toBe('red');

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([10, 15]);
    });

    it('delete on a nonexistent value returns false and does not modify the tree', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.insert(5);
      tree.insert(15);

      expect(tree.delete(99)).toBe(false);

      expect(tree.has(5)).toBe(true);
      expect(tree.has(10)).toBe(true);
      expect(tree.has(15)).toBe(true);

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([5, 10, 15]);
    });

    it('delete on an empty tree returns false, root remains null', () => {
      const tree = new RBTree<number>();
      expect(tree.delete(1)).toBe(false);
      expect(tree.root).toBeNull();
    });
  });

  describe('delete: node with one child', () => {
    it('delete(5) on [10, 5, 15, 1] removes black node 5 with one red child 1 (child becomes black)', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.insert(5);
      tree.insert(15);
      tree.insert(1);

      expect(tree.root!.left!.value).toBe(5);
      expect(tree.root!.left!.color).toBe('black');
      expect(tree.root!.left!.left).not.toBeNull();
      expect(tree.root!.left!.left!.value).toBe(1);
      expect(tree.root!.left!.left!.color).toBe('red');
      expect(tree.root!.left!.right).toBeNull();

      expect(tree.delete(5)).toBe(true);

      expect(tree.has(5)).toBe(false);
      expect(tree.find(5)).toBeNull();

      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(1);
      expect(tree.root!.left!.color).toBe('black');
      expect(tree.root!.left!.left).toBeNull();
      expect(tree.root!.left!.right).toBeNull();

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([1, 10, 15]);
    });

    it('delete(15) on [10, 5, 15, 20] removes black node 15 with one red child 20', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.insert(5);
      tree.insert(15);
      tree.insert(20);

      expect(tree.root!.right!.value).toBe(15);
      expect(tree.root!.right!.color).toBe('black');
      expect(tree.root!.right!.right).not.toBeNull();
      expect(tree.root!.right!.right!.value).toBe(20);
      expect(tree.root!.right!.right!.color).toBe('red');
      expect(tree.root!.right!.left).toBeNull();

      expect(tree.delete(15)).toBe(true);

      expect(tree.has(15)).toBe(false);

      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(20);
      expect(tree.root!.right!.color).toBe('black');
      expect(tree.root!.right!.left).toBeNull();
      expect(tree.root!.right!.right).toBeNull();

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([5, 10, 20]);
    });

    it('delete(10) on [10, 20] removes root 10 with one red child 20 (root sub-case)', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.insert(20);

      expect(tree.root).not.toBeNull();
      expect(tree.root!.value).toBe(10);
      expect(tree.root!.color).toBe('black');
      expect(tree.root!.left).toBeNull();
      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(20);
      expect(tree.root!.right!.color).toBe('red');

      expect(tree.delete(10)).toBe(true);

      expect(tree.has(10)).toBe(false);
      expect(tree.root).not.toBeNull();
      expect(tree.root!.value).toBe(20);
      expect(tree.root!.color).toBe('black');
      expect(tree.root!.left).toBeNull();
      expect(tree.root!.right).toBeNull();

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([20]);
    });
  });

  describe('delete: only child on the right', () => {
    it('delete(5) on [10, 5, 15, 7]: 5 is the left child of 10, its only child 7 is on the right; after deletion 7 becomes the left child of 10, 15 is preserved', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.insert(5);
      tree.insert(15);
      tree.insert(7);

      expect(tree.root!.left!.value).toBe(5);
      expect(tree.root!.left!.color).toBe('black');
      expect(tree.root!.left!.left).toBeNull();
      expect(tree.root!.left!.right).not.toBeNull();
      expect(tree.root!.left!.right!.value).toBe(7);
      expect(tree.root!.left!.right!.color).toBe('red');

      expect(tree.delete(5)).toBe(true);

      expect(tree.has(5)).toBe(false);
      expect(tree.has(7)).toBe(true);
      expect(tree.has(10)).toBe(true);
      expect(tree.has(15)).toBe(true);

      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(7);
      expect(tree.root!.left!.color).toBe('black');
      expect(tree.root!.left!.left).toBeNull();
      expect(tree.root!.left!.right).toBeNull();

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([7, 10, 15]);
    });
  });

  describe('delete: two children, red-leaf successor', () => {
    it('delete(5) on [10, 5, 15, 3, 7]: 5 has two children, successor = 7 (red leaf); 5 becomes 7 (black), 7 disappears from its place', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.insert(5);
      tree.insert(15);
      tree.insert(3);
      tree.insert(7);

      expect(tree.root!.left!.value).toBe(5);
      expect(tree.root!.left!.color).toBe('black');
      expect(tree.root!.left!.left).not.toBeNull();
      expect(tree.root!.left!.left!.value).toBe(3);
      expect(tree.root!.left!.right).not.toBeNull();
      expect(tree.root!.left!.right!.value).toBe(7);
      expect(tree.root!.left!.right!.color).toBe('red');

      expect(tree.delete(5)).toBe(true);

      expect(tree.has(5)).toBe(false);
      expect(tree.has(3)).toBe(true);
      expect(tree.has(7)).toBe(true);
      expect(tree.has(10)).toBe(true);
      expect(tree.has(15)).toBe(true);

      expect(tree.root!.value).toBe(10);
      expect(tree.root!.color).toBe('black');

      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(7);
      expect(tree.root!.left!.color).toBe('black');

      expect(tree.root!.left!.left).not.toBeNull();
      expect(tree.root!.left!.left!.value).toBe(3);
      expect(tree.root!.left!.left!.color).toBe('red');

      expect(tree.root!.left!.right).toBeNull();

      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(15);
      expect(tree.root!.right!.color).toBe('black');

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([3, 7, 10, 15]);
    });

    it('delete(10) on [10, 5, 15, 12]: the root has two children, successor = 12 (red leaf); the root becomes 12(B)', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.insert(5);
      tree.insert(15);
      tree.insert(12);

      expect(tree.root!.value).toBe(10);
      expect(tree.root!.color).toBe('black');
      expect(tree.root!.right!.value).toBe(15);
      expect(tree.root!.right!.left).not.toBeNull();
      expect(tree.root!.right!.left!.value).toBe(12);
      expect(tree.root!.right!.left!.color).toBe('red');

      expect(tree.delete(10)).toBe(true);

      expect(tree.has(10)).toBe(false);
      expect(tree.has(5)).toBe(true);
      expect(tree.has(12)).toBe(true);
      expect(tree.has(15)).toBe(true);

      expect(tree.root).not.toBeNull();
      expect(tree.root!.value).toBe(12);
      expect(tree.root!.color).toBe('black');

      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(5);
      expect(tree.root!.left!.color).toBe('black');

      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(15);
      expect(tree.root!.right!.color).toBe('black');
      expect(tree.root!.right!.left).toBeNull();
      expect(tree.root!.right!.right).toBeNull();

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([5, 12, 15]);
    });
  });

  describe('delete fixup: case 2 — black sibling, both children black, red parent', () => {
    it('delete(15) on a manual tree: 15(B) is a leaf, sibling 5(B) with two nulls, parent 10(R) → 5→R, 10→B, rebalance', () => {
      const tree = new RBTree<number>();
      tree.root = new RBTreeNode(20, 'black');
      tree.root.left = new RBTreeNode(10, 'red');
      tree.root.right = new RBTreeNode(25, 'black');
      tree.root.left.left = new RBTreeNode(5, 'black');
      tree.root.left.right = new RBTreeNode(15, 'black');

      expect(tree.delete(15)).toBe(true);

      expect(tree.has(15)).toBe(false);
      expect(tree.has(5)).toBe(true);
      expect(tree.has(10)).toBe(true);
      expect(tree.has(20)).toBe(true);
      expect(tree.has(25)).toBe(true);

      expect(tree.root!.value).toBe(20);
      expect(tree.root!.color).toBe('black');

      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(10);
      expect(tree.root!.left!.color).toBe('black');

      expect(tree.root!.left!.left).not.toBeNull();
      expect(tree.root!.left!.left!.value).toBe(5);
      expect(tree.root!.left!.left!.color).toBe('red');
      expect(tree.root!.left!.left!.left).toBeNull();
      expect(tree.root!.left!.left!.right).toBeNull();

      expect(tree.root!.left!.right).toBeNull();

      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(25);
      expect(tree.root!.right!.color).toBe('black');

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([5, 10, 20, 25]);
    });
  });

  describe('delete fixup: case 1 — red sibling', () => {
    it('delete(10) on a manual tree: 10(B) is a leaf, sibling 30(R), parent 20(B) → rotateLeft(20), recolor, then case 2', () => {
      const tree = new RBTree<number>();
      tree.root = new RBTreeNode(20, 'black');
      tree.root.left = new RBTreeNode(10, 'black');
      tree.root.right = new RBTreeNode(30, 'red');
      tree.root.right.left = new RBTreeNode(25, 'black');
      tree.root.right.right = new RBTreeNode(35, 'black');
      tree.root.right.right.right = new RBTreeNode(37, 'red');

      expect(tree.delete(10)).toBe(true);

      expect(tree.has(10)).toBe(false);
      expect(tree.has(20)).toBe(true);
      expect(tree.has(25)).toBe(true);
      expect(tree.has(30)).toBe(true);
      expect(tree.has(35)).toBe(true);
      expect(tree.has(37)).toBe(true);

      expect(tree.root).not.toBeNull();
      expect(tree.root!.value).toBe(30);
      expect(tree.root!.color).toBe('black');

      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(20);
      expect(tree.root!.left!.color).toBe('black');
      expect(tree.root!.left!.left).toBeNull();
      expect(tree.root!.left!.right).not.toBeNull();
      expect(tree.root!.left!.right!.value).toBe(25);
      expect(tree.root!.left!.right!.color).toBe('red');
      expect(tree.root!.left!.right!.left).toBeNull();
      expect(tree.root!.left!.right!.right).toBeNull();

      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(35);
      expect(tree.root!.right!.color).toBe('black');
      expect(tree.root!.right!.left).toBeNull();
      expect(tree.root!.right!.right).not.toBeNull();
      expect(tree.root!.right!.right!.value).toBe(37);
      expect(tree.root!.right!.right!.color).toBe('red');

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([20, 25, 30, 35, 37]);
    });
  });

  describe('delete fixup: case 3 — near red, far black', () => {
    it('delete(10) on a manual tree: 10(B) is a leaf, sibling 30(B), near 25(R), far null; rotateRight(30) + recolor, then case 4 → rotateLeft(20)', () => {
      const tree = new RBTree<number>();
      tree.root = new RBTreeNode(20, 'black');
      tree.root.left = new RBTreeNode(10, 'black');
      tree.root.right = new RBTreeNode(30, 'black');
      tree.root.right.left = new RBTreeNode(25, 'red');

      expect(tree.delete(10)).toBe(true);

      expect(tree.has(10)).toBe(false);
      expect(tree.has(20)).toBe(true);
      expect(tree.has(25)).toBe(true);
      expect(tree.has(30)).toBe(true);

      expect(tree.root).not.toBeNull();
      expect(tree.root!.value).toBe(25);
      expect(tree.root!.color).toBe('black');

      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(20);
      expect(tree.root!.left!.color).toBe('black');
      expect(tree.root!.left!.left).toBeNull();
      expect(tree.root!.left!.right).toBeNull();

      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(30);
      expect(tree.root!.right!.color).toBe('black');
      expect(tree.root!.right!.left).toBeNull();
      expect(tree.root!.right!.right).toBeNull();

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([20, 25, 30]);
    });
  });

  describe('delete fixup: case 4 — far red, near black', () => {
    it('delete(10) on a manual tree: 10(B) is a leaf, sibling 30(B), near null, far 35(R); rotateLeft(20) + recolor, done', () => {
      const tree = new RBTree<number>();
      tree.root = new RBTreeNode(20, 'black');
      tree.root.left = new RBTreeNode(10, 'black');
      tree.root.right = new RBTreeNode(30, 'black');
      tree.root.right.right = new RBTreeNode(35, 'red');

      expect(tree.delete(10)).toBe(true);

      expect(tree.has(10)).toBe(false);
      expect(tree.has(20)).toBe(true);
      expect(tree.has(30)).toBe(true);
      expect(tree.has(35)).toBe(true);

      expect(tree.root).not.toBeNull();
      expect(tree.root!.value).toBe(30);
      expect(tree.root!.color).toBe('black');

      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(20);
      expect(tree.root!.left!.color).toBe('black');
      expect(tree.root!.left!.left).toBeNull();
      expect(tree.root!.left!.right).toBeNull();

      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(35);
      expect(tree.root!.right!.color).toBe('black');
      expect(tree.root!.right!.left).toBeNull();
      expect(tree.root!.right!.right).toBeNull();

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([20, 30, 35]);
    });
  });

  describe('delete fixup: mirror cases 1, 3, 4', () => {
    it('mirror case 1: delete(30) on [20(B) ← 10(R) ← 5(B) ← 3(R), 10 → 15(B), 20 → 30(B)]: sibling 10(R), rotateRight(20), case 2', () => {
      const tree = new RBTree<number>();
      tree.root = new RBTreeNode(20, 'black');
      tree.root.left = new RBTreeNode(10, 'red');
      tree.root.right = new RBTreeNode(30, 'black');
      tree.root.left.left = new RBTreeNode(5, 'black');
      tree.root.left.right = new RBTreeNode(15, 'black');
      tree.root.left.left.left = new RBTreeNode(3, 'red');

      expect(tree.delete(30)).toBe(true);

      expect(tree.has(30)).toBe(false);
      expect(tree.has(3)).toBe(true);
      expect(tree.has(5)).toBe(true);
      expect(tree.has(10)).toBe(true);
      expect(tree.has(15)).toBe(true);
      expect(tree.has(20)).toBe(true);

      expect(tree.root).not.toBeNull();
      expect(tree.root!.value).toBe(10);
      expect(tree.root!.color).toBe('black');

      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(5);
      expect(tree.root!.left!.color).toBe('black');
      expect(tree.root!.left!.left).not.toBeNull();
      expect(tree.root!.left!.left!.value).toBe(3);
      expect(tree.root!.left!.left!.color).toBe('red');
      expect(tree.root!.left!.right).toBeNull();

      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(20);
      expect(tree.root!.right!.color).toBe('black');
      expect(tree.root!.right!.left).not.toBeNull();
      expect(tree.root!.right!.left!.value).toBe(15);
      expect(tree.root!.right!.left!.color).toBe('red');
      expect(tree.root!.right!.left!.left).toBeNull();
      expect(tree.root!.right!.left!.right).toBeNull();
      expect(tree.root!.right!.right).toBeNull();

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([3, 5, 10, 15, 20]);
    });

    it('mirror case 3: delete(30) on [20(B) ← 10(B) → 15(R), 20 → 30(B)]: sibling 10(B), near 15(R), far null; rotateLeft(10, 20), case 4 → rotateRight(20)', () => {
      const tree = new RBTree<number>();
      tree.root = new RBTreeNode(20, 'black');
      tree.root.left = new RBTreeNode(10, 'black');
      tree.root.right = new RBTreeNode(30, 'black');
      tree.root.left.right = new RBTreeNode(15, 'red');

      expect(tree.delete(30)).toBe(true);

      expect(tree.has(30)).toBe(false);
      expect(tree.has(10)).toBe(true);
      expect(tree.has(15)).toBe(true);
      expect(tree.has(20)).toBe(true);

      expect(tree.root).not.toBeNull();
      expect(tree.root!.value).toBe(15);
      expect(tree.root!.color).toBe('black');

      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(10);
      expect(tree.root!.left!.color).toBe('black');
      expect(tree.root!.left!.left).toBeNull();
      expect(tree.root!.left!.right).toBeNull();

      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(20);
      expect(tree.root!.right!.color).toBe('black');
      expect(tree.root!.right!.left).toBeNull();
      expect(tree.root!.right!.right).toBeNull();

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([10, 15, 20]);
    });

    it('mirror case 4: delete(30) on [20(B) ← 10(B) ← 5(R), 20 → 30(B)]: sibling 10(B), near null, far 5(R); rotateRight(20) + recolor, done', () => {
      const tree = new RBTree<number>();
      tree.root = new RBTreeNode(20, 'black');
      tree.root.left = new RBTreeNode(10, 'black');
      tree.root.right = new RBTreeNode(30, 'black');
      tree.root.left.left = new RBTreeNode(5, 'red');

      expect(tree.delete(30)).toBe(true);

      expect(tree.has(30)).toBe(false);
      expect(tree.has(5)).toBe(true);
      expect(tree.has(10)).toBe(true);
      expect(tree.has(20)).toBe(true);

      expect(tree.root).not.toBeNull();
      expect(tree.root!.value).toBe(10);
      expect(tree.root!.color).toBe('black');

      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(5);
      expect(tree.root!.left!.color).toBe('black');
      expect(tree.root!.left!.left).toBeNull();
      expect(tree.root!.left!.right).toBeNull();

      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(20);
      expect(tree.root!.right!.color).toBe('black');
      expect(tree.root!.right!.left).toBeNull();
      expect(tree.root!.right!.right).toBeNull();

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([5, 10, 20]);
    });
  });

  describe('delete: two children, black successor with red child (= node.right)', () => {
    it('delete(10) on [10(B) ← 5(B), 10 → 15(B) → 17(R)]: successor = 15(B), its child 17(R); 10 becomes 15, 17 → black, no fixup', () => {
      const tree = new RBTree<number>();
      tree.root = new RBTreeNode(10, 'black');
      tree.root.left = new RBTreeNode(5, 'black');
      tree.root.right = new RBTreeNode(15, 'black');
      tree.root.right.right = new RBTreeNode(17, 'red');

      expect(tree.delete(10)).toBe(true);

      expect(tree.has(10)).toBe(false);
      expect(tree.has(5)).toBe(true);
      expect(tree.has(15)).toBe(true);
      expect(tree.has(17)).toBe(true);

      expect(tree.root).not.toBeNull();
      expect(tree.root!.value).toBe(15);
      expect(tree.root!.color).toBe('black');

      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(5);
      expect(tree.root!.left!.color).toBe('black');
      expect(tree.root!.left!.left).toBeNull();
      expect(tree.root!.left!.right).toBeNull();

      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(17);
      expect(tree.root!.right!.color).toBe('black');
      expect(tree.root!.right!.left).toBeNull();
      expect(tree.root!.right!.right).toBeNull();

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([5, 15, 17]);
    });
  });

  describe('delete: two children, black successor with red child (left-descend)', () => {
    it('delete(20) on [20(B) ← 10(B) ← 5(B), 10 → 15(B); 20 → 30(B) ← 25(B) → 27(R), 30 → 35(B)]: successor = 25(B), its child 27(R); 20 → 25(B), 30.left → 27(B), 35 preserved', () => {
      const tree = new RBTree<number>();
      tree.root = new RBTreeNode(20, 'black');
      tree.root.left = new RBTreeNode(10, 'black');
      tree.root.right = new RBTreeNode(30, 'black');
      tree.root.left.left = new RBTreeNode(5, 'black');
      tree.root.left.right = new RBTreeNode(15, 'black');
      tree.root.right.left = new RBTreeNode(25, 'black');
      tree.root.right.left.right = new RBTreeNode(27, 'red');
      tree.root.right.right = new RBTreeNode(35, 'black');

      expect(tree.delete(20)).toBe(true);

      expect(tree.has(20)).toBe(false);
      expect(tree.has(5)).toBe(true);
      expect(tree.has(10)).toBe(true);
      expect(tree.has(15)).toBe(true);
      expect(tree.has(25)).toBe(true);
      expect(tree.has(27)).toBe(true);
      expect(tree.has(30)).toBe(true);
      expect(tree.has(35)).toBe(true);

      expect(tree.root).not.toBeNull();
      expect(tree.root!.value).toBe(25);
      expect(tree.root!.color).toBe('black');

      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(10);
      expect(tree.root!.left!.color).toBe('black');
      expect(tree.root!.left!.left).not.toBeNull();
      expect(tree.root!.left!.left!.value).toBe(5);
      expect(tree.root!.left!.left!.color).toBe('black');
      expect(tree.root!.left!.right).not.toBeNull();
      expect(tree.root!.left!.right!.value).toBe(15);
      expect(tree.root!.left!.right!.color).toBe('black');

      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(30);
      expect(tree.root!.right!.color).toBe('black');
      expect(tree.root!.right!.left).not.toBeNull();
      expect(tree.root!.right!.left!.value).toBe(27);
      expect(tree.root!.right!.left!.color).toBe('black');
      expect(tree.root!.right!.left!.left).toBeNull();
      expect(tree.root!.right!.left!.right).toBeNull();
      expect(tree.root!.right!.right).not.toBeNull();
      expect(tree.root!.right!.right!.value).toBe(35);
      expect(tree.root!.right!.right!.color).toBe('black');

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([5, 10, 15, 25, 27, 30, 35]);
    });
  });

  describe('delete: two children, black leaf successor, red node (= node.right)', () => {
    it('delete(10) on [20(B) ← 10(R) ← 5(B), 10 → 17(B); 20 → 30(B)]: successor = 17(B) leaf, node.value=17, case 2 (5→R, 17→B)', () => {
      const tree = new RBTree<number>();
      tree.root = new RBTreeNode(20, 'black');
      tree.root.left = new RBTreeNode(10, 'red');
      tree.root.right = new RBTreeNode(30, 'black');
      tree.root.left.left = new RBTreeNode(5, 'black');
      tree.root.left.right = new RBTreeNode(17, 'black');

      expect(tree.delete(10)).toBe(true);

      expect(tree.has(10)).toBe(false);
      expect(tree.has(5)).toBe(true);
      expect(tree.has(17)).toBe(true);
      expect(tree.has(20)).toBe(true);
      expect(tree.has(30)).toBe(true);

      expect(tree.root).not.toBeNull();
      expect(tree.root!.value).toBe(20);
      expect(tree.root!.color).toBe('black');

      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(17);
      expect(tree.root!.left!.color).toBe('black');
      expect(tree.root!.left!.left).not.toBeNull();
      expect(tree.root!.left!.left!.value).toBe(5);
      expect(tree.root!.left!.left!.color).toBe('red');
      expect(tree.root!.left!.left!.left).toBeNull();
      expect(tree.root!.left!.left!.right).toBeNull();
      expect(tree.root!.left!.right).toBeNull();

      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(30);
      expect(tree.root!.right!.color).toBe('black');
      expect(tree.root!.right!.left).toBeNull();
      expect(tree.root!.right!.right).toBeNull();

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([5, 17, 20, 30]);
    });
  });

  describe('delete: two children, black leaf successor, red node (left-descend)', () => {
    it('delete(20) on [20(B) ← 10(B) ← 5(R), 10 → 15(R); 20 → 30(R) ← 25(B), 30 → 35(B)]: successor = 25(B) is the left child of 30, isLeft=true → case 2 (35→R, 30→B)', () => {
      const tree = new RBTree<number>();
      tree.root = new RBTreeNode(20, 'black');
      tree.root.left = new RBTreeNode(10, 'black');
      tree.root.right = new RBTreeNode(30, 'red');
      tree.root.left.left = new RBTreeNode(5, 'red');
      tree.root.left.right = new RBTreeNode(15, 'red');
      tree.root.right.left = new RBTreeNode(25, 'black');
      tree.root.right.right = new RBTreeNode(35, 'black');

      expect(tree.delete(20)).toBe(true);

      expect(tree.has(20)).toBe(false);
      expect(tree.has(25)).toBe(true);
      expect(tree.has(30)).toBe(true);
      expect(tree.has(35)).toBe(true);
      expect(tree.has(10)).toBe(true);
      expect(tree.has(5)).toBe(true);
      expect(tree.has(15)).toBe(true);

      expect(tree.root).not.toBeNull();
      expect(tree.root!.value).toBe(25);
      expect(tree.root!.color).toBe('black');

      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(10);
      expect(tree.root!.left!.color).toBe('black');
      expect(tree.root!.left!.left).not.toBeNull();
      expect(tree.root!.left!.left!.value).toBe(5);
      expect(tree.root!.left!.left!.color).toBe('red');
      expect(tree.root!.left!.right).not.toBeNull();
      expect(tree.root!.left!.right!.value).toBe(15);
      expect(tree.root!.left!.right!.color).toBe('red');

      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(30);
      expect(tree.root!.right!.color).toBe('black');
      expect(tree.root!.right!.left).toBeNull();
      expect(tree.root!.right!.right).not.toBeNull();
      expect(tree.root!.right!.right!.value).toBe(35);
      expect(tree.root!.right!.right!.color).toBe('red');

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([5, 10, 15, 25, 30, 35]);
    });
  });

  describe('delete: two children, black leaf successor, black node (recursion in case 2)', () => {
    it('delete(20) on [50(B) ← 20(B) ← 10(B), 20 → 30(B); 50 → 80(B) ← 60(B) → 90(B)]: successor = 30(B) leaf, node (20) black; case 2 → 10→R (insufficient), propagate to the root, 80→R', () => {
      const tree = new RBTree<number>();
      tree.root = new RBTreeNode(50, 'black');
      tree.root.left = new RBTreeNode(20, 'black');
      tree.root.right = new RBTreeNode(80, 'black');
      tree.root.left.left = new RBTreeNode(10, 'black');
      tree.root.left.right = new RBTreeNode(30, 'black');
      tree.root.right.left = new RBTreeNode(60, 'black');
      tree.root.right.right = new RBTreeNode(90, 'black');

      expect(tree.delete(20)).toBe(true);

      expect(tree.has(20)).toBe(false);
      expect(tree.has(30)).toBe(true);
      expect(tree.has(10)).toBe(true);
      expect(tree.has(50)).toBe(true);
      expect(tree.has(60)).toBe(true);
      expect(tree.has(80)).toBe(true);
      expect(tree.has(90)).toBe(true);

      expect(tree.root).not.toBeNull();
      expect(tree.root!.value).toBe(50);
      expect(tree.root!.color).toBe('black');

      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(30);
      expect(tree.root!.left!.color).toBe('black');
      expect(tree.root!.left!.left).not.toBeNull();
      expect(tree.root!.left!.left!.value).toBe(10);
      expect(tree.root!.left!.left!.color).toBe('red');
      expect(tree.root!.left!.left!.left).toBeNull();
      expect(tree.root!.left!.left!.right).toBeNull();
      expect(tree.root!.left!.right).toBeNull();

      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(80);
      expect(tree.root!.right!.color).toBe('red');
      expect(tree.root!.right!.left).not.toBeNull();
      expect(tree.root!.right!.left!.value).toBe(60);
      expect(tree.root!.right!.left!.color).toBe('black');
      expect(tree.root!.right!.left!.left).toBeNull();
      expect(tree.root!.right!.left!.right).toBeNull();
      expect(tree.root!.right!.right).not.toBeNull();
      expect(tree.root!.right!.right!.value).toBe(90);
      expect(tree.root!.right!.right!.color).toBe('black');
      expect(tree.root!.right!.right!.left).toBeNull();
      expect(tree.root!.right!.right!.right).toBeNull();

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([10, 30, 50, 60, 80, 90]);
    });
  });

  describe('delete: invariants preserved', () => {
    function blackHeight(node: RBTreeNode<number> | null): number {
      if (node === null) return 1;
      const lh = blackHeight(node.left);
      if (lh < 0) return -1;
      const rh = blackHeight(node.right);
      if (rh < 0) return -1;
      if (lh !== rh) return -1;
      return lh + (node.color === 'black' ? 1 : 0);
    }

    function redRedViolations(tree: RBTree<number>): string[] {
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

    function inOrderValues(tree: RBTree<number>): number[] {
      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      return values;
    }

    function assertInvariants(tree: RBTree<number>) {
      if (tree.root !== null) {
        expect(tree.root.color).toBe('black');
      }

      expect(redRedViolations(tree)).toEqual([]);
      expect(blackHeight(tree.root)).toBeGreaterThanOrEqual(1);

      const values = inOrderValues(tree);
      const sorted = [...values].sort((a, b) => a - b);
      expect(values).toEqual(sorted);
    }

    it('after each delete(15, 5, 1, 20, 10, 0, 25, 12, 18, 17) on a tree built from insert([10, 5, 15, 1, 2, 8, 12, 18, 3, 17, 0, 7, 20, 14, 25]) the invariants are preserved and the length decreased by 1', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15, 1, 2, 8, 12, 18, 3, 17, 0, 7, 20, 14, 25]) {
        tree.insert(v);
      }

      const initial = inOrderValues(tree);
      expect(initial).toHaveLength(15);
      assertInvariants(tree);

      let size = initial.length;
      const toDelete = [15, 5, 1, 20, 10, 0, 25, 12, 18, 17];

      for (const v of toDelete) {
        expect(tree.delete(v)).toBe(true);
        size -= 1;
        expect(inOrderValues(tree)).toHaveLength(size);
        assertInvariants(tree);
      }

      expect(inOrderValues(tree)).toEqual([2, 3, 7, 8, 14]);
    });

    it('removing all elements one by one: invariants hold after each step, at the end root === null and bh = 1', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15, 1, 2, 8, 12, 18, 3, 17, 0, 7, 20, 14, 25]) {
        tree.insert(v);
      }

      const all = inOrderValues(tree).reverse();

      for (const v of all) {
        expect(tree.delete(v)).toBe(true);
        assertInvariants(tree);
      }

      expect(tree.root).toBeNull();
      expect(inOrderValues(tree)).toEqual([]);
      expect(blackHeight(tree.root)).toBe(1);
    });

    it('removing the root on each step: the root remains black and invariants are preserved', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15, 1, 2, 8, 12, 18, 3, 17, 0, 7, 20, 14, 25]) {
        tree.insert(v);
      }

      while (tree.root !== null) {
        const rootValue = tree.root.value;
        expect(tree.delete(rootValue)).toBe(true);
        assertInvariants(tree);
      }

      expect(tree.root).toBeNull();
    });

    it('random insert/delete sequences preserve contents and all invariants after each operation', () => {
      let state = 0x12345678;
      const random = () => {
        state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
        return state / 0x100000000;
      };

      const tree = new RBTree<number>();
      const expected = new Set<number>();

      for (let i = 0; i < 2500; i++) {
        const value = Math.floor(random() * 200);

        if (random() < 0.52) {
          tree.insert(value);
          expected.add(value);
        } else {
          expect(tree.delete(value)).toBe(expected.delete(value));
        }

        expect(tree.isValidRedBlackTree()).toBe(true);
        expect([...tree]).toEqual([...expected].sort((a, b) => a - b));
        expect(tree.size()).toBe(expected.size);
      }
    });

    it('repeated delete and re-insert cycles preserve validity', () => {
      const tree = new RBTree<number>();
      for (let round = 0; round < 40; round++) {
        const values = Array.from({ length: 60 }, (_, i) => i + round * 100);

        for (let i = values.length - 1; i > 0; i--) {
          const j = (i * 17 + round * 13) % (i + 1);
          [values[i], values[j]] = [values[j]!, values[i]!];
        }

        for (const value of values) {
          tree.insert(value);
          expect(tree.isValidRedBlackTree()).toBe(true);
        }

        for (const value of values) {
          expect(tree.delete(value)).toBe(true);
          expect(tree.isValidRedBlackTree()).toBe(true);
        }

        expect(tree.isEmpty()).toBe(true);
      }
    });
  });

  describe('isValidRedBlackTree', () => {
    it('empty tree — true (no violations)', () => {
      const tree = new RBTree<number>();
      expect(tree.isValidRedBlackTree()).toBe(true);
    });

    it('single black root — true', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      expect(tree.isValidRedBlackTree()).toBe(true);
    });

    it('valid tree after 15 inserts and 10 deletes — true at each step', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15, 1, 2, 8, 12, 18, 3, 17, 0, 7, 20, 14, 25]) {
        tree.insert(v);
        expect(tree.isValidRedBlackTree()).toBe(true);
      }
      for (const v of [15, 5, 1, 20, 10, 0, 25, 12, 18, 17]) {
        tree.delete(v);
        expect(tree.isValidRedBlackTree()).toBe(true);
      }
    });

    it('red root — false', () => {
      const tree = new RBTree<number>();
      tree.root = new RBTreeNode(10, 'red');
      expect(tree.isValidRedBlackTree()).toBe(false);
    });

    it('two reds in a row — false', () => {
      const tree = new RBTree<number>();
      tree.root = new RBTreeNode(10, 'black');
      tree.root.left = new RBTreeNode(5, 'red');
      tree.root.left.left = new RBTreeNode(2, 'red');
      expect(tree.isValidRedBlackTree()).toBe(false);
    });

    it('unequal black heights — false', () => {
      const tree = new RBTree<number>();
      tree.root = new RBTreeNode(10, 'black');
      tree.root.left = new RBTreeNode(5, 'black');
      expect(tree.isValidRedBlackTree()).toBe(false);
    });

    it('rejects a tree with violated BST order', () => {
      const tree = new RBTree<number>();
      tree.root = new RBTreeNode(10, 'black');
      tree.root.left = new RBTreeNode(15, 'red');
      expect(tree.isValidRedBlackTree()).toBe(false);
    });
  });

  describe('size / isEmpty', () => {
    it('empty tree: size() === 0, isEmpty() === true', () => {
      const tree = new RBTree<number>();
      expect(tree.size()).toBe(0);
      expect(tree.isEmpty()).toBe(true);
    });

    it('after one insert: size() === 1, isEmpty() === false', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      expect(tree.size()).toBe(1);
      expect(tree.isEmpty()).toBe(false);
    });

    it('after several inserts: size() matches the number of unique values', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15, 1, 20]) {
        tree.insert(v);
      }
      expect(tree.size()).toBe(5);
      expect(tree.isEmpty()).toBe(false);
    });

    it('inserting a duplicate does not increase size', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.insert(5);
      tree.insert(10);
      tree.insert(5);
      tree.insert(10);
      expect(tree.size()).toBe(2);
    });

    it('successful delete decreases size by 1', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15]) {
        tree.insert(v);
      }
      expect(tree.size()).toBe(3);
      expect(tree.delete(5)).toBe(true);
      expect(tree.size()).toBe(2);
    });

    it('delete of a nonexistent value does not change size', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15]) {
        tree.insert(v);
      }
      expect(tree.delete(99)).toBe(false);
      expect(tree.size()).toBe(3);
    });

    it('after removing all elements: size() === 0, isEmpty() === true, root === null', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15, 1, 20]) {
        tree.insert(v);
      }
      for (const v of [10, 5, 15, 1, 20]) {
        expect(tree.delete(v)).toBe(true);
      }
      expect(tree.size()).toBe(0);
      expect(tree.isEmpty()).toBe(true);
      expect(tree.root).toBeNull();
    });

    it('repeated insert/delete cycles keep size consistent with contents', () => {
      const tree = new RBTree<number>();
      const values = [10, 5, 15, 1, 20, 7, 12, 17, 3, 8];
      let expected = 0;

      for (const v of values) {
        tree.insert(v);
        expected += 1;
        expect(tree.size()).toBe(expected);
      }

      for (const v of [5, 20, 3, 15]) {
        expect(tree.delete(v)).toBe(true);
        expected -= 1;
        expect(tree.size()).toBe(expected);
        expect(tree.isEmpty()).toBe(false);
      }
    });
  });

  describe('min / max', () => {
    it('empty tree: min() === null, max() === null', () => {
      const tree = new RBTree<number>();
      expect(tree.min()).toBeNull();
      expect(tree.max()).toBeNull();
    });

    it('single element: min() === max() === that element', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      expect(tree.min()).toBe(10);
      expect(tree.max()).toBe(10);
    });

    it('several elements via insert: min = smallest, max = largest', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15, 1, 20, 7, 12, 17, 3, 8]) {
        tree.insert(v);
      }
      expect(tree.min()).toBe(1);
      expect(tree.max()).toBe(20);
    });

    it('after deletions min / max are recomputed', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15, 1, 20]) {
        tree.insert(v);
      }
      expect(tree.min()).toBe(1);
      expect(tree.max()).toBe(20);

      expect(tree.delete(1)).toBe(true);
      expect(tree.min()).toBe(5);

      expect(tree.delete(20)).toBe(true);
      expect(tree.max()).toBe(15);
    });

    it('custom reverse comparator: min() follows the comparator (largest by value), max() is the smallest', () => {
      const reverse = (a: number, b: number) => b - a;
      const tree = new RBTree<number>(reverse);
      for (const v of [10, 5, 15, 1, 20]) {
        tree.insert(v);
      }
      expect(tree.min()).toBe(20);
      expect(tree.max()).toBe(1);
    });

    it('after removing all elements min() === null, max() === null', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15]) {
        tree.insert(v);
      }
      for (const v of [10, 5, 15]) {
        expect(tree.delete(v)).toBe(true);
      }
      expect(tree.min()).toBeNull();
      expect(tree.max()).toBeNull();
    });
  });

  describe('clear', () => {
    it('on an empty tree: clear() does not throw, root remains null, size() === 0, isEmpty() === true', () => {
      const tree = new RBTree<number>();
      expect(() => tree.clear()).not.toThrow();
      expect(tree.root).toBeNull();
      expect(tree.size()).toBe(0);
      expect(tree.isEmpty()).toBe(true);
    });

    it('after clear on a non-empty tree: root === null, size() === 0, isEmpty() === true', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15, 1, 20]) {
        tree.insert(v);
      }
      expect(tree.isEmpty()).toBe(false);

      tree.clear();

      expect(tree.root).toBeNull();
      expect(tree.size()).toBe(0);
      expect(tree.isEmpty()).toBe(true);
    });

    it('after clear: min() === null, max() === null, isValidRedBlackTree() === true', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15, 1, 20]) {
        tree.insert(v);
      }

      tree.clear();

      expect(tree.min()).toBeNull();
      expect(tree.max()).toBeNull();
      expect(tree.isValidRedBlackTree()).toBe(true);
    });

    it('after clear: find returns null, has returns false', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15]) {
        tree.insert(v);
      }

      tree.clear();

      expect(tree.find(10)).toBeNull();
      expect(tree.find(5)).toBeNull();
      expect(tree.has(10)).toBe(false);
      expect(tree.has(5)).toBe(false);
    });

    it('after clear: inOrder and bfs do not invoke the callback', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15]) {
        tree.insert(v);
      }

      tree.clear();

      let inOrderCalls = 0;
      let bfsCalls = 0;

      expect(tree.inOrder(() => {
        inOrderCalls++;
        return true;
      })).toBe(true);
      expect(tree.bfs(() => {
        bfsCalls++;
        return true;
      })).toBe(true);

      expect(inOrderCalls).toBe(0);
      expect(bfsCalls).toBe(0);
    });

    it('clear can be called several times in a row without errors', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15]) {
        tree.insert(v);
      }

      expect(() => {
        tree.clear();
        tree.clear();
        tree.clear();
      }).not.toThrow();

      expect(tree.root).toBeNull();
      expect(tree.isEmpty()).toBe(true);
    });

    it('after clear you can insert again, and the tree works', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15]) {
        tree.insert(v);
      }
      tree.clear();

      tree.insert(42);
      expect(tree.size()).toBe(1);
      expect(tree.isEmpty()).toBe(false);
      expect(tree.root).not.toBeNull();
      expect(tree.root!.value).toBe(42);
      expect(tree.root!.color).toBe('black');
      expect(tree.min()).toBe(42);
      expect(tree.max()).toBe(42);
      expect(tree.isValidRedBlackTree()).toBe(true);

      tree.insert(7);
      tree.insert(99);
      expect(tree.size()).toBe(3);
      expect(tree.min()).toBe(7);
      expect(tree.max()).toBe(99);
      expect(tree.isValidRedBlackTree()).toBe(true);
    });

    it('clear does not change the comparator: reverse comparator keeps working after clear', () => {
      const reverse = (a: number, b: number) => b - a;
      const tree = new RBTree<number>(reverse);
      for (const v of [10, 5, 15]) {
        tree.insert(v);
      }

      tree.clear();
      expect(tree.comparator).toBe(reverse);

      tree.insert(10);
      tree.insert(5);
      tree.insert(15);

      expect(tree.root!.value).toBe(10);
      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(15);
      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(5);
      expect(tree.min()).toBe(15);
      expect(tree.max()).toBe(5);
      expect(tree.isValidRedBlackTree()).toBe(true);
    });
  });

  describe('Symbol.iterator', () => {
    it('empty tree: [...tree] === [], for...of does not iterate', () => {
      const tree = new RBTree<number>();
      expect([...tree]).toEqual([]);

      let calls = 0;
      for (const _ of tree) {
        calls++;
      }
      expect(calls).toBe(0);
    });

    it('single element: [...tree] === [10]', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      expect([...tree]).toEqual([10]);
    });

    it('several elements: [...tree] === ascending inOrder values for the default comparator', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15, 1, 20, 7, 12, 17, 3, 8]) {
        tree.insert(v);
      }
      expect([...tree]).toEqual([1, 3, 5, 7, 8, 10, 12, 15, 17, 20]);
    });

    it('for...of iterates all values in inOrder', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15, 1, 20]) {
        tree.insert(v);
      }

      const seen: number[] = [];
      for (const v of tree) {
        seen.push(v);
      }
      expect(seen).toEqual([1, 5, 10, 15, 20]);
    });

    it('Array.from(tree) works the same as [...tree]', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15, 1, 20]) {
        tree.insert(v);
      }
      expect(Array.from(tree)).toEqual([1, 5, 10, 15, 20]);
    });

    it('each [Symbol.iterator]() call yields an independent iterator', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15]) {
        tree.insert(v);
      }

      const it1 = tree[Symbol.iterator]();
      const it2 = tree[Symbol.iterator]();

      const a = it1.next();
      expect(a.done).toBe(false);
      expect(a.value).toBe(5);

      const b = it2.next();
      expect(b.done).toBe(false);
      expect(b.value).toBe(5);

      const a2 = it1.next();
      expect(a2.done).toBe(false);
      expect(a2.value).toBe(10);

      const b2 = it2.next();
      expect(b2.done).toBe(false);
      expect(b2.value).toBe(10);
    });

    it('after exhaustion the iterator returns done === true', () => {
      const tree = new RBTree<number>();
      tree.insert(10);

      const it = tree[Symbol.iterator]();
      expect(it.next()).toEqual({ value: 10, done: false });
      const end = it.next();
      expect(end.done).toBe(true);
    });

    it('after clear() — empty array', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15]) {
        tree.insert(v);
      }
      tree.clear();
      expect([...tree]).toEqual([]);
    });

    it('reflects current state after insert / delete', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15]) {
        tree.insert(v);
      }
      expect([...tree]).toEqual([5, 10, 15]);

      tree.delete(10);
      expect([...tree]).toEqual([5, 15]);

      tree.insert(7);
      expect([...tree]).toEqual([5, 7, 15]);
    });

    it('custom reverse comparator: inOrder yields descending values', () => {
      const reverse = (a: number, b: number) => b - a;
      const tree = new RBTree<number>(reverse);
      for (const v of [10, 5, 15, 1, 20]) {
        tree.insert(v);
      }
      expect([...tree]).toEqual([20, 15, 10, 5, 1]);
    });
  });

  describe('toString / print', () => {
    describe('toString: [...this].toString()', () => {
      it('empty tree → ""', () => {
        const tree = new RBTree<number>();
        expect(tree.toString()).toBe('');
      });

      it('single element → "10" (no brackets, no color)', () => {
        const tree = new RBTree<number>();
        tree.insert(10);
        expect(tree.toString()).toBe('10');
      });

      it('several elements → comma-separated values in inOrder', () => {
        const tree = new RBTree<number>();
        for (const v of [10, 5, 15]) {
          tree.insert(v);
        }
        expect(tree.toString()).toBe('5,10,15');
      });

      it('large tree → inOrder order, comma-separated', () => {
        const tree = new RBTree<number>();
        for (const v of [10, 5, 15, 1, 20, 7, 12, 17, 3, 8]) {
          tree.insert(v);
        }
        expect(tree.toString()).toBe('1,3,5,7,8,10,12,15,17,20');
      });

      it('after delete reflects current contents', () => {
        const tree = new RBTree<number>();
        for (const v of [10, 5, 15]) {
          tree.insert(v);
        }
        expect(tree.toString()).toBe('5,10,15');

        tree.delete(10);
        expect(tree.toString()).toBe('5,15');
      });

      it('after clear → ""', () => {
        const tree = new RBTree<number>();
        for (const v of [10, 5, 15]) {
          tree.insert(v);
        }
        tree.clear();
        expect(tree.toString()).toBe('');
      });

      it('custom reverse comparator → inOrder order (descending by value)', () => {
        const reverse = (a: number, b: number) => b - a;
        const tree = new RBTree<number>(reverse);
        for (const v of [10, 5, 15, 1, 20]) {
          tree.insert(v);
        }
        expect(tree.toString()).toBe('20,15,10,5,1');
      });

      it('strictly equal to [...tree].toString()', () => {
        const tree = new RBTree<number>();
        for (const v of [10, 5, 15, 1, 20]) {
          tree.insert(v);
        }
        expect(tree.toString()).toBe([...tree].toString());
      });
    });

    describe('print: preorder with L:/R: and 2*depth indent', () => {
      it('empty tree → ""', () => {
        const tree = new RBTree<number>();
        expect(tree.print()).toBe('');
      });

      it('single node → "10(B)" with no indent', () => {
        const tree = new RBTree<number>();
        tree.root = new RBTreeNode(10, 'black');
        expect(tree.print()).toBe('10(B)');
      });

      it('node with two children: L: and R: at depth 1', () => {
        const tree = new RBTree<number>();
        tree.root = new RBTreeNode(10, 'black');
        tree.root.left = new RBTreeNode(5, 'red');
        tree.root.right = new RBTreeNode(15, 'red');

        expect(tree.print()).toBe(
          '10(B)\n' +
          '  L: 5(R)\n' +
          '  R: 15(R)'
        );
      });

      it('only left child → one L: line at depth 1', () => {
        const tree = new RBTree<number>();
        tree.root = new RBTreeNode(10, 'black');
        tree.root.left = new RBTreeNode(5, 'red');

        expect(tree.print()).toBe(
          '10(B)\n' +
          '  L: 5(R)'
        );
      });

      it('only right child → one R: line at depth 1', () => {
        const tree = new RBTree<number>();
        tree.root = new RBTreeNode(10, 'black');
        tree.root.right = new RBTreeNode(15, 'red');

        expect(tree.print()).toBe(
          '10(B)\n' +
          '  R: 15(R)'
        );
      });

      it('three-level tree: 2*depth indent, preorder', () => {
        const tree = new RBTree<number>();
        tree.root = new RBTreeNode(10, 'black');
        tree.root.left = new RBTreeNode(5, 'red');
        tree.root.right = new RBTreeNode(15, 'black');
        tree.root.left.left = new RBTreeNode(2, 'black');
        tree.root.left.right = new RBTreeNode(7, 'black');

        expect(tree.print()).toBe(
          '10(B)\n' +
          '  L: 5(R)\n' +
          '    L: 2(B)\n' +
          '    R: 7(B)\n' +
          '  R: 15(B)'
        );
      });

      it('preorder: the root\'s right subtree comes after the entire left', () => {
        const tree = new RBTree<number>();
        tree.root = new RBTreeNode(20, 'black');
        tree.root.left = new RBTreeNode(10, 'black');
        tree.root.right = new RBTreeNode(30, 'black');
        tree.root.left.left = new RBTreeNode(5, 'red');
        tree.root.right.right = new RBTreeNode(40, 'red');

        expect(tree.print()).toBe(
          '20(B)\n' +
          '  L: 10(B)\n' +
          '    L: 5(R)\n' +
          '  R: 30(B)\n' +
          '    R: 40(R)'
        );
      });

      it('does not end with \\n', () => {
        const tree = new RBTree<number>();
        for (const v of [10, 5, 15]) {
          tree.insert(v);
        }
        expect(tree.print().endsWith('\n')).toBe(false);
      });

      it('does not mutate the tree: values and structure are preserved', () => {
        const tree = new RBTree<number>();
        for (const v of [10, 5, 15]) {
          tree.insert(v);
        }

        const before = [...tree];
        const printBefore = tree.print();

        const after = [...tree];
        expect(after).toEqual(before);
        expect(tree.print()).toBe(printBefore);
      });

      it('after insert: integration — insert colors are visible in output', () => {
        const tree = new RBTree<number>();
        for (const v of [10, 5, 15]) {
          tree.insert(v);
        }
        expect(tree.print()).toBe(
          '10(B)\n' +
          '  L: 5(R)\n' +
          '  R: 15(R)'
        );
      });

      it('after clear → ""', () => {
        const tree = new RBTree<number>();
        for (const v of [10, 5, 15]) {
          tree.insert(v);
        }
        tree.clear();
        expect(tree.print()).toBe('');
      });
    });
  });

  describe('static API', () => {
    describe('RBTreeNode.isNodeBlack', () => {
      it('null → true (null is black)', () => {
        expect(RBTreeNode.isNodeBlack(null)).toBe(true);
      });

      it('black node → true', () => {
        expect(RBTreeNode.isNodeBlack(new RBTreeNode(10, 'black'))).toBe(true);
      });

      it('red node → false', () => {
        expect(RBTreeNode.isNodeBlack(new RBTreeNode(10, 'red'))).toBe(false);
      });

      it('node with red and black children: node\'s own color determines the result, not its children', () => {
        const blackWithRedChildren = new RBTreeNode(
          10,
          'black',
          new RBTreeNode(5, 'red'),
          new RBTreeNode(15, 'red'),
        );
        expect(RBTreeNode.isNodeBlack(blackWithRedChildren)).toBe(true);

        const redWithBlackChildren = new RBTreeNode(
          10,
          'red',
          new RBTreeNode(5, 'black'),
          new RBTreeNode(15, 'black'),
        );
        expect(RBTreeNode.isNodeBlack(redWithBlackChildren)).toBe(false);
      });
    });

    describe('RBTree.inorder — via mock', () => {
      it('null → true, callback is never invoked', () => {
        const cb = mock((_node: RBTreeNode<number>) => true);
        const result = RBTree.inorder(null, cb);

        expect(result).toBe(true);
        expect(cb).toHaveBeenCalledTimes(0);
        expect(cb.mock.calls).toEqual([]);
      });

      it('single node → exactly one call with this node', () => {
        const node = new RBTreeNode(10, 'black');
        const cb = mock((_node: RBTreeNode<number>) => true);
        const result = RBTree.inorder(node, cb);

        expect(result).toBe(true);
        expect(cb).toHaveBeenCalledTimes(1);
        expect(cb).toHaveBeenCalledWith(node);
        expect(cb.mock.calls[0]![0]).toBe(node);
        expect(cb.mock.calls[0]![0].value).toBe(10);
      });

      it('L→N→R order: 5 calls in exactly that order, each with a specific node', () => {
        const root = new RBTreeNode(10, 'black');
        root.left = new RBTreeNode(5, 'red');
        root.right = new RBTreeNode(15, 'red');
        root.left.left = new RBTreeNode(2, 'black');
        root.left.right = new RBTreeNode(7, 'black');

        const cb = mock((_node: RBTreeNode<number>) => true);
        const result = RBTree.inorder(root, cb);

        expect(result).toBe(true);
        expect(cb).toHaveBeenCalledTimes(5);

        expect(cb.mock.calls.map((call) => call[0].value)).toEqual([2, 5, 7, 10, 15]);

        expect(cb.mock.calls[0]![0]).toBe(root.left!.left!);
        expect(cb.mock.calls[1]![0]).toBe(root.left!);
        expect(cb.mock.calls[2]![0]).toBe(root.left!.right!);
        expect(cb.mock.calls[3]![0]).toBe(root);
        expect(cb.mock.calls[4]![0]).toBe(root.right!);
      });

      it('false from the callback → exactly 2 calls (2 and 5), then stops; returns false', () => {
        const root = new RBTreeNode(10, 'black');
        root.left = new RBTreeNode(5, 'red');
        root.right = new RBTreeNode(15, 'red');
        root.left.left = new RBTreeNode(2, 'black');
        root.left.right = new RBTreeNode(7, 'black');

        const cb = mock((node: RBTreeNode<number>) => node.value !== 5);
        const result = RBTree.inorder(root, cb);

        expect(result).toBe(false);
        expect(cb).toHaveBeenCalledTimes(2);
        expect(cb.mock.calls.map((call) => call[0].value)).toEqual([2, 5]);
        expect(cb.mock.calls[0]![0]).toBe(root.left!.left!);
        expect(cb.mock.calls[1]![0]).toBe(root.left!);

        expect(cb.mock.calls.some((call) => call[0] === root.left!.right!)).toBe(false);
        expect(cb.mock.calls.some((call) => call[0] === root)).toBe(false);
        expect(cb.mock.calls.some((call) => call[0] === root.right!)).toBe(false);
      });

      it('starts traversal from the given node (not the tree\'s root)', () => {
        const root = new RBTreeNode(10, 'black');
        root.left = new RBTreeNode(5, 'black');
        root.right = new RBTreeNode(20, 'black');

        const cb = mock((_node: RBTreeNode<number>) => true);
        RBTree.inorder(root.right, cb);

        expect(cb).toHaveBeenCalledTimes(1);
        expect(cb.mock.calls[0]![0]).toBe(root.right);
        expect(cb.mock.calls[0]![0].value).toBe(20);
      });
    });

    describe('RBTree.bfs — via mock', () => {
      it('null → true, callback is never invoked', () => {
        const cb = mock((_node: RBTreeNode<number>) => true);
        const result = RBTree.bfs(null, cb);

        expect(result).toBe(true);
        expect(cb).toHaveBeenCalledTimes(0);
        expect(cb.mock.calls).toEqual([]);
      });

      it('level order, left to right: 6 calls, order [10, 5, 15, 2, 7, 20]', () => {
        const root = new RBTreeNode(10, 'black');
        root.left = new RBTreeNode(5, 'black');
        root.right = new RBTreeNode(15, 'black');
        root.left.left = new RBTreeNode(2, 'red');
        root.left.right = new RBTreeNode(7, 'red');
        root.right.right = new RBTreeNode(20, 'red');

        const cb = mock((_node: RBTreeNode<number>) => true);
        const result = RBTree.bfs(root, cb);

        expect(result).toBe(true);
        expect(cb).toHaveBeenCalledTimes(6);
        expect(cb.mock.calls.map((call) => call[0].value)).toEqual([10, 5, 15, 2, 7, 20]);

        expect(cb.mock.calls[0]![0]).toBe(root);
        expect(cb.mock.calls[1]![0]).toBe(root.left);
        expect(cb.mock.calls[2]![0]).toBe(root.right);
        expect(cb.mock.calls[3]![0]).toBe(root.left!.left);
        expect(cb.mock.calls[4]![0]).toBe(root.left!.right);
        expect(cb.mock.calls[5]![0]).toBe(root.right!.right);
      });

      it('false from the callback at 15 → exactly 3 calls [10, 5, 15], stops; returns false', () => {
        const root = new RBTreeNode(10, 'black');
        root.left = new RBTreeNode(5, 'black');
        root.right = new RBTreeNode(15, 'black');
        root.left.left = new RBTreeNode(2, 'red');
        root.left.right = new RBTreeNode(7, 'red');

        const cb = mock((node: RBTreeNode<number>) => node.value !== 15);
        const result = RBTree.bfs(root, cb);

        expect(result).toBe(false);
        expect(cb).toHaveBeenCalledTimes(3);
        expect(cb.mock.calls.map((call) => call[0].value)).toEqual([10, 5, 15]);
        expect(cb.mock.calls[0]![0]).toBe(root);
        expect(cb.mock.calls[1]![0]).toBe(root.left);
        expect(cb.mock.calls[2]![0]).toBe(root.right);
      });

      it('explicit queue: traversal starts from the root, and after processing it continues from the passed nodes', () => {
        const extra = new RBTreeNode(99, 'red');
        const root = new RBTreeNode(10, 'black');
        root.left = new RBTreeNode(5, 'black');

        const cb = mock((_node: RBTreeNode<number>) => true);
        const result = RBTree.bfs(root, cb, [extra]);

        expect(result).toBe(true);
        expect(cb).toHaveBeenCalledTimes(3);
        expect(cb.mock.calls.map((call) => call[0].value)).toEqual([10, 99, 5]);
        expect(cb.mock.calls[0]![0]).toBe(root);
        expect(cb.mock.calls[1]![0]).toBe(extra);
        expect(cb.mock.calls[2]![0]).toBe(root.left);
      });

      it('starts traversal from the given node (not the tree\'s root)', () => {
        const root = new RBTreeNode(10, 'black');
        root.left = new RBTreeNode(5, 'black');
        root.right = new RBTreeNode(15, 'black');

        const cb = mock((_node: RBTreeNode<number>) => true);
        RBTree.bfs(root.right, cb);

        expect(cb).toHaveBeenCalledTimes(1);
        expect(cb.mock.calls[0]![0]).toBe(root.right);
        expect(cb.mock.calls[0]![0].value).toBe(15);
      });
    });

    describe('RBTree.preorder (regression guard for internal helper) — via mock', () => {
      it('null → true, callback is never invoked', () => {
        const cb = mock((_node: RBTreeNode<number>) => true);
        const result = RBTree.preorder(null, cb);

        expect(result).toBe(true);
        expect(cb).toHaveBeenCalledTimes(0);
        expect(cb.mock.calls).toEqual([]);
      });

      it('single node → exactly one call with this node', () => {
        const node = new RBTreeNode(10, 'black');
        const cb = mock((_node: RBTreeNode<number>) => true);
        const result = RBTree.preorder(node, cb);

        expect(result).toBe(true);
        expect(cb).toHaveBeenCalledTimes(1);
        expect(cb.mock.calls[0]![0]).toBe(node);
      });

      it('N→L→R order: 5 calls, order [10, 5, 2, 7, 15]', () => {
        const root = new RBTreeNode(10, 'black');
        root.left = new RBTreeNode(5, 'red');
        root.right = new RBTreeNode(15, 'red');
        root.left.left = new RBTreeNode(2, 'black');
        root.left.right = new RBTreeNode(7, 'black');

        const cb = mock((_node: RBTreeNode<number>) => true);
        const result = RBTree.preorder(root, cb);

        expect(result).toBe(true);
        expect(cb).toHaveBeenCalledTimes(5);
        expect(cb.mock.calls.map((call) => call[0].value)).toEqual([10, 5, 2, 7, 15]);

        expect(cb.mock.calls[0]![0]).toBe(root);
        expect(cb.mock.calls[1]![0]).toBe(root.left);
        expect(cb.mock.calls[2]![0]).toBe(root.left!.left);
        expect(cb.mock.calls[3]![0]).toBe(root.left!.right);
        expect(cb.mock.calls[4]![0]).toBe(root.right);
      });

      it('false from the callback at 5 → exactly 2 calls [10, 5], stops; returns false', () => {
        const root = new RBTreeNode(10, 'black');
        root.left = new RBTreeNode(5, 'red');
        root.right = new RBTreeNode(15, 'red');
        root.left.left = new RBTreeNode(2, 'black');
        root.left.right = new RBTreeNode(7, 'black');

        const cb = mock((node: RBTreeNode<number>) => node.value !== 5);
        const result = RBTree.preorder(root, cb);

        expect(result).toBe(false);
        expect(cb).toHaveBeenCalledTimes(2);
        expect(cb.mock.calls.map((call) => call[0].value)).toEqual([10, 5]);
        expect(cb.mock.calls[0]![0]).toBe(root);
        expect(cb.mock.calls[1]![0]).toBe(root.left);
      });

      it('isValidRedBlackTree relies on preorder: a manually corrupted tree is caught', () => {
        const tree = new RBTree<number>();
        tree.root = new RBTreeNode(10, 'red');
        tree.root.left = new RBTreeNode(5, 'red');
        tree.root.right = new RBTreeNode(15, 'black');
        expect(tree.isValidRedBlackTree()).toBe(false);
      });
    });
  });
});
