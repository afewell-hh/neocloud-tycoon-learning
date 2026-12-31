const connection='server-17--unbundled--leaf-03'
export const endpoint='leaf-03/E1/12'
export const samples=['2026-12-30T12:09:30Z','2026-12-30T12:06:30Z']

export function current(time){
  return /^2026-12-30T12:[0-5]\d:[0-5]\dZ$/.test(time)
    && time>='2026-12-30T12:07:00Z' && time<='2026-12-30T12:10:00Z'
}

export function accepts(input,command){
  return input.trim().replace(/[ \t]+/g,' ')===command
}

export const records=[
  {
    title:'Find the worker assignment',
    command:'kubectl get vpcattachment kite-worker -o yaml',
    task:'The work order names the attachment kite-worker. Use vpcattachment as the type and kite-worker as the name.',
    yaml:`kind: VPCAttachment
metadata:
  name: kite-worker
spec:
  connection: ${connection}
  subnet: kite-practice/workers`,
    read:'The plan (spec) assigns this connection to workers, the section of Kite’s private network for workers. The connection value names the wiring record. Keep the double hyphens.'
  },
  {
    title:'Follow the planned cable',
    command:`kubectl get connection ${connection} -o yaml`,
    task:'Use connection as the type. For the name, copy the full value after connection above.',
    yaml:`kind: Connection
metadata:
  name: ${connection}
spec:
  unbundled:
    link:
      server:
        port: server-17/enp2s1
      switch:
        port: ${endpoint}`,
    read:'Unbundled means one link here. Follow the indentation. The port under server belongs to the worker. The port under switch gives the switch name before the first slash and its socket after it. For example, leaf-02/E1/5 means socket E1/5 on leaf-02.'
  },
  {
    title:'Read the switch report',
    command:'kubectl get agent leaf-03 -o yaml',
    task:'The Agent reports what the switch saw. Use agent as the type and just the switch name from the planned cable above.',
    yaml:`kind: Agent
metadata:
  name: leaf-03
status:
  lastHeartbeat: "TIME"
  state:
    interfaces:
      E1/11:
        admin: up
        oper: down
      E1/12:
        admin: up
        oper: up`,
    read:'Under interfaces, find the socket from the plan. An admin value of up means enabled. The oper value tells you whether the switch saw a link. Up means yes, down means no. A link alone can’t identify the machine at the other end or tell you who can reach the service.'
  }
]
