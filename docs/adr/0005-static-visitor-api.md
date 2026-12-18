# ADR-0005: Static visitor API on `RBTree` and `RBTreeNode`

- Status: Accepted

## Context
Traversals are needed not only from the tree's root but from an arbitrary node
(e.g. for debugging, or for `isValidRedBlackTree` on a subtree).

## Decision
`RBTree.inorder(node, cb)`, `RBTree.bfs(node, cb, queue?)`,
`RBTree.preorder(node, cb)` — static methods operating from a given node
(`null` → `true`). Instance methods `inOrder`/`bfs` delegate to the static
versions. `RBTreeNode.isNodeBlack(node)` — a public static predicate.

## Consequences
- Static versions are tested independently via `mock` (see ADR-0009).
- `queue` in `bfs` is used internally but is publicly accessible.
