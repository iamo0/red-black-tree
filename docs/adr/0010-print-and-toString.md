# ADR-0010: `toString` and `print` format

- Status: Accepted

## Context
We need human-readable output for debugging and for logs/snapshots.

## Decision
`toString()` — `[...this].toString()` (comma-separated values in `inOrder`).

`print()` — preorder, format:
- node line: `'<indent><L:|R: >?<value>(<B|R>)'`;
- indent: 2 spaces per depth;
- root has no prefix and no indent;
- every non-root node gets an `L: ` or `R: ` prefix;
- no trailing `\n`.

## Consequences
- `print` uses `preorder` (static helper).
- `print` does not mutate the tree.
- The format is stable and covered by tests (including
  `endsWith('\n') === false`).
