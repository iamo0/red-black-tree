# ADR-0006: `null` is black

- Status: Accepted

## Context
Black height is defined as the number of black nodes on a path from a node to
a leaf. Null references are also leaves; without an agreement about their color
the counting becomes awkward (branching).

## Decision
`null` counts as black. `RBTreeNode.isNodeBlack(null) === true`. When counting
black height, `null` contributes +1.

## Consequences
- `isNodeBlack` is the single source of truth for "is this child black?".
- The black height of a leaf (`null`) = 1.
- The black height of an empty tree = 1.
- The black height of a single black root = 2.
