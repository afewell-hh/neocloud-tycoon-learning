# Northstar’s first operations shift

> This proposal describes future lab work. For the current practice routes and evidence limits see [the author guide](../../README.md).

**Working credential name — Hedgehog AI Factory Operator · Foundation.** Proposed entry route, pending Hedgehog approval. No award is available today. [Studio decision](https://github.com/afewell-hh/neocloud-tycoon-learning/issues/16) · [Platform recognition proposal](https://github.com/afewell-hh/neocloud-tycoon/issues/17#issuecomment-8219263298) · [Assignment specifications](path.json)

A new cloud administrator inherits an installed 32-server, 256-GPU HGX B300 hall. Professional Services designed and installed it. The operator reads the handover, connects Kite’s training hosts, verifies the service, handles an incident and leaves the next shift a usable record. Players can enter through an assigned module with a supplied practice history. The player takes the module inside Tycoon. Earlier qualifying work can count later. The game alone decides when a company has capacity and when the contract earns rent.

The preceding factory orientation covers GPU server anatomy, scale-up, scale-out, frontend, management, power, media and reading diagrams. Keep the existing map exercise there. Ask an operator to interpret a port in a ticket. Reserve designing the fabric, authoring the physical cut sheet, controller installation and advanced tuning for later paths.

## How much work happens on real equipment?

**Proposal for edition 1** · 10 of 12 required operations assignments, 133 of 191 estimated minutes using real tools on the assigned lab. Three read-only investigations, five bounded changes, one endpoint test and one independent practical. The teaching plan counts actual learner work only. Exclude video, animation, explanations, replay, static captures, simulated decisions, time waiting for a lab and post-shift writing from the live numerator. Initial review thresholds are 80% of required modules and 60% of required time for this path. Keep the full operations denominator, report both ratios and the mix of tasks. Do not pad either by splitting trivial reads. Calibrate from observed completion times once approved. All estimates are provisional.

**Today** · Zero verified live assignments. The existing shift, isolation and handback scenes are rehearsals. Use them to explain a decision or revisit a mistake. No button sequence, screen recording, copied answer, self-attestation, client event or limited preview earns live credit. Retain a clearly labeled practice route during outages. Resume at the missing action when service returns.

## From the four existing courses to one operating story

The [original pathway](https://github.com/afewell-hh/hh-learn/blob/142b251be924fa3e621aaf54e61cddbf7b113e12/content/pathways/network-like-hyperscaler.json) has four courses and 16 modules. The [map](path.json) lists every source using the suffix of its [fabric-operations-* directory](https://github.com/afewell-hh/hh-learn/tree/142b251be924fa3e621aaf54e61cddbf7b113e12/content/modules). Preserve outcomes and practices, rewrite around a job in the game. Existing course pages stay intact during development.

| Shift | The operator’s work | What Northstar learns |
|---|---|---|
| 1–3 · Foundations | Read the handover, locate a real port, compare the controller, repo history and telemetry, create and remove a disposable unattached VPC. | An accepted object need not change a switch. The hall is installed and has earning potential. |
| 4–6 · Provisioning | In an assigned slice provision two subnets, attach the correct hosts and test permitted and prohibited service. Capture separate DHCP evidence. | Only the tested service is eligible for handover. Customer acceptance and settlement remain separate. |
| 7–8 · Observability and diagnosis | Investigate a slowdown and a DHCP report with Grafana, Prometheus, Events, current Agent state and logs. Record missing evidence and prepare a support handoff. | A quiet link or missing metric alone proves neither an outage nor the cause. Preserve customer trust through a precise update. |
| 9–10 · Cleanup and recovery | Retire the temporary network in dependency order. Revert a separate GitOps change and verify actual pruning. | Release the practice resources. Never take Kite’s production service down to finish a module. |
| 11–12 · Independent shift and review | Take an unfamiliar assignment without hints. Perform the work, distinguish a routine pass from an unsafe handback, escalate appropriately and write a review. | The next operator knows what changed, what remains uncertain and who owns the follow-up. |

**Scope that must survive adaptation.** Retain the original [interface tour](https://github.com/afewell-hh/hh-learn/blob/142b251be924fa3e621aaf54e61cddbf7b113e12/content/modules/fabric-operations-mastering-interfaces/README.md), controller, server, switch and peer health, interface rates versus counters, logs, available sensor and resource views, Git change inspection, diagnostics and safe support boundaries. A virtual device may supply no physical sensor data. Record that limit. Keep a working control in every decision set so guessing “escalate” cannot pass.

## Author a lab before choosing the media

1. Define the ticket, job authority, outcome, known initial state, approved tool versions, assigned targets, cost of an error and a recovery path. Have the learner predict an observable result. Show a worked example on a different resource, then guide one attempt.
2. Write the **actual operations** the learner will perform, UI filters and returned fields. Supply a fixture with the same input and evidence shape. Label every example synthetic, recorded or live. A narrated animation can explain a packet path. A learner must still operate the tool.
3. Define the independent observation and expiry rule. Check identity, lease, target, object UID/version, before and after state and timestamps. A read requires a fresh query against an assigned resource and an evidence-based decision. A change also needs observed effects and cleanup. Test a valid pass, wrong endpoint, stale or missing evidence, failed read, safe retry and an out-of-scope request. Keep hints and first unaided performance distinct.
4. Have a fresh reviewer use the actual path and direct entry on phone and desktop. Keep simulated QA distinct from live operation. Rehearse a changed host and require a useful support handoff. Review the exact revision after changes.
5. Before enabling live mode, the lab owner and independent operator run every step on the pinned deployment. Compare real names, fields, units, privileges, prompts, dashboards, timings, cleanup and negative controls with fixtures. Test two concurrent learners, dropped sessions and failed reset. Record the comparison and environment revision. A material drift disables that live claim until rechecked.

### Shared environment constraints

Start with read-only views of approved targets. A learner uses a scoped session with real kubectl, the Hedgehog plugin and the dashboard. Keep secrets and private output off Pages. The lab service must bind observations to the learner and assignment. Store redacted evidence references with the course record, never raw logs or a kubeconfig. The 32-server model provides the story. Explicitly map its roles to the smaller deployed slice. Inspecting a virtual fabric cannot qualify another switch platform, physical optics or GPU performance.

For changes reserve distinct test hosts, Connections, networks, address ranges, VLANs and policy scope. Enforce ownership in the lab, including cluster-scoped dependencies. Use a dedicated GitOps application and repository or exclusive writer for rollback. A unique prefix alone is insufficient. Refuse writes if isolation or cleanup cannot be established. Use a scheduled exclusive disposable slice or defer the exercise. Never borrow another learner’s resources.

On exit or lease expiry the service checks ownership and dependencies, removes only owned attachments, verifies convergence on each affected leaf, checks references again, removes the owned VPC and verifies absence by successful API reads. After VPC deletion, wait again until every affected Agent spec omits that VPC and its applied generation equals current. A missing key at generation 42 with only 41 applied is still pending. See the [original cleanup procedure](https://github.com/afewell-hh/hh-learn/blob/142b251be924fa3e621aaf54e61cddbf7b113e12/content/modules/fabric-operations-decommission-cleanup/README.md#L101-L124). Preserve unrelated baselines. Quarantine on conflict or timeout. Never force a finalizer. A new direct-entry session receives equivalent seeded state. No learner must leave resources running to keep progress.

For service verification, use controlled endpoints and an independently witnessed outcome. A successful gateway test cannot prove DHCP, isolation or training performance. A timeout without attributable enforcement evidence stays inconclusive. Keep incidents fictional or safely seeded inside a lease. Do not inject failures into shared networking. Use a safe substitute exercise or defer when the required evidence is unavailable.

## Recognition a learner can explain

- **Module completion badge** · One for every completed module, including conceptual work and standalone electives. Distinguish rehearsal, guided lab and independently assessed evidence on the badge face. Upgrade a badge when stronger evidence arrives. The current browser mark is provisional. Existing practice does not silently become a live pass.
- **Path completion badge** · A visibly distinct award for the versioned collection. A rehearsal collection can show a clearly marked practice distinction. The operations path requires the two briefings and all ten live requirements, including an independent shift. A qualifying early completion satisfies the matching slot once.
- **Hedgehog credential** · Separate issuer decision. Proposed gates include identity, an approved Hedgehog environment and practical rubric, current product-specific evidence, unaided performance, safe cleanup and support escalation. Hold for issuer agreement on assessment, accommodations, evidence retention, renewal, appeals and withdrawal. Generic vendor-neutral equivalents may count in the game. No game score confers certification.
- **Gameplay** · Record duration, attempt count, first unaided result, assistance, observed outcomes, evidence mode, skill family and edition, and proposed effect. The platform calculates learning XP once per skill tier. The [platform proposal](https://github.com/afewell-hh/neocloud-tycoon/issues/17#issuecomment-8219263298) illustrates 10 → 20 → 30 total XP. Replays, cross-listing and a new company never multiply it. The campaign checks its own prerequisites and recognizes genuine work once. Keep real-world receipts separate from all learning awards.

No badges are issued by this specification. Show issuer, outcome, criteria link, edition, evidence class, issue date and validity when implemented. Offer a private record before any optional sharing.

## Next delivery

Start with [the read-only handover rehearsal](handover.md). Then prove isolation and reset for a full create → attach → test → retire cycle before investing in the remaining writable labs. Studio owns the tasks and learning evidence rubric. The lab team owns leases and observations. Tycoon owns progression and game effects. Hedgehog owns credential approval. Recheck the original source map whenever a course or platform edition changes. Run `node --test test/entry-labs.test.mjs` to check the draft inventory, time budget and first rehearsal controls. This check has no lab access.
