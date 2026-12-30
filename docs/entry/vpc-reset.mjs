// Offline answer key for this one two-host example. The lab would have to
// establish identity, freshness and scope independently at each checkpoint.
export function isReusable({expected, before, afterDetach, afterDelete}) {
  const pair = ids => Array.isArray(ids) && ids.length === 2 &&
    ids.every(id => typeof id === 'string' && id.trim().length > 0) && ids[0] !== ids[1]
  if (!expected?.owner || !expected.vpc || !expected.neighbor ||
      !pair(expected.leaves) || !pair(expected.leaves.map(name => expected.agentUids?.[name])) ||
      !pair(expected.attachments) || !pair(before?.attachments)) return false
  const owned = phase => phase?.list === 'ok' && phase.owner === expected.owner &&
    phase.vpc === expected.vpc
  const converged = (phase, prior) => expected.leaves.every(name => {
    const leaf = phase?.leaves?.[name]
    return leaf?.absent === true && leaf.fresh === true &&
      leaf.agentUid === expected.agentUids[name] &&
      Number.isSafeInteger(leaf.desired) && leaf.desired > 0 && leaf.applied === leaf.desired &&
      (!prior || leaf.desired >= prior.leaves[name].desired)
  })
  return owned(before) && before.ownershipConfirmed === true && before.foreignReferences === 0 &&
    expected.attachments.every(id => before.attachments.includes(id)) &&
    owned(afterDetach) && afterDetach.references === 0 && converged(afterDetach) &&
    afterDelete?.list === 'ok' && afterDelete.absent === true && converged(afterDelete, afterDetach) &&
    afterDelete.neighbor === expected.neighbor
}
