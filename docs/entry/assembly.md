# Check the Studio source before adding a lesson

> Historical reproduction only. For current source and test instructions see [the author guide](../../README.md).

Engineering practice currently ships from [#19](https://github.com/afewell-hh/neocloud-tycoon-learning/pull/19). The entry lab guides, fixtures and checks live on [#27](https://github.com/afewell-hh/neocloud-tycoon-learning/pull/27). Starting the next exercise from either branch alone loses work.

From a full clone with both remote branches fetched, run the following in Bash with Node 24. No branch switch or merge is required.

```bash
set -eu
src=$(node scripts/assemble-studio.mjs origin/studio/18-yaml origin/studio/26-policy)
cd "$src"
npm ci
npm run check
```

The tool reads Git objects for exactly these editions. It requires ordinary files, disjoint edits and no deletions. Local work and untracked files stay outside the new temporary directory. An unexpected ref, missing history or changed set of files stops the check. Review new editions explicitly before updating the pins.

| Input | Revision | Changes from fork |
| --- | --- | --- |
| Fork | 5858c210ac4a418eda4b3f76b4a3fc1c6ea450af | 38 files |
| Delivered lessons | 41c9ac8a3321630615e43037ac3dcb5fdebdf596 | 15 files |
| Entry curriculum | 0a72a68f44719c1f9cc938e585f10875ab80d893 | 17 files |

Expect 59 source files, SHA-256 `513bac6fbf6efdf05dc469ebefd78c88a53442ed65f525aa0b5b7f87c3673d54` over ordered names, byte counts and contents. The assembly excludes this guide and the assembly tool. Swap the two refs to check refusal. Deleting the temporary output after review leaves the original branches unchanged.

## Verify the player experience

Serve the generated dist directory locally under `/neocloud-tycoon/engineering/` as described in the README. Run the browser suite against that address. Compare dist byte for byte with the matching deployed engineering directory, excluding only studio-version.txt. Stop if the published edition or any page differs. Expect the home, connection, shift, inspect, isolation and handback routes.

This is a source rehearsal for [#28](https://github.com/afewell-hh/neocloud-tycoon-learning/issues/28). The generated directory has no Git metadata. Keep staging and publication separate. The operator guide and test cases are still internal to course preparation. A passing build gives no evidence about comprehension or actual service isolation.
