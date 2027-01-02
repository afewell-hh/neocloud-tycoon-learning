# NeoCloud Tycoon Learning

[Play the engineering path](https://afewell-hh.github.io/neocloud-tycoon/engineering/) · [Lead handoff](docs/lead.md) · [Work queue](https://github.com/afewell-hh/neocloud-tycoon-learning/issues) · [Content director guide](docs/director.md) · [Review process](docs/review.md)

Help an experienced cloud operator make a useful decision on their first shift in an AI factory. A director supplies a real teaching need. The team creates a fictional, inspectable example with one useful artifact and a way to test what carried over.

## Follow the current path

The [ordered path](src/path.mjs) begins with Kite. Professional Services installs the hall. The engineer traces a connection, reviews the handover, brings the customer online and responds to a server move. The two ordered practice entries are `connection` and `shift`. The player still makes the handover decisions. The [study catalog](https://afewell-hh.github.io/neocloud-tycoon/engineering/study/) provides individual practice within the same Tycoon site. A topic link into the ordered path still observes its prerequisites.

Use one tab for a shift so two sessions cannot overwrite the same local save. A practice mark belongs to a module and its edition on this browser. It does not certify a skill. The operations assignments in [the curriculum proposal](docs/entry/README.md) include plans for real labs. The public exercises remain simulations and illustrations. Record the objective, edition and evidence mode when comparing a proposed assignment with existing practice. A shared name such as `prove-service` or `retire` cannot establish equivalent work.

## Start a module

Read [AGENTS.md](AGENTS.md), open the module issue template and agree on one job. For the ordered route check [the two current entries](src/catalog.json), [path decisions](src/path.mjs) and [path tests](test/path.test.mjs) together before changing progression. Keep the proposed assignments separate until their outcomes, prerequisites and recognition have been reviewed.

Use Node 24. Run `npm ci`, then `npm run dev` and open `/neocloud-tycoon/engineering/`. For production checks run `npm run check`. Serve the production build at that path and use `npm run browser -- http://127.0.0.1:4321/neocloud-tycoon/engineering/`. Set `CHROME_PATH` to Chrome or Chromium if it is outside the usual location. CI runs these checks at pull request, main push, daily and manual dispatch.

## Check both source histories

The companion files for Tycoon's worker move and cleanup exercises live under [docs/entry](docs/entry/). The Astro site alone does not exercise these files. The optional browsers below cover the worker move and tenant transfer. Verify embedded cleanup in Tycoon’s assembled pool test. After installing dependencies, run both optional suites with the following command.

```sh
MOVE_BROWSER=1 TRANSFER_BROWSER=1 npm run check
```

The [game build record](https://github.com/afewell-hh/neocloud-tycoon/blob/da148f826f0dc57a26200a21ea37b083a0e4234f/app/release.json) pins Astro and the companion separately. Reproduce those exact revisions with the [Tycoon build guide](https://github.com/afewell-hh/neocloud-tycoon/blob/da148f826f0dc57a26200a21ea37b083a0e4234f/app/README.md). Test a combined checkout against that release separately. Preserve both pins until a reviewed release changes them. The [earlier assembly](docs/entry/assembly.md) and [source inventory](docs/source-v1.md) document older releases.

## Responsibilities

- This repository owns instruction, module assets, practice fixtures, source boundaries, Astro authoring components, test cases and review records.
- [Tycoon](https://github.com/afewell-hh/neocloud-tycoon/issues/9) owns the site, game state, clock, UX contract, story, reward decisions and release. Engineering appears inside the game. The static build is consumed on its Pages branch. There is no separate course player.
- [Hedgehog Learn](https://github.com/afewell-hh/hh-learn/issues/561) maps existing curriculum, discovery and future lab evidence. The existing course remains available.
- [Genaissance](https://github.com/afewell-hh/genaissance/issues/45) maintains the study, challenges the methods and compares outcomes. HNP already has the reference architecture assignment. Never assume the practice map matches a future installation.

Hedgehog supports this educational work. No live lab or accounts are required for these previews. No license has been selected. Check rights before reusing assets.
