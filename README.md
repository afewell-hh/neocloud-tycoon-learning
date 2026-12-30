# NeoCloud Tycoon Learning

[Play the engineering path](https://afewell-hh.github.io/neocloud-tycoon/engineering/) · [Lead handoff](docs/lead.md) · [Work queue](https://github.com/afewell-hh/neocloud-tycoon-learning/issues) · [Content director guide](docs/director.md) · [Review process](docs/review.md)

Help an experienced cloud operator make a useful decision on their first shift in an AI factory. A director supplies a real teaching need. The team creates a fictional, inspectable example with one useful artifact and a way to test what carried over.

## Start a module

Read AGENTS.md, open the module issue template and agree on one job. Use Node 24, npm ci, npm run dev and open /neocloud-tycoon/engineering/. Run npm run check. For browser tests serve the production build at that path and run npm run browser -- http://127.0.0.1:4321/neocloud-tycoon/engineering/ with Chrome installed. CI runs the same checks at pull request, main push, daily and manual dispatch.

The two studies are prototypes. The first checks a map lookup. The second rehearses a single month from handover to settlement. Guest marks indicate which practice tasks were completed on this browser. They do not certify skills. Use one tab. The [platform agreement](docs/platform.md) distinguishes today's practice from proposed shared accounts.

## Responsibilities

- This repository owns instruction, module assets, practice fixtures, source boundaries, Astro authoring components, test cases and review records.
- [Tycoon](https://github.com/afewell-hh/neocloud-tycoon/issues/9) owns the site, game state, clock, UX contract, story, reward decisions and release. Engineering appears inside the game. The static build is consumed on its Pages branch. There is no separate course player.
- [Hedgehog Learn](https://github.com/afewell-hh/hh-learn/issues/561) maps existing curriculum, discovery and future lab evidence. The existing course remains available.
- [Genaissance](https://github.com/afewell-hh/genaissance/issues/45) maintains the study, challenges the methods and compares outcomes. HNP already has the reference architecture assignment. Never assume the practice map matches a future installation.

Hedgehog supports this educational work. No live lab or accounts are required for these previews. No license has been selected. Check rights before reusing assets.
