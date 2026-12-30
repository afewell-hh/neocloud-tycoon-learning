import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {parse} from 'yaml'
import {isReusable} from '../docs/entry/vpc-reset.mjs'

const read = file => readFileSync(new URL('../docs/entry/'+file,import.meta.url),'utf8')
const example = () => JSON.parse(read('vpc-reset.json'))

test('the example attaches both leased Connections to their intended subnets',()=>{
  const docs = [...read('vpc.md').matchAll(/```yaml\n([\s\S]*?)\n```/g)].map(m=>parse(m[1]))
  const [network,...links] = docs
  assert.equal(network.kind,'VPC')
  assert.equal(network.metadata.uid,example().expected.vpc)
  assert.equal(network.spec.subnets.service.vlan,1010)
  assert.equal(network.spec.subnets.workers.dhcp.enable,true)
  assert.deepEqual(links.map(l=>l.metadata.uid),example().expected.attachments)
  for(const [i,l] of links.entries()){
    assert.equal(l.kind,'VPCAttachment')
    assert.equal(l.spec.connection,['server-03--unbundled--leaf-01','server-04--unbundled--leaf-02'][i])
    assert.equal(l.spec.subnet,network.metadata.name+'/'+['service','workers'][i])
  }
})

test('a confirmed reset keeps the neighboring lease intact',()=>{
  assert.equal(isReusable(example()),true)
})

test('the same Agent can apply a newer generation after detach',()=>{
  const receipt=example()
  Object.assign(receipt.afterDelete.leaves['leaf-02'], {desired:57,applied:57})
  assert.equal(isReusable(receipt),true)
})

for(const [name,change] of Object.entries({
  'fresh but regressing generation':x=>Object.assign(x.afterDelete.leaves['leaf-02'],{desired:1,applied:1}),
  'Agent replacement after detach':x=>x.afterDelete.leaves['leaf-02'].agentUid='replacement',
  'same wrong Agent at both checkpoints':x=>{
    for(const stage of [x.afterDetach,x.afterDelete]) stage.leaves['leaf-01'].agentUid='replacement'
  },
  'missing Agent UID at detach':x=>delete x.afterDetach.leaves['leaf-01'].agentUid,
  'missing Agent UID at final read':x=>delete x.afterDelete.leaves['leaf-02'].agentUid,
  'missing Agent baseline':x=>delete x.expected.agentUids,
  'missing expected leaf':x=>x.expected.leaves.pop(),
  'foreign reference before detach':x=>x.before.foreignReferences++,
  'ownership unconfirmed':x=>x.before.ownershipConfirmed=false,
  'attachment owner changed':x=>x.before.owner='class-b',
  'same name, replacement VPC':x=>x.afterDetach.vpc='new-uid',
  'replacement attachment':x=>x.before.attachments[1]='new-uid',
  'another reference appeared':x=>x.afterDetach.references++,
  'timeout':x=>x.afterDelete.list='timeout',
  'object still present':x=>x.afterDelete.absent=false,
  'one leaf not yet detached':x=>x.afterDetach.leaves['leaf-02'].absent=false,
  'second leaf missing':x=>delete x.afterDelete.leaves['leaf-02'],
  'old applied generation':x=>x.afterDelete.leaves['leaf-02'].applied--,
  'stale agreement':x=>x.afterDelete.leaves['leaf-01'].fresh=false,
  'missing generations':x=>Object.assign(x.afterDelete.leaves['leaf-01'],{desired:null,applied:null}),
  'peer baseline changed':x=>x.afterDelete.neighbor='changed'
})){
  test('hold on '+name,()=>{
    const receipt=example()
    change(receipt)
    assert.equal(isReusable(receipt),false)
  })
}
