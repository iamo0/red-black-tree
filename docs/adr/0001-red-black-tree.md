# ADR-0001: Red-black tree as the data structure

- Status: Accepted

## Context
We need an associative store with ordered iteration, logarithmic
insert/delete/find, and predictable behavior at scale.

## Decision
Red-black tree.

## Consequences
- `insert`/`delete`/`find` — O(log n) worst case.
- `delete` requires `deleteFixup` (cases 1–4 and mirrors) — the trickiest part.
- Invariants 2–4 of [`docs/spec.md`](../spec.md) (black root, no two reds in a
  row, equal black height) can be verified independently from BST.
