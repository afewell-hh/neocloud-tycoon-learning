# Game boundary and persistent time

## Current preview

The Astro build mounts under /neocloud-tycoon/engineering/ on the existing website. The two activities share navigation and low-stakes local practice marks. The shift uses an isolated single-tab local save and a device clock for one selling month. It is deliberately skippable. A clock change can distort practice. Reloading or restarting the shift does not revoke the practice mark. The campaign ledger is independent.

The filmed dual-plane illustration and introductory terms belong to the learning prototype. The practice rows use [OPG-256](https://github.com/opencomputeproject/OCP-OCDAI-training-fabric/tree/9e39c73ae6d98d5f35e62640ad22240c9c462230/compositions/opg/opg-256) with descriptive aliases. No equivalence to NVIDIA wiring or measured performance is implied. The frontend example is fictional. [CLI reference](https://docs.hedgehog.cloud/latest/reference/cli/) and [port inspection](https://docs.hedgehog.cloud/latest/troubleshooting/physical_links/) guide the shapes. A real deployment needs version-specific validation.

## Future contract for discussion with Tycoon

A module declares its ID and edition, skill and evidence type, difficulty, scenario prerequisites, permitted actions, completion test, support path, placement, suggested grant and badge key. Keep the narrative asset and customer references stable. The game supplies a scenario and available evidence. A result carries attempt ID, edition, scenario revision, decision, artifact references, assistance used and evidence time. The platform checks eligibility, records qualifying credit once and chooses effects. Practice cannot manufacture a contract, repair, grant or certification. Prior learning can satisfy requirements without fabricating service events.

Keep simulated, captured and live evidence distinct. A capture needs sanitized output, version, time, context, owner and expiration rule. A live provider needs separate approval, freshness and failure handling. Never silently substitute a simulation for a live pass. Never place lab secrets in static assets. Keep writes isolated. These are future options pending explicit direction.

## Account design proposal

Use an on-demand backend with one authoritative timestamp per calculation. Persist an account revision, through-time, asset and contract state, dated changes, exact accumulated amounts and posting IDs. Treat through-time as the first unprocessed instant. Compute intervals [through, now) split at acceptance, service changes, credits, scheduled costs, repricing, settlements and expiry. Never depend on a logout event. Signed rates and realized losses survive curriculum edits.

The browser displays a running estimate from the last server snapshot and elapsed monotonic time until the next known boundary. Refresh on resume, command or boundary. A server command reloads and advances to its own time before checking the action. Save the next state and postings atomically under the expected revision and an idempotency key. Retry a conflict from fresh state. Do not round every tick. Post cash at settlement only. An unpaid invoice stays unpaid. Scheduled obligations and operating costs can produce losses. Cap service by contractual availability. Bound idle incident exposure. Never synthesize a pile of missed maintenance tasks.

For rankings, project opted-in companies at one common cutoff and rule edition. Use a scheduled batch when justified, publish a dated snapshot, reuse unchanged projections and skip inactive seasons. No per-second updates or user-level timers. Exclude practice, show an alias and separate comparable capital and season classes. Schedule actual externally due actions individually. Reconsider frequency after measuring staleness, audience and cost.

### Acceptance examples

- Before signature, $0 rent. One modeled month is 730 hours at 256 × 85% × $8.50 = $1,350,208 gross. A proposed one-host credit for exactly 15 minutes reduces this to $1,350,193.55. A port alert alone has zero price.
- Identical state for one long absence and many short visits. Test a duplicate command, two tabs, stale version, clock rollback, month 36 expiry, a service change at settlement, late payment and a repricing boundary. Never award twice.

## Staging

From a clean tested studio commit run node scripts/stage.mjs PATH with a clean detached copy of the current Tycoon origin/gh-pages branch. Inspect the diff, including obsolete files. Test the root, founder, engineering and return flow. A release owner pushes only a reviewed fast-forward after explicit approval. Check the live version file, pages, media and controls. Preserve the engineering link when regenerating the main opening. Roll back the single deployment commit with a reviewed revert. At stable release, move experimental publication behind a separate release decision.
