# Specification: Red-Black Tree

Contract for `RBTree<T>` and `RBTreeNode<T>`.

## Types

```ts
type RBTreeNodeColor = 'black' | 'red';

type Comparator<T> = (a: T, b: T) => number;
type VisitorCallback<T> = (node: RBTreeNode<T>) => boolean;

class RBTreeNode<T> {
  value: T;
  color: RBTreeNodeColor;
  left: RBTreeNode<T> | null;
  right: RBTreeNode<T> | null;

  constructor(
    value: T,
    color: RBTreeNodeColor,
    left?: RBTreeNode<T> | null,
    right?: RBTreeNode<T> | null,
  );

  static isNodeBlack<P>(node: RBTreeNode<P> | null): boolean;
}

class RBTree<T> {
  root: RBTreeNode<T> | null;
  readonly comparator: Comparator<T>;

  constructor(comparator?: Comparator<T>);

  // BST
  insert(value: T): void;
  delete(value: T): boolean;
  find(value: T): RBTreeNode<T> | null;
  has(value: T): boolean;

  // Traversals (public visitor API)
  inOrder(callback: VisitorCallback<T>): boolean;
  bfs(callback: VisitorCallback<T>): boolean;

  // Metadata
  size(): number;
  isEmpty(): boolean;
  min(node?: RBTreeNode<T>): T | null;
  max(node?: RBTreeNode<T>): T | null;
  clear(): void;
  isValidRedBlackTree(): boolean;

  // Iteration and formatting
  [Symbol.iterator](): Iterator<T>;
  toString(): string;
  print(): string;

  // Static visitor API
  static inorder<P>(node: RBTreeNode<P> | null, callback: VisitorCallback<P>): boolean;
  static bfs<P>(node: RBTreeNode<P> | null, callback: VisitorCallback<P>, initialQueue?: RBTreeNode<P>[]): boolean;
  static preorder<P>(node: RBTreeNode<P> | null, callback: VisitorCallback<P>): boolean;
}
```

## Invariants

1. **BST.** For any node `n` and any non-null child `c` of `n`:
   - if `c === n.left`: `comparator(c.value, n.value) < 0`;
   - if `c === n.right`: `comparator(n.value, c.value) < 0`.
2. **Black root.** `root === null || root.color === 'black'`.
3. **No two reds in a row.** If `n.color === 'red'`, then `n.left?.color !== 'red'` and `n.right?.color !== 'red'`.
4. **Equal black height.** For any node, every path from it to a `null` leaf contains the same number of black nodes.
5. **`null` is black.** `isNodeBlack(null) === true`; when counting black height, `null` counts as one black node.

`isValidRedBlackTree()` checks invariants 1–4.

## Methods

### `insert(value)`

Inserts a value. If the value is already present (by comparator) — no-op. The new node is red unless it becomes the root (which is always black); `insertFixup` runs afterwards (cases 1–3 and mirrors). Restores invariants 2–4.

### `delete(value): boolean`

Removes a node. Returns `true` if the node existed, `false` otherwise. A node with two children is replaced by its successor. If the node removed from its position is black, `deleteFixup` runs (cases 1–4 and mirrors). Restores invariants 2–4.

### `find(value): RBTreeNode<T> | null`

BST descent. Returns the node or `null`.

### `has(value): boolean`

`find(value) !== null`.

### `inOrder(callback)` / `bfs(callback)`

Callback contract: `(node) => boolean`. `false` — stop the traversal and return `false`; `true` — continue. On an empty tree the callback is not invoked; the return value is `true`.

- `inOrder` — L → N → R.
- `bfs` — level by level, left to right.

### `size()` / `isEmpty()`

`size()` — number of nodes. `isEmpty()` — `root === null`.

### `min(node?)` / `max(node?)`

Extreme values by the comparator, starting from `node` (default: the tree root). `null` if the subtree is empty.

### `clear()`

`this.root = null`. The comparator is not changed.

### `[Symbol.iterator]()`

A generator of values in `inOrder`. Every call returns an independent iterator.

### `toString()`

`[...this].toString()`.

### `print()`

Preorder. Line format: `'<indent><L:|R: >?<value>(<B|R>)'`. Indent — 2 spaces per depth. No trailing `\n`.

### Static visitor API

`RBTree.inorder(node, callback)` — L → N → R.
`RBTree.bfs(node, callback, initialQueue?)` — level by level. `initialQueue` is appended after `node` in the initial worklist: the traversal processes `node` first, then the queue, then their children. Used internally; exposed for completeness.
`RBTree.preorder(node, callback)` — N → L → R; **internal helper**, not part of the public visitor API (used by `isValidRedBlackTree` and `print`).

The callback and return contract matches the instance methods. `node === null` → the callback is not invoked, returns `true`.

## Errors and edge cases

- Inserting a duplicate — no-op.
- `delete` of a nonexistent value — `false`, the tree is unchanged.
- `find`/`has` on an empty tree — `null` / `false`.
- `min`/`max` on an empty tree — `null`.
- `clear` is idempotent.
- Traversals on an empty tree — the callback is not invoked, returns `true`.
- **Default comparator and unsupported types.** `DEFAULT_COMPARATOR` is defined only for the primitive types `number`, `string`, `bigint`, `boolean`. When comparing values of a different type (objects, arrays, functions, symbols, `null`, `undefined`) or two different primitive types, it throws an `Error` asking for a custom comparator. Provide `new RBTree(customComparator)` for such values.
