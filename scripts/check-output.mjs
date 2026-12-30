import {readFileSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
const base='https://afewell-hh.github.io/neocloud-tycoon/engineering/'
const routes=['','isolation/','handback/','inspect/',...JSON.parse(readFileSync('src/catalog.json')).map(x=>x.id+'/')]
for(const route of routes){
 const html=readFileSync('dist/'+route+'index.html','utf8')
 assert.match(html,/Game navigation/)
 if(route&&!['isolation/','handback/','inspect/'].includes(route))assert.match(html,/src=".\/module.js\?v=/)
 for(const match of html.matchAll(/(?:href|src|poster)="([^"]+)"/g)){
  const url=new URL(match[1],base+route)
  if(!url.href.startsWith(base))continue
  const path=url.pathname.slice(new URL(base).pathname.length)
  assert.ok(existsSync('dist/'+path+(!path||path.endsWith('/')?'index.html':'')),url.href)
 }
}
console.log('Checked routes and local files',routes)
