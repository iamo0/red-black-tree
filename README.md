# Red-Black Tree (TypeScript, TDD)

Red-black search tree with a custom comparator, an iterator, and a static
visitor API.

## Install and run

```bash
bun install
bun test                 # all tests
bun test --watch         # watch mode
bun run check            # tsc --noEmit && bun test
bun run bench            # benchmarks (comparison against baseline)
bun run bench:save       # overwrite this machine's baseline
