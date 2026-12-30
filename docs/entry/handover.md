# Handover rehearsal · Find the port the crew handed over

**Author example for assignment 2** · Beginner · 15 minutes, 11 planned in the live lab. All sample values are synthetic. The commands below describe the proposed real tool interactions. They have not run on the future shared lab. Do not execute against a personal default context.

> The installation team has returned server 03. Before connecting Kite’s training hosts, identify the intended frontend switch port and tell the next operator what you can verify. Leave configuration unchanged.

**First orient the learner.** On the factory map, spotlight the frontend. A Connection records the intended wiring. The switch Agent reports what configuration it applied and when it last checked in. A link can be up while a tenant is still disconnected. Predict what each view can tell you before opening it.

**Assigned slice.** One unbundled example in an approved read-only context. A lab launcher verifies the context and returns the assigned server name, scope and time. Never assume this example’s names, port or shape on another deployment. A bundled Connection needs all members and a different query. Stop on an unexpected shape or denied access.

## Read the same objects two ways

The port shows **up**. Did the switch apply the latest change? First find the intended port, then check what the switch reported. These shortened, synthetic outputs omit unrelated fields. Read them as inspection results. Never apply these excerpts as configuration.

### 1 · Follow the cable in the Connection

Run `kubectl get switches`, `kubectl get connections` and `kubectl get agents`. Use the name you found for server 03. Before looking at the shortcut, point to the **switch** end of the link.

```sh
kubectl get connection server-03--unbundled--leaf-01 -o yaml
```

```yaml
apiVersion: wiring.githedgehog.com/v1beta1
kind: Connection
metadata:
  name: server-03--unbundled--leaf-01
  namespace: default
spec:
  unbundled:
    link:
      server:
        port: server-03/enp2s1
      switch:
        port: leaf-01/E1/7
```

There are two fields named `port`. Indentation tells you which device owns each one. The server uses `enp2s1`. Follow `spec → unbundled → link → switch → port` to find interface `E1/7` on `leaf-01`. Compare this intended endpoint with the assigned Gitea wiring revision.

**Now shorten the lookup.** The dots in JSONPath follow those same steps down the YAML tree. Predict the result before running the command.

```sh
kubectl get connection server-03--unbundled--leaf-01 -o jsonpath='{.spec.unbundled.link.switch.port}'
```

```text
leaf-01/E1/7
```

### 2 · Read the switch Agent

Use the switch name from the previous result. Which generation is requested? Which did the Agent last report applying?

```sh
kubectl get agent leaf-01 -o yaml
```

```yaml
apiVersion: agent.githedgehog.com/v1beta1
kind: Agent
metadata:
  generation: 41
  name: leaf-01
  namespace: default
status:
  lastAppliedGen: 41
  lastHeartbeat: "2026-12-30T10:08:25Z"
  state:
    interfaces:
      E1/7:
        admin: up
        oper: up
  version: v0.87.4
```

At 10:09:00 UTC the heartbeat is 35 seconds old. The desired generation in `metadata.generation` and the applied generation in `status.lastAppliedGen` both read 41. Under `status.state.interfaces`, find the **same** E1/7. Its administrative setting is enabled and its operational state is up. Check the version against the lab manifest. The version shown comes from the earlier course.

Try `kubectl get agent leaf-01 -o json` for the same fields in JSON. On a repeat check, use `kubectl get agent leaf-01 -o jsonpath='{.metadata.generation}{" / "}{.status.lastAppliedGen}'` to see just the pair, here `41 / 41`. A later read can change. Compare timestamps before combining observations.

**Change one number in the rehearsal.** Suppose the response shows generation 42 and applied generation 41. Even with E1/7 up, the latest change is unconfirmed. Hold the handover and recheck convergence within the runbook window. Escalate if it expires. Do not edit the Agent.

### 3 · Correlate the port with the dashboard

Run `kubectl fabric inspect switch --name leaf-01 --ports`. Find E1/7 in the fabric port column. The sample shows `up/up` for administrative and operational state. The [plugin reads the Agent](https://github.com/githedgehog/fabric/blob/5bc2167c179b731cde6303a2d61a5b79d32a0ca8/pkg/hhfctl/inspect/switch.go#L315-L389), so agreement here is another view of the same report.

In Grafana open **Hedgehog Switch Interface Counters**, select leaf-01 and E1/7, and inspect the same time window. Record the labels, sample time and values actually shown. A quiet counter may be normal. Record absent series as missing.

**Worked reply** · “The plan puts server 03 on leaf-01/E1/7. At 10:09 UTC the Agent checked in 35 seconds ago, had applied generation 41 and reported the port up. I can continue the inspection. I still need attachment and service tests before handing the host to Kite.”

**Guided retry** · Keep the plan and link unchanged. Read a second simulated response with a heartbeat of 10:05:59 UTC. Our fictional rule accepts ages from zero through 180 seconds inclusive. At 181 seconds refresh that Agent’s observations before using any of its port readings. Real deployment limits require the lab owner’s versioned rule. Never declare cable failure from stale state.

**Independent attempt** · Assign another host and hide the worked answer. Require the learner to collect its endpoint, observed state and timestamps, explain any discrepancy and name the next missing test. Vary a valid record, the selected port, freshness and convergence separately. Missing data earns a request for better evidence. Verify all tool observations independently, including the history and dashboard checks. End the read-only session. No state change, service activation or claim of physical wiring proof.

**Author checks** · The [YAML check](../../test/handover-yaml.test.mjs) compares the excerpts and JSONPath with the [ticket fixture](handover.json). The [decision tests](../../test/entry-labs.test.mjs) cover the endpoint, heartbeat, generations, port and evidence limits. They do not exercise the CLI, Gitea, Grafana or lab. Compare [the original course activity](https://github.com/afewell-hh/hh-learn/blob/142b251be924fa3e621aaf54e61cddbf7b113e12/content/modules/fabric-operations-events-status/README.md#L116-L161), [Agent fields](https://github.com/afewell-hh/hh-learn/blob/142b251be924fa3e621aaf54e61cddbf7b113e12/content/modules/fabric-operations-events-status/README.md#L288-L316) and the [Hedgehog plugin example](https://docs.hedgehog.cloud/latest/troubleshooting/physical_links/). Pin the actual product and plugin versions before converting this design into a live exercise.
