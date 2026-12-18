# ADR-0004: Public visitor surface is `inOrder` + `bfs` only

- Status: Accepted

## Context
`preorder` is needed by `print` and `isValidRedBlackTree`, but is not needed by
end users. Exposing it publicly would expand the contract without a request.

## Decision
The public visitor API is `inOrder` and `bfs` (instance methods).
`preorder` is an internal `static` helper. `postOrder` does not exist.
Tests on `RBTree.preorder` are a regression guard, not part of the public
contract.

## Consequences
- An instance method `preorder` is not added.
- `RBTree.preorder` (static) may change with its internal consumers
  (`isValidRedBlackTree`, `print`) without consideration for external users.
  