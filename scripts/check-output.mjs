import {readFileSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
const base='https://afewell-hh.github.io/neocloud-tycoon/engineering/'
const modules=JSON.parse(readFileSync('src/catalog.json')).map(x=>x.id+'/')
const routes=['','study/','isolation/','handback/','inspect/','worker-check/','prove-service/','worker-move/','former-worker/','trace/','readiness/','clearance/','start-time/','attachment/','telemetry/','panel/','report/','rollback/','retire/',...modules]
for(const route of routes){
 const html=readFileSync('dist/'+route+'index.html','utf8')
 assert.match(html,/Game navigation/)
 if(route==='attachment/')assert.match(html,/samples the port at each heartbeat.*check when the port itself was sampled/)
 if(!route){
  const path=html.split("<main")[1]
  const practice='href="./inspect/?practice=plan"'
  const handover=path.split('data-step="handover"')[1]?.split('</article>')[0]
  assert.ok(handover?.split('<details')[1]?.split('</details>')[0].includes(practice))
  assert.doesNotMatch(path.replace(practice,''),/href="\.\/(study|isolation|inspect|handback)\/|duty-desk/)
 }
 if(modules.includes(route))assert.match(html,/src=".\/module.js\?v=/)
 for(const match of html.matchAll(/(?:href|src|poster)="([^"]+)"/g)){
  const url=new URL(match[1],base+route)
  if(!url.href.startsWith(base))continue
  const path=url.pathname.slice(new URL(base).pathname.length)
  assert.ok(existsSync('dist/'+path+(!path||path.endsWith('/')?'index.html':'')),url.href)
 }
}
console.log('Checked routes and local files',routes)
