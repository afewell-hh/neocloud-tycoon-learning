# Shift debrief for Kite’s model service

## Proposed classroom procedure

Start with [the worked VPC example, step 3](vpc.md). Ask why silence might occur even if the policy never saw the request. Then give the operator only the [shift sheet](policy-transfer.md). Have them trace server 04 to its subnet and explain one file to a partner acting as the next shift. Let them decide all three before discussing the outcomes.

| File | Decision | Example shift note |
| --- | --- | --- |
| 1 | Hold · inconclusive | The worker received **Kite ready**. Outside request Q17 timed out, but the denial was for Q16 in the same second. Ask support for the policy event for Kite, guest-2, model, Q17 at 09:12:06 UTC. |
| 2 | Pass | The worker received **Kite ready**. Outside request Q28 timed out and the observer recorded a denial for that client and service at 09:14:03 UTC. These two requests behaved as intended. |
| 3 | Hold · failed | The worker and guest-2 both received **Kite ready**. The policy observer confirmed that the network permitted Q39. Send the two observations to support and ask them to check the effective rule for guest-2 before handover. |

For file 1, a matching denial for Q17 with the other facts intact would support a pass. If the record is unavailable, leave the check open. Do not borrow another tenant’s host or change a rule.

## Change one fact

Give the operator file 2 again with just one replacement below. Start from the original each time. Change the client observations for the last two variations and the policy observations for the rest. Ask which part of the handover note must change and why.

| Field | Replacement | Decision | Reason |
| --- | --- | --- | --- |
| Change tenant | Lark | Hold | The event describes another tenant’s service. |
| Change client | guest-3 | Hold | The denial covers a different source. |
| Change service | metrics | Hold | A denial for metrics says nothing about model access. |
| Change request | Q27 | Hold | The event covers another attempt. |
| Change time | 08:14:03 | Hold | The older event cannot confirm this attempt. |
| Change policy record | missing | Hold | Silence leaves enforcement unknown. |
| Change action | allow | Hold | The effective rule permitted Q28 even though guest-2 timed out. We cannot tell whether the request reached the service. Ask support to check the rule for guest-2. |
| Change outside result | Kite ready | Hold | An outside reply contradicts the denial. Report both observations to support as possible exposure. |
| Change worker reply | timeout | Hold | The worker saw no reply, so the access check failed. Ask support to check the service response for the worker even though the outside denial matches. |

For the first six, ask support for the matching Q28 observation. Finish by restoring the original file and asking whether anything still blocks this particular check.

## Limits

This rehearses reading synthetic evidence for one model endpoint and one pair of clients. The attachment excerpts come from [class A’s provisioning rehearsal](vpc.md). The port, path, reply, client name and correlated events are teaching examples. Real observation tools and their ability to identify a request would need separate verification.

The pass says nothing about other traffic, training speed, customer acceptance or safe lab reuse. This draft changes no published lesson. A discussion after a worked example cannot establish independent performance. A later exercise could change the assignment and endpoint and ask for a handover without hints.
