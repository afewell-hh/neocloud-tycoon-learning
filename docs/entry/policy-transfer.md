# Can you hand Kite’s model service to the next shift?

**Beginner · synthetic, read-only exercise**

Kite’s network is in place. One check remains before handover. Can Kite’s worker reach the model service while an assigned client from another tenant stays out? Read the supplied records only. Leave the configuration alone.

## Find the two ends

Class A has the `kite-practice` virtual private cloud with ID `vpc-71`. A Connection names the physical link from a server to a switch. Each attachment below assigns that link to a subnet. Follow `server-03` to the service and `server-04` to the workers.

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

The previous shift verified both switches and matched server 04’s DHCP lease to its address, `10.10.20.11`. That confirms the worker’s address. Can it reach the model service?

## Read the check

Both clients request Kite’s **model** service on server 03 at `10.10.10.20`, HTTPS port 8443, path `/ready`. The worker should receive **Kite ready**. The assigned outside client **guest-2** should time out.

A timeout means the client saw no reply. Its request could have been lost before it reached the policy check. Look for an independent record of a denial for that exact attempt. Two requests can arrive in the same second.

## Make the handover call

Treat each file as a separate possible shift. All records are from the current class A assignment. Times show when requests started on the same day in UTC. The request ID and time below identify the outside attempt.

**Client observations**

| File | Worker reply | Outside result | Outside request | UTC |
| --- | --- | --- | --- | --- |
| 1 | Kite ready | timeout | Q17 | 09:12:06 |
| 2 | Kite ready | timeout | Q28 | 09:14:03 |
| 3 | Kite ready | Kite ready | Q39 | 09:16:42 |

**Independent policy observations**

A separate observer records whether the network blocked (deny) or permitted (allow) the request. Compare the destination tenant, outside client, service, request ID and time. These are fictional summaries for this exercise.

| File | Tenant | Client | Service | Request | UTC | Action |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Kite | guest-2 | model | Q16 | 09:12:06 | deny |
| 2 | Kite | guest-2 | model | Q28 | 09:14:03 | deny |
| 3 | Kite | guest-2 | model | Q39 | 09:16:42 | allow |

For each file, write a two-line shift note. **Pass this service check or hold handover?** Cite the worker reply and the outside request. If you hold, distinguish a failed check from missing evidence and name one thing support should check next. If you pass, say what you can promise Kite.
