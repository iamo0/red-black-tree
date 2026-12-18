# ADR-0003: Visitor callback contract

- Status: Accepted

## Context
A traversal should be able to stop early (e.g. "find the first matching node").
A `void` callback gives the caller no control; exceptions are a heavy mechanism
for a routine "stop".

## Decision
Callback: `(node: RBTreeNode<T>) => boolean`.
- `false` — stop the traversal, the method returns `false`.
- `true` — continue, the method returns `true` on completion.
- The callback must return `boolean` on all paths.
- On an empty tree the callback is not invoked; the method returns `true`.

## Consequences
- Every callback in tests has an explicit `return`.
- `inOrder`/`bfs` return `boolean` — aggregate "did we reach the end".
- Static versions use the same contract.
