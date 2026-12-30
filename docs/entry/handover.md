# Handover rehearsal · Find the port the crew handed over

**Author example for assignment 2** · Beginner · 15 minutes, 11 planned in the live lab. All sample values are synthetic. The commands below describe the proposed real tool interactions. They have not run on the future shared lab. Do not execute against a personal default context.

> The installation team has returned server 03. Before connecting Kite’s training hosts, identify the intended frontend switch port and tell the next operator what you can verify. Leave configuration unchanged.

**First orient the learner.** On the factory map, spotlight the frontend. A Connection records the intended wiring. The switch Agent reports what configuration it applied and when it last checked in. A link can be up while a tenant is still disconnected. Predict what each view can tell you before opening it.

**Assigned slice.** One unbundled example in an approved read-only context. A lab launcher verifies the context and returns the assigned server name, scope and time. Never assume this example’s names, port or shape on another deployment. A bundled Connection needs all members and a different query. Stop on an unexpected shape or denied access.

| Learner action | Illustrative result and next check |
|---|---|
| Run `kubectl get switches`, `kubectl get connections` and `kubectl get agents`. | Locate the assigned server’s Connection and the corresponding switch Agent. Check the version against the lab manifest. |
| Run `kubectl get connection server-03--unbundled--leaf-01 -o jsonpath='{.spec.unbundled.link.switch.port}'`. | The plan says `leaf-01/E1/7`. Confirm the same endpoint in the assigned Gitea wiring revision. This is intent. |
| Run `kubectl get agent leaf-01 -o json`. Read `status.version`, `status.lastHeartbeat`, `metadata.generation` and `status.lastAppliedGen`. | At 10:09:00 UTC the heartbeat is 10:08:25, age 35 seconds. Generation 41 matches applied 41. A matching generation cannot prove service. |
| Run `kubectl fabric inspect switch --name leaf-01 --ports`. | Find the fabric port name E1/7 and read operational state. The sample shows up. The platform-specific interface alias may differ. |
| In Grafana, open Hedgehog Switch Interface Counters, select leaf-01 and E1/7, and inspect the same time window. | Record the labels, sample time and values actually shown. A quiet counter may be normal. Record absent series as missing. Never manufacture a reading. |

**Worked reply** · “The plan puts server 03 on leaf-01/E1/7. At 10:09 UTC the Agent checked in 35 seconds ago, had applied generation 41 and reported the port up. I can continue the inspection. I still need attachment and service tests before handing the host to Kite.”

**Guided retry** · Keep the plan and link unchanged. Set the heartbeat to 10:05:59. Our fictional rule accepts ages from zero through 180 seconds inclusive. At 181 seconds refresh that Agent’s observations before using any of its port readings. Real deployment limits require the lab owner’s versioned rule. Never declare cable failure from stale state.

**Independent attempt** · Assign another host and hide the worked answer. Require the learner to collect its endpoint, observed state and timestamps, explain any discrepancy and name the next missing test. Vary a valid record, the selected port, freshness and convergence separately. Missing data earns a request for better evidence. Verify all tool observations independently, including the history and dashboard checks. End the read-only session. No state change, service activation or claim of physical wiring proof.

**Author checks** · [Fixture](handover.json) and [offline tests](../../test/entry-labs.test.mjs) check only the projected endpoint, heartbeat, generations, port and evidence limits. They do not exercise the CLI, Gitea, Grafana or lab. Compare [the original course activity](https://github.com/afewell-hh/hh-learn/blob/142b251be924fa3e621aaf54e61cddbf7b113e12/content/modules/fabric-operations-events-status/README.md#L116-L161), [Agent fields](https://github.com/afewell-hh/hh-learn/blob/142b251be924fa3e621aaf54e61cddbf7b113e12/content/modules/fabric-operations-events-status/README.md#L288-L316) and the [Hedgehog plugin example](https://docs.hedgehog.cloud/latest/troubleshooting/physical_links/). Pin the actual product and plugin versions before converting this design into a live exercise.
