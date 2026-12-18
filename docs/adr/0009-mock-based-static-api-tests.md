# ADR-0009: Mock-based tests for static visitor API

- Status: Accepted

## Context
Array-trace (`seen.push(node.value)` inside the callback) does not catch
extra/missing calls and does not verify that the actual node reference — and
not a copy with the same value — was passed to the callback.

## Decision
Tests for `RBTree.inorder`/`bfs`/`preorder` use `mock` from `bun:test`.
Verified:
- `toHaveBeenCalledTimes(n)` — count;
- `cb.mock.calls.map(c => c[0].value)` — order and values;
- `expect(cb.mock.calls[i]![0]).toBe(expected)` — node reference.

The callback in `mock` must have a typed parameter `RBTreeNode<number>`
(`mock((_node: RBTreeNode<number>) => ...)`): without it TS infers
`mock.calls` as `[]`, and indexing does not typecheck
(`TS2493`/`TS2769`/`TS2532`).

## Consequences
- Value-tracking arrays inside callbacks are forbidden for these tests.
- `mock.calls` is properly typed; reference checks use `toBe`.
