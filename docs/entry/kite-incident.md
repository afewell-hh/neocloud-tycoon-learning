# Did Kite lose access when server 17 moved?

**Beginner · simulated shift · director example**
Kite already accepted Northstar’s 32 servers in Hall 01. A port alarm arrives during an approved frontend move. Your job is to decide what to change and what you can tell Kite. The earlier isolation exercise asked whether service could *start*. Now you need evidence about a customer already using it.

## Work one ticket

Ticket 17 authorizes moving one network attachment. The Connection names a physical path. The VPC attachment tells the fabric which path should carry Kite’s training subnet. Moving a cable can leave that second instruction behind.

| Read the ticket in order | What you learn |
| --- | --- |
| Approved move from `host-17-front` to `host-17-spare`. The old port alarms. | The retired path should be isolated. That alarm alone says nothing about lost service. |
| Fresh switch readback shows the spare up. The attachment for `kite/training` still selects `host-17-front`. | The new link is up but the tenant configuration still points to the old path. |
| At minute 0 the service check confirms that Kite reaches 31 of 32 servers. Only server 17 is unavailable. | Now there is evidence of customer impact. |

**What can you fix?** Confirm the new endpoint matches the ticket, then move only the approved attachment to `host-17-spare`. Stop and call support if identities conflict. Check fresh Agent reports for the new target and matching desired and applied generations. That establishes switch configuration. Kite still needs a service test.

At minute 15 the independent retest reaches all 32 from Kite, including server 17 through the spare. The retired path and the other tenant remain blocked, with matching denial records for the test requests.

**Send Kite a short update.** “We corrected server 17’s frontend attachment. At minute 15 all 32 servers responded and the isolation checks passed. Please confirm your training job has resumed.” Only Kite can confirm the job’s status from the evidence available here.

## Try the handoff without hints

Replay the same move with one changed result. The console says “32 reached,” but the successful probe for server 17 came from the management network. Both denial records are current. Write two lines for the next operator. What is established, what is still open and who should do what next?

<details>
<summary>Check your handoff after writing it</summary>

The attachment and tested denials are confirmed. Kite’s current access to server 17 remains unknown. Keep the incident open and ask the service team for a fresh Kite probe through the spare. A management reply cannot stand in for that probe. A verified tenant reply with the other checks intact reverses the decision. Avoid another configuration change.

</details>

## Same incident at the CEO desk

A routine correction can appear in the operating summary. If faster support is available, a CEO could weigh its fee against the remaining exposure. Paying for help authorizes work. It cannot certify recovery. In a solo run a simulated crew can supply the same service evidence. The shift’s one-hour relief rule is a fictional fallback. A later practice replay cannot extend or settle the incident again.

For this worked timeline use Tycoon incident `kite-1/hall-01/m3/move-17`. Minute 0 is one hour into month 3. Use [the published shift, steps 7–9](https://github.com/afewell-hh/neocloud-tycoon-learning/blob/41c9ac8a3321630615e43037ac3dcb5fdebdf596/public/shift/module.js#L91-L100) for the move. The timed samples, denial records and alternate probe are proposed teaching details. [Tycoon #23](https://github.com/afewell-hh/neocloud-tycoon/issues/23) owns the shared outcome, credit and settlement. This rehearsal issues no award and changes no account.
