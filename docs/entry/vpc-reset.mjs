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
  const validGeneration = n => Number.isSafeInteger(n) && n > 0
  const historyAgrees = name => {
    let previous = expected.generations?.[name]
    if (!validGeneration(previous)) return false
    for (const phase of [before, afterDetach, afterDelete]) {
      const leaf = phase?.leaves?.[name]
      if (leaf?.agentUid !== expected.agentUids[name] || leaf.fresh !== true ||
          leaf.absent !== (phase !== before) || !validGeneration(leaf.desired) ||
          leaf.applied !== leaf.desired || leaf.desired < previous) return false
      // Removing the attachment changes this Agent's spec. Later cleanup may leave it alone.
      if (phase === afterDetach && leaf.desired === previous) return false
      previous = leaf.desired
    }
    return true
  }
  return owned(before) && before.ownershipConfirmed === true && before.foreignReferences === 0 &&
    expected.attachments.every(id => before.attachments.includes(id)) &&
    owned(afterDetach) && afterDetach.references === 0 &&
    afterDelete?.list === 'ok' && afterDelete.absent === true && expected.leaves.every(historyAgrees) &&
    afterDelete.neighbor === expected.neighbor
}
