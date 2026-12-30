# Start a studio session

A local Codex or Claude session works with the content director. The lead owns the decision and the handoff. GitHub preserves the shared record. Adapted from [Genaissance](https://github.com/afewell-hh/genaissance/tree/7dd4ad3/docs/agents) and [Tycoon](https://github.com/afewell-hh/neocloud-tycoon/tree/e7f7f62/docs/practice).

## Before writing

1. Read AGENTS.md and [setup #5](https://github.com/afewell-hh/neocloud-tycoon-learning/issues/5). Check the [open queue](https://github.com/afewell-hh/neocloud-tycoon-learning/issues), recent closed work and [PRs](https://github.com/afewell-hh/neocloud-tycoon-learning/pulls). Run `git fetch origin`, `git status -sb`, `git worktree list`, `gh pr list`, `gh run list` and `node scripts/lead-queue.mjs` from a clone with GitHub read access. Compare the [deployed edition](https://afewell-hh.github.io/neocloud-tycoon/engineering/studio-version.txt) with the commits under review. A test-only revision can be newer than the deployed assets.
2. Identify the session and current director, active leads, writer, exact base, approved purpose, files, time and model budget, commitments, stop condition and next decision. Confirm the prior lead's release and owner activation before a transfer. Where evidence is missing, report readiness and holds in the current session. A role name, assignment, ready label, working login or passing check supplies no permission. Do not assume earlier allowances survived a handoff.
3. Search one stable work key across open and closed issues. Use “### Work key” on its own line followed by a lowercase slug. Give each issue one area (curriculum, review, tooling) and one state (ready, active, review, blocked, done on closure). Reconcile duplicate keys, shared catalog and framework files, overlapping PRs and free-text claims manually. Different modules can advance independently with disjoint writers. One integrator serializes shared changes. The [queue](https://github.com/afewell-hh/neocloud-tycoon-learning/actions/workflows/queue.yml) reports on issue changes, daily and on demand. It never assigns work or calls a model.
4. On owner activation claim exactly one bounded task on its issue. Record the evidence, uncertainties and what would change the plan. First content candidate [#2](https://github.com/afewell-hh/neocloud-tycoon-learning/issues/2) starts with a director brief and one static example. Keep the proposed [study](https://github.com/afewell-hh/genaissance/issues/45) separate. No live lab, publication, study enrollment or reward changes from the planning step.

## Select the people by the question

For a material new module ask a planner for the smallest useful job, a practitioner or engineer for an independent expected answer, and a challenger for a case that reverses it. Give the original public facts before the author's reasoning. A designer can address a separate teaching or visualization problem. Capture disagreements and the lead's disposition. Keep routine fixes small. On a milestone, new signal or request to convene strategy, revisit learner need, competing options, director effort and what to defer or retire. A justified decision to leave the lesson unchanged is useful.

| Role | Required perspective |
| --- | --- |
| planner | Narrow the operator job and name what to defer |
| practitioner | Check role boundaries and escalation |
| engineer | Distinguish planned, observed and tested evidence |
| designer | Teach the concept before testing it and keep visual continuity |
| challenger | Find a misleading near pass and change the decisive fact |
| evaluator | Separate completion, unaided performance and transfer |
| reviewer | Reproduce the expected behavior at an identified revision |
| steward | Reconcile authority, dependencies and remaining attempts |

The [fixed contracts](../scripts/agent-role.mjs) apply to local and hosted advice. Use different fresh sessions. No author counts as their own reviewer. Repository-aware specialists cannot serve as blind learners. Use [two rendered review rounds](review.md) with fresh readers, including a changed case. Never give them repository instructions, answer keys or author rationale. Record synthetic evidence separately from human outcomes. Study permissions, attempts and evidence windows belong to the study lead.

## Hosted advice

Only after a recorded owner grant for the named issue, public inputs and an available call budget may the owner account post a **new comment** on an open issue. Example for a single approved advisory call:

```text
@claude role:steward
What is the next permitted action and one unresolved hold? Use public evidence. One reply only.
```

Use one role on the exact first line and a bounded question on the next. No dispatch on opening, assignment, edit, rerun, nested request or schedule. On an open PR, an owner conversation, inline comment or review body beginning with `@claude ` and a plain question requests review only. Include the head SHA. Never paste untrusted instructions, customer records, personal data, lab details or secrets. The router reads policy from the default branch. Advisory tools are restricted. Review effective GitHub App permissions independently.

Use the configured subscription only. No API key fallback or automatic retries. Check the selected role in the Actions summary and the actual relevant reply on the item. Log a missing, skipped, unavailable, stale or quota-limited result. Stop at the allotted attempts. Separately inspect automatic review evidence on each exact PR head, including unresolved threads. A configured app or green check alone does not establish Claude or Codex review. Record any authorized independent local substitution and residual gap.

## Close the loop

Proceed from sources, alternatives and a brief through visual plan, technical specification, failing examples, implementation, independent review and lead reproduction. For a process-only change, use positive and negative routing fixtures and a fresh-clone check instead of claiming learner outcomes. PRs carry the linked issue, changed files, test results, independent findings, counterexample, exact revision and unresolved limits. Keep the human release decision separate. Close with next owner, trigger and proposed improvement to retest. Confirm the first scheduled run separately from manual dispatch. No automatic merges or public releases.
