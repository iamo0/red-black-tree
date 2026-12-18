# AGENTS.md

Instructions for AI agents working in this repository.

Project: red-black tree in TypeScript. Built with TDD.

## Documentation

- [`docs/spec.md`](docs/spec.md) — `RBTree` / `RBTreeNode` contract, invariants.
- [`docs/adr/`](docs/adr/) — architecture decisions (ADR-0001…0011).
- [`docs/testing.md`](docs/testing.md) — test conventions.

## Process

- Work strictly by TDD: the user sends an implementation — the agent replies
  with the next test (one test).
- Tests are given one at a time. The user replies with code — then the next test.
- The agent does not comment on code style. Any remark is expressed as a test
  (in text — a single line referencing the test).
- Any scope expansion (new traversals, new methods, new output formats, etc.)
  requires explicit agreement — not "by default".
- **The source of truth is the actual code, not status marks in docs.**
  Before issuing a test, the agent checks that the previous item is actually
  implemented in the code that was sent, rather than trusting a mark in
  `docs/spec.md` or an ADR.
- If the actual code disagrees with `docs/spec.md` — the code wins. The
  disagreement is called out explicitly; the next test follows the actual state
  of the code.
- The agent does not issue a test that depends on an unimplemented method,
  even if `docs/spec.md` says otherwise.

## Response format

- One test per step.
- If a step only changes documentation (`spec.md`, ADR, `testing.md`), the test
  file is not duplicated. The agent writes:
  `red-black-tree.test.ts — unchanged, the same as in the previous message`.
- If a step changes tests, the test file is provided in full (not a fragment).

## Imports in tests

```ts
import { describe, it, expect, mock } from 'bun:test';
```

All test imports come only from `bun:test`.

## Key contracts (do not break without explicit agreement)

- **Comparator** — an optional constructor argument `(a, b) => number`,
  default is natural order. Duplicates are detected during the `insert`
  descent via the comparator, not via `find`.
  → [ADR-0002](docs/adr/0002-custom-comparator.md)
- **Public visitor API** — only `inOrder` and `bfs` (instance methods).
  `preorder` is an internal `static` helper, not part of the public contract
  (used by `isValidRedBlackTree` and `print`). `postOrder` does not exist.
  Tests on `RBTree.preorder` are a regression guard, not a contract.
  → [ADR-0004](docs/adr/0004-public-visitor-surface.md)
- **Visitor callback** — `(node) => boolean`. `false` stops the traversal and
  the method returns `false`; `true` continues. `void` is forbidden. On an
  empty tree the callback is not invoked; the method returns `true`.
  → [ADR-0003](docs/adr/0003-visitor-callback.md)
- **`null` is black.** `RBTreeNode.isNodeBlack(null) === true`.
  → [ADR-0006](docs/adr/0006-null-is-black.md)
- **`find(value): RBTreeNode<T> | null`**, **`has(value): boolean`**.
  `insert` detects duplicates during the descent.
  → [ADR-0007](docs/adr/0007-find-with-trace.md)
- **Static visitor API** — `RBTree.inorder(node, cb)`,
  `RBTree.bfs(node, cb, queue?)`, `RBTree.preorder(node, cb)`,
  `RBTreeNode.isNodeBlack(node)`.
  → [ADR-0005](docs/adr/0005-static-visitor-api.md)
- **`print` / `toString` format** — fixed; do not change without updating
  ADR-0010 and the tests.
  → [ADR-0010](docs/adr/0010-print-and-toString.md)
- **`isValidRedBlackTree()`** checks invariants 2–4 (black root, no two reds
  in a row, equal black heights). BST is not checked.

## Test rules

Details — [`docs/testing.md`](docs/testing.md). Operationally:

- A test verifies behavior, it does not bypass it (for deep insertion, build a
  genuinely deep tree — do not replace `root`).
- A test does not violate the declared interfaces, including the callback
  contract.
- **Manual trees via `new RBTreeNode`** in visitor/find/has tests are preserved
  intentionally: this keeps traversals and search independent from the
  correctness of `insert`/`insertFixup`. Such trees must preserve the BST
  property (`left.value < parent.value < right.value` with the default
  comparator). Rewriting them to use `insert` is forbidden.
  → [ADR-0008](docs/adr/0008-manual-trees-in-visitor-tests.md)
- **Static-API visitor tests use `mock`** from `bun:test`: call counts
  (`toHaveBeenCalledTimes`), order and argument values
  (`mock.calls.map(c => c[0].value)`), node reference (`toBe`). Array-trace is
  forbidden. The callback must have a typed parameter `RBTreeNode<number>`.
  → [ADR-0009](docs/adr/0009-mock-based-static-api-tests.md)
- **Complexity test** — counting comparator + snapshot; **benchmarks** —
  per-machine baseline. CI runs complexity, not bench.
  → [ADR-0011](docs/adr/0011-benchmarks-and-complexity.md)
- A remark about code is expressed as a test, not as prose.

## Theoretical notes for case-logic tests

If a test verifies a particular rebalancing case (`insertFixup` / `deleteFixup`)
or an invariant, it comes with a note in the **message text** (not in the test
code):

- ASCII "before / after" diagrams using the concrete values from the test;
- a decision tree (or checklist) for recognizing the case;
- every term (`parent`, `uncle`, `grandparent`, "zigzag", "line") is defined
  via concrete references (`node.parent.parent.left`, etc.);
- shows which exact condition of the decision tree fires in the test scenario.

Theoretical comments do not go in the test code; only short step comments are
allowed.

## Do not

- Rewrite existing tests to make them "pass".
- Expand the public API without explicit agreement.
- Change the `print` / `toString` format without updating ADR-0010 and the tests.
- Convert the complexity test into benchmarks or vice versa.
- Change behavior described in `docs/spec.md` without explicit agreement.
- Move `preorder` into the public visitor API (see ADR-0004).
