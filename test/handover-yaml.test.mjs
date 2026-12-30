import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {parse} from 'yaml'
import {inspectTicket} from '../scripts/entry-labs.mjs'

const read=file=>readFileSync(new URL('../docs/entry/'+file,import.meta.url),'utf8')
const guide=read('handover.md')
const sample=JSON.parse(read('handover.json'))

test('both rendered YAML examples, JSONPath and the offline ticket agree',()=>{
  const docs=[...guide.matchAll(/```yaml\n([\s\S]*?)\n```/g)].map(m=>parse(m[1]))
  assert.equal(docs.length,2)
  const [connection,agent]=docs
  assert.equal(connection.apiVersion,'wiring.githedgehog.com/v1beta1')
  assert.equal(connection.kind,'Connection')
  assert.equal(agent.apiVersion,'agent.githedgehog.com/v1beta1')
  assert.equal(agent.kind,'Agent')
  assert.equal(connection.metadata.name,'server-03--unbundled--leaf-01')
  assert.equal(connection.spec.unbundled.link.server.port,'server-03/enp2s1')
  const query=guide.match(/-o jsonpath='\{\.([\w.]+)\}'/)[1]
  assert.equal(query,'spec.unbundled.link.switch.port')
  const planned=query.split('.').reduce((obj,key)=>obj[key],connection)
  const {status,metadata}=agent
  const projected={...sample,planned,agent:metadata.name,desired:metadata.generation,
    applied:status.lastAppliedGen,heartbeat:status.lastHeartbeat,
    oper:status.state.interfaces[sample.port].oper}
  assert.deepEqual(projected,sample)
  assert.equal(inspectTicket(projected).decision,'continue inspection')
  assert.equal(inspectTicket({...projected,applied:40}).decision,'check reconciliation')
  assert.equal(status.version,'v0.87.4')
  for(const obj of docs)assert.ok(guide.includes('kubectl get '+obj.kind.toLowerCase()+' '+obj.metadata.name+' -o yaml'))
})
