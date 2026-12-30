import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Script} from 'node:vm'
const modules=JSON.parse(readFileSync('src/catalog.json'))
test('unique routes and defined beginner outcomes',()=>{
 assert.ok(modules.length>=2)
 assert.equal(new Set(modules.map(m=>m.id)).size,modules.length)
 for(const m of modules){
  assert.match(m.id,/^[a-z][a-z0-9-]+$/)
  assert.ok(Number.isInteger(m.edition)&&m.edition>0&&m.minutes>0)
  for(const key of ['level','title','brief','source','outcome','completion'])assert.ok(m[key]?.trim())
  assert.ok(['illustration','simulation'].includes(m.evidence),'Real lab evidence requires a new review')
 }
})
for(const {id} of modules)test(id+' local practice contract',()=>{
 const code=readFileSync('public/'+id+'/module.js','utf8')
 new Script(code)
 const markup=readFileSync('src/modules/'+id+'.html','utf8')
 assert.match(code,/northstar:practice-complete/)
 assert.doesNotMatch(markup+code,/file:\/\/|\/Users\/|localhost|Private practice|<script|sendBeacon\(|fetch\(/i)
})
