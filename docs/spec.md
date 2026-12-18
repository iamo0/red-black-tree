# Specification: Red-Black Tree

Contract for `RBTree<T>` and `RBTreeNode<T>`.

## Types

```ts
type Color = 'red' | 'black';
type Comparator<T> = (a: T, b: T) => number;

class RBTreeNode<T> {
  value: T;
  color: Color;
  left: RBTreeNode<T> | null;
  right: RBTreeNode<T> | null;

  constructor(
    value: T,
    color?: Color,
    left?: RBTreeNode<T> | null,
    right?: RBTreeNode<T> | null,
  );

  static isNodeBlack<T>(node: RBTreeNode<T> | null): boolean;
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
  inOrder(cb: (node: RBTreeNode<T>) => boolean): boolean;
  bfs(cb: (node: RBTreeNode<T>) => boolean): boolean;

  // Metadata
  size(): number;
  isEmpty(): boolean;
  min(): T | null;
  max(): T | null;
  clear(): void;
  isValidRedBlackTree(): boolean;

  // Iteration and formatting
  [Symbol.iterator](): Iterator<T>;
  toString(): string;
  print(): string;

  // Static visitor API
  static inorder<T>(node: RBTreeNode<T> | null, cb: (node: RBTreeNode<T>) => boolean): boolean;
  static bfs<T>(node: RBTreeNode<T> | null, cb: (node: RBTreeNode<T>) => boolean, queue?: RBTreeNode<T>[]): boolean;
  static preorder<T>(node: RBTreeNode<T> | null, cb: (node: RBTreeNode<T>) => boolean): boolean;
}
```

## Invariants

1. **BST.** For any node `n`: `cmp(n.left.value, n.value) < 0` and
   `cmp(n.value, n.right.value) < 0`.
2. **Black root.** `root === null || root.color === 'black'`.
3. **No two reds in a row.** If `n.color === 'red'`, then
   `n.left?.color !== 'red'` and `n.right?.color !== 'red'`.
4. **Equal black height.** For any node, every path from it to a `null` leaf
   contains the same number of black nodes.
5. **`null` is black.** `isNodeBlack(null) === true`; when counting black
   height, `null` counts as one black node.

`isValidRedBlackTree()` checks invariants 2–4 (BST is not checked).

## Methods

### `insert(value)`

Inserts a value. If the value is already present (by comparator) — no-op.
The new node is red; `insertFixup` runs afterwards (cases 1–3 and mirrors).
Restores invariants 2–4.

### `delete(value): boolean`

Removes a node. Returns `true` if the node existed, `false` otherwise. A node
with two children is replaced by its successor. Deleting a black node triggers
`deleteFixup` (cases 1–4 and mirrors). Restores invariants 2–4.

### `find(value): RBTreeNode<T> | null`

BST descent. Returns the node or `null`.

### `has(value): boolean`

`find(value) !== null`.

### `inOrder(cb)` / `bfs(cb)`

Callback contract: `(node) => boolean`. `false` — stop the traversal and return
`false`; `true` — continue. On an empty tree the callback is not invoked; the
return value is `true`.

- `inOrder` — L → N → R.
- `bfs` — level by level, left to right.

### `size()` / `isEmpty()`

`size()` — number of nodes. `isEmpty() === (size() === 0)`.

### `min()` / `max()`

Extreme values by the comparator. `null` if the tree is empty.

### `clear()`

`this.root = null`. The comparator is not changed.

### `[Symbol.iterator]()`

A generator of values in `inOrder`. Every call returns an independent iterator.

### `toString()`

`[...this].toString()`.

### `print()`

Preorder. Line format: `'<indent><L:|R: >?<value>(<B|R>)'`. Indent — 2 spaces per
depth. No trailing `\n`.

### Static visitor API

`RBTree.inorder(node, cb)` — L → N → R.
`RBTree.bfs(node, cb, queue?)` — level by level; `queue` lets the traversal
start from a prepared queue (internal use).
`RBTree.preorder(node, cb)` — N → L → R; **internal helper**, not part of the
public visitor API (used by `isValidRedBlackTree` and `print`).

The callback and return contract matches the instance methods.
`node === null` → the callback is not invoked, returns `true`.

## Errors and edge cases

- Inserting a duplicate — no-op.
- `delete` of a nonexistent value — `false`, the tree is unchanged.
- `find`/`has` on an empty tree — `null` / `false`.
- `min`/`max` on an empty tree — `null`.
- `clear` is idempotent.
- Traversals on an empty tree — the callback is not invoked, returns `true`.
