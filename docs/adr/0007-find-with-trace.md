# ADR-0007: `find` and internal `#find(value, trace)`

- Status: Accepted

## Context
`delete` needs the search path (trace) in order to update parent → child links.
The public `find` does not need the trace.

## Decision
Internal BST descent — `#find(value, trace): [node, trace]`.
Public `find(value): RBTreeNode<T> | null` — a wrapper around `[0]`.
`has(value): boolean` — `find(value) !== null`.

## Consequences
- `delete` uses `#find` (full trace) to locate the node and its parent.
- The public API is not expanded.
- `insert` detects duplicates during the descent via the comparator (not via
  `find`).
  