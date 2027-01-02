# Reproduce the Studio source for Pages 5dc4aa4

> Historical reproduction only. For current source and test instructions see [the author guide](../README.md).

[Studio #54](https://github.com/afewell-hh/neocloud-tycoon-learning/issues/54) · [Rolling plan #13](https://github.com/afewell-hh/neocloud-tycoon-learning/issues/13)

The engineering path and six companion assets used by Tycoon come from separate branches. The director packet in #7 can slip into a source handoff without changing any published page. Verify the source before installing dependencies.

Run in a full Learning clone with Node 24 and all three commits below. Set `game` to a Tycoon checkout at b0e1b0045a80e8ec4796bfc2877153e4d216bcc4.

```bash
set -eu
game=../neocloud-tycoon
astro=df6fe54c95f04c6eff5c161abc33bb5c00ed7215
companion=64f848e51140a91d66ffa1756219e666611a20cd
src=$(node scripts/source-v1.mjs "$astro" "$companion")
node scripts/source-v1.mjs --check "$src"
(cd "$src" && npm ci && npm run check)
node "$game/scripts/check-source-build.cjs" "$src/dist" "$src"
node "$game/scripts/build-site.cjs" "$src/dist" "$src"
```

The helper reads Git objects and prints a new temporary directory. The last command prints the separate staged site directory. Neither changes branches or publishes. With a warm cache use `npm ci --offline`. Expect 90 tests in the historical source, 108 release files and 84 isolated source changes. The game still stamps the original Astro revision.

The [inventory](../scripts/source-v1.sha256) comes from separate Git archives of base 5858c210ac4a418eda4b3f76b4a3fc1c6ea450af and both pins. Each line gives SHA-256 of raw bytes, origin and path. The base supplies unchanged files. Astro changes 46 paths and the companion changes 35, with no overlap or deletions. An independent aggregate covers the 107 sorted paths, each followed by NUL, decimal byte count, NUL and raw content.

For an unpacked handoff, run only the `--check` command against its clean root. It needs no Git history. Build products count as extras. As controls, add an untracked editorial file or omit docs/entry/move/index.html in a disposable copy. Require the offending name in each error. Keep #7 separate, leave the older #19/#27 rehearsal intact and review new editions independently.
