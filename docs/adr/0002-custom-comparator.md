# ADR-0002: Custom comparator via constructor

- Status: Accepted

## Context
The tree should work not only with naturally ordered types (`number`, `string`)
but also with arbitrary ones where the natural order is undefined or unwanted
(reverse order, order by a field, etc.).

## Decision
Constructor `RBTree<T>(comparator?: (a: T, b: T) => number)`.
Without an argument — natural order (`DEFAULT_COMPARATOR`).
Duplicates are detected during the `insert` descent via the comparator (not via
`find`).

## Consequences
- The comparator is part of the tree state (`tree.comparator`) and survives
  `clear`.
- `insert` compares at every descent step; on a duplicate — no-op.
- `min`/`max`/`[Symbol.iterator]`/`toString` follow the comparator.
