function schedule(crew,term) {
  crew = crew === 'standard' ? crew : 'priority'
  term = term === 'short' ? term : 'full'
  const target = crew === 'priority' ? 12 : 18
  const needed = term === 'full' ? 24 : 18
  return {crew,term,target,needed,fits:36-target >= needed}
}

function plan(worker) {
  const link = (host,leaf,subnet) => `kind: VPCAttachment
spec:
  connection:
    server-${host}--unbundled--leaf-${leaf}
  subnet: lark-blue/${subnet}`
  return link(worker,'02','workers') + '\n---\n' + link('10','01','service')
}

// These fixed traces share one assignment, day and catalog endpoint.
// Only the requested observation changes on replay of the checks.
function readings(alternate,retested) {
  const old = !alternate && !retested
  const request = !alternate ? 'L124' : retested ? 'L213' : 'L208'
  return {
    host:old ? '09' : '17',
    time:old ? '09:58' : alternate ? '10:01' : '10:04',
    guestTime:alternate && retested ? '10:05' : '10:02',
    request, event:alternate && !retested ? 'L207' : request
  }
}

function call({host,time,event,request}) {
  if (host !== '17' || time <= '10:00') return 'worker'
  return event === request ? 'pass' : 'guest'
}
