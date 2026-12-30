# Can Kite use the frontend, and can the next shift safely reuse the lab?

**Beginner · worked rehearsal across assignments 3–6** · Synthetic evidence throughout. No live commands, progress or awards. Start from the [handover](handover.md). The training team has already installed the network. Kite needs a worker to reach a model service. A different tenant must stay outside.

## Choose your workspace

Use approved **shared read-only** views to find the intended port and inspect switch health. Pause before creating anything. A future always-on lab could run the Hedgehog virtual lab (VLAB) and HOSS on separate VMs. HOSS is the appliance for operating a production fabric. Access to its dashboards grants no change authority.

Proceed with changes only in an **isolated lease**, a temporary workspace whose service reserves hosts, Connections, addresses, VLANs and policy scope exclusively and can verify cleanup. Safe concurrent writes remain unproven. A unique name alone cannot protect your classmate. Without that proof, use this rehearsal or a separately assigned disposable environment. For deeper exercises needing control of the entire lab, Labapp packages VLAB and HOSS together in a **dedicated vAIDC image**. Requalify that image against the updated HOSS release before using it for the new path.

## 1 · Reserve the network

A virtual private cloud (VPC) groups the tenant’s subnets. In the rehearsal launcher, choose **Create Kite practice VPC** from the approved allocation for class A. Compare the returned object with the allocation. The service host gets a static address on VLAN 1010. Workers request addresses automatically on VLAN 1020.

Read back with `kubectl get vpc kite-practice -o yaml` in the assigned context. All YAML below shows selected output fields with shortened synthetic object IDs. Never apply these excerpts.

```yaml
apiVersion: vpc.githedgehog.com/v1beta1
kind: VPC
metadata: {name: kite-practice, uid: vpc-71}
spec:
  subnets:
    service:
      subnet: 10.10.10.0/24
      gateway: 10.10.10.1
      vlan: 1010
    workers:
      subnet: 10.10.20.0/24
      gateway: 10.10.20.1
      vlan: 1020
      dhcp:
        enable: true
        range: {start: 10.10.20.10, end: 10.10.20.250}
```

Record `vpc-71`. A recreated object could have the same name and a different ID. **Why might the switch configuration be unchanged?** So far no host uses either subnet. In assignment 3 the exercise ends here with an unattached VPC. Confirm no dependencies, request its retirement and check a successful list for absence. For the longer provisioning exercise, start with a fresh equivalent allocation and continue.

## 2 · Give each host the right network

Read `kubectl get connections`. Both assigned hosts have one link each. Select the service subnet for server 03 and workers for server 04, then choose **Attach**. Each VPCAttachment links a physical Connection to a subnet. Follow the same server number through each line of the shortened `kubectl get vpcattachments -o yaml` readback.

```yaml
kind: VPCAttachment
metadata: {name: service-03, uid: link-31}
spec:
  connection: server-03--unbundled--leaf-01
  subnet: kite-practice/service
```

```yaml
kind: VPCAttachment
metadata: {name: worker-04, uid: link-42}
spec:
  connection: server-04--unbundled--leaf-02
  subnet: kite-practice/workers
```

Check each leaf’s Agent for the intended attachment and a recent heartbeat. Leaf 01 reports generation 42 applied out of 42 requested. Leaf 02 reports 54 of 55. **Can we test yet?** Wait for leaf 02. When its next fresh report shows 55 of 55 and the correct entry, both switches report applying the requested state.

## 3 · Check Kite’s service and the boundary

Use the assigned test clients and compare three results for this lease. The service endpoint is server 03 at 10.10.10.20.

| Observation | What it supports |
| --- | --- |
| DHCP records a lease of 10.10.20.11 for the worker interface. The host reports that address. | Server 04 obtained its address through DHCP. |
| The worker receives the expected model-service response from server 03. | This permitted request worked. |
| An assigned outside-tenant test client gets no response from the same service. An independent policy report records a denial for that exact request and time. | The prohibited request was blocked as intended. |

**Change one fact.** Remove the policy report. A timeout alone could mean the client never sent the request. Hold handover and ask for evidence. Never use a classmate’s host as a test client. These tests say nothing about training speed or other traffic.

## 4 · Return the slice

Choose **End practice** once. The service must also handle lease expiry. The operator reads the [simulated reset receipt](vpc-reset.json).

1. Before any removal, verify owner, object IDs and references. Start with the last confirmed generations for the assigned Agents, 42 on leaf 01 and 55 on leaf 02. Compare a fresh pre-removal reading to those baselines, then check each later report against the preceding reading. Stop if a baseline is missing or invalid. The service may remove only class A’s two attachments. A replacement ID or unexpected dependency stops cleanup.
2. After detach, check each leaf against its own fresh pre-removal reading. Its Agent must have dropped the attachment entry and applied a newer generation. Recheck VPC ownership and zero remaining references before retiring the VPC.
3. After removal, confirm absence by a successful list and fresh Agent reports from both leaves with the VPC absent and current generations applied. The class B baseline must remain unchanged. Compare each Agent’s object ID (`metadata.uid`) with the original assignment at every check. For the same Agent the generation can advance or stay the same if the last detach already removed the switch entries.

**Did the attachment actually disappear?** Leaf 02 showed 55 of 55 with the attachment. The same Agent now shows 55 of 55 without it. **Hold.** The [attachment is part of the Agent spec](https://github.com/githedgehog/fabric/blob/d5dfb24ca464a6627ce0b7ed21b72df0a218d0ab/api/agent/v1beta1/agent_types.go#L38-L52). Changing that spec [advances its generation](https://kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definitions/#status-subresource). Ask support to reconcile the contradictory readings. If the entry disappears at 56 of 56, a later 56 of 56 can still pass when the switch entries are already gone.

**Watch for a misleading match.** Leaf 02 reported 56 of 56 after detach. Now a fresh report shows 1 of 1. Hold the slice even though the numbers match. A generation went backwards or the Agent may have been replaced. If its ID changed, is missing or the generation regressed, send support the leaf name, expected and observed IDs and both readings. Wait for a verified baseline before reuse.

**Try the shift handoff.** Leaf 02 omits the VPC, but shows 55 applied of 56 requested. Release the slice? **Hold.** Report the lease, step, expected ID and observed generations to support. On conflict, timeout or incomplete convergence the service quarantines the slice. Never retry deletes by hand. With 56 applied of 56, fresh evidence and all other checks intact, the worked example passes.

The [offline answer key](vpc-reset.mjs) reads fictional checkpoints only. Before enabling writes, verify reset, expiry and concurrent isolation on the actual lab as specified in the [entry plan](README.md).

Based on Learn’s [VPC](https://github.com/afewell-hh/hh-learn/blob/142b251be924fa3e621aaf54e61cddbf7b113e12/content/modules/fabric-operations-vpc-provisioning/README.md#L63-L84) and [attachment](https://github.com/afewell-hh/hh-learn/blob/142b251be924fa3e621aaf54e61cddbf7b113e12/content/modules/fabric-operations-vpc-attachments/README.md#L168-L189) examples. The buttons describe a proposed launcher.
