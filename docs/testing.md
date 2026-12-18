# Test conventions

## Imports

```ts
import { describe, it, expect, mock } from 'bun:test';
```

All test imports come from `bun:test`.

## Rules

1. **A test verifies behavior, it does not bypass it.** For deep insertion,
   build a genuinely deep tree — do not replace `root`.
2. **A test does not violate declared interfaces**, including the
   `(node) => boolean` callback contract.
3. **Manual trees preserve BST.** Tests that build trees via `new RBTreeNode`
   must preserve `left.value < parent.value < right.value` (with the default
   comparator).
4. **Manual trees in visitor tests are preserved intentionally.** This keeps
   `inOrder`/`bfs`/`find`/`has` independent from the correctness of
   `insert`/`insertFixup`. Rewriting such tests to use `insert` is forbidden —
   it masks bugs.
5. **Static-API visitors are tested via `mock`.** Verified:
   - call count — `toHaveBeenCalledTimes`;
   - order and argument values — `cb.mock.calls.map(c => c[0].value)`;
   - node reference — `expect(cb.mock.calls[i]![0]).toBe(expected)`.
   Array-trace (`seen.push(...)` inside the callback) is forbidden — it masks
   extra/missing calls.
6. **The callback in `mock` must have a typed parameter** `RBTreeNode<number>`:
   `mock((_node: RBTreeNode<number>) => ...)`. Without the parameter, TS infers
   `mock.calls` as `[]`, and `mock.calls[0]![0]` does not typecheck.

## Files

| File | Purpose |
|---|---|
| `red-black-tree.test.ts` | Functional tests. |
| `red-black-tree.complexity.test.ts` | Deterministic complexity checks (counting comparator + snapshot). |
| `red-black-tree.bench.ts` | Benchmarks (flaky; baseline is a per-machine JSON in `baselines/`). |

## Running

- `bun test` — all tests.
- `bun test -t <pattern>` — filtered.
- `bun run bench` — benchmarks in comparison mode.
- `bun run bench:save` — save a baseline for the current machine.
