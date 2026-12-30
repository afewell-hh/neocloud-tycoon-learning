// Offline answer key for this one two-host example. The lab would have to
// establish identity, freshness and scope independently at each checkpoint.
export function isReusable({expected, before, afterDetach, afterDelete}) {
  const pair = ids => Array.isArray(ids) && ids.length === 2 &&
    ids.every(id => typeof id === 'string' && id.length > 0) && ids[0] !== ids[1]
  if (!expected?.owner || !expected.vpc || !expected.neighbor ||
      !pair(expected.leaves) || !pair(expected.attachments) || !pair(before?.attachments)) return false
  const owned = phase => phase?.list === 'ok' && phase.owner === expected.owner &&
    phase.vpc === expected.vpc
  const converged = phase => expected.leaves.every(name => {
    const leaf = phase?.leaves?.[name]
    return leaf?.absent === true && leaf.fresh === true &&
      Number.isSafeInteger(leaf.desired) && leaf.desired > 0 && leaf.applied === leaf.desired
  })
  return owned(before) && before.ownershipConfirmed === true && before.foreignReferences === 0 &&
    expected.attachments.every(id => before.attachments.includes(id)) &&
    owned(afterDetach) && afterDetach.references === 0 && converged(afterDetach) &&
    afterDelete?.list === 'ok' && afterDelete.absent === true && converged(afterDelete) &&
    afterDelete.neighbor === expected.neighbor
}
