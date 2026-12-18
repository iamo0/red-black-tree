# ADR-0008: Manual trees in visitor / find tests

- Status: Accepted

## Context
If `inOrder`/`bfs`/`find`/`has` were tested against trees built via `insert`,
bugs in `insert` (or `insertFixup`) would mask bugs in the traversals, and vice
versa. It would be impossible to isolate.

## Decision
In visitor tests (inOrder, bfs, find, has), trees are built manually via
`new RBTreeNode` with explicit `left`/`right`. Manual trees must preserve the
BST property: `left.value < parent.value < right.value` (with the default
comparator).

## Consequences
- Traversals and search are tested independently from `insert`.
- Mirror tests where BST cannot be obtained by "flipping" values recompute the
  values to fit the structure.
- Rewriting such tests to use `insert` is forbidden.
