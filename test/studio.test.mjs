import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {route, roles} from '../scripts/agent-role.mjs'
import {summary} from '../scripts/lead-queue.mjs'

const owner={login:'afewell-hh', type:'User'}
function event(body){
 return {repository:{full_name:'afewell-hh/neocloud-tycoon-learning',owner},
   action:'created',sender:owner,issue:{state:'open'},comment:{user:owner,body}}
}
const cmd='@claude role:practitioner\nWhat would an operator check first?'
const issue=(e,attempt=1)=>route('issue_comment',e,attempt)
test('each named specialist has a fixed contract independent of issue text',()=>{
 assert.deepEqual(Object.keys(roles).sort(),['challenger','designer','engineer','evaluator','planner','practitioner','reviewer','steward'])
 for(const name of Object.keys(roles)){
  const question='@claude role:'+name+'\r\nA sanitized question'
  const result=issue(event(question))
  assert.equal(result.role,name)
  assert.doesNotMatch(result.args,/sanitized/)
  assert.match(result.args,/--max-turns/)
  assert.match(result.args,/--disallowedTools/)
 }
})
test('no implicit requests or fallback',()=>{
 for(const text of [null, '', '@claude role:planner','@claude role:planner\n ', '> '+cmd,cmd+' @Claude',cmd+' role:engineer', '@claude role:constructor\nHelp','@claude role:learner\nInspect the key','@claude please help','prefix '+cmd]){
  assert.equal(issue(event(text)),null)
 }
 for(const patch of [{action:'edited'},{issue:{state:'closed'}},{sender:{...owner,type:'Bot'}},{sender:{...owner,login:'peer'}},{repository:{owner,full_name:'afewell-hh/other'}},{comment:{user:{login:'peer'},body:cmd}}]){
  assert.equal(issue({...event(cmd),...patch}),null)
 }
 assert.equal(issue(event(cmd),2),null)
 for(const name of ['issues','pull_request','workflow_dispatch','schedule'])assert.equal(route(name,event(cmd),1),null)
})
test('an open PR has a distinct review route',()=>{
 const pr=event('@claude Check this revision.')
 pr.issue.pull_request={}
 assert.equal(issue(pr).role,'reviewer')
 assert.equal(issue({...pr,comment:event(cmd).comment}),null)
 const inline={...pr,pull_request:{state:'open'}}
 assert.equal(route('pull_request_review_comment',inline,1).role,'reviewer')
 const submitted={...inline,action:'submitted',review:pr.comment}
 assert.equal(route('pull_request_review',submitted,1).role,'reviewer')
 assert.equal(route('pull_request_review',{...submitted,pull_request:{state:'closed'}},1),null)
 assert.equal(route('pull_request_review_comment',{...inline,comment:event(cmd).comment},1),null)
})
test('queue exposes missing labels, conflicting claims and duplicate keys without echoing text',()=>{
 const active={number:1,labels:[{name:'area:tooling'},{name:'state:active'}],body:'### Work key\n\nstudio-check\n\nprivate fixture'}
 const report=summary([active,{...active,number:2},{number:3,labels:[]},{...active,number:4,pull_request:{}},{...active,number:5,labels:[...active.labels,{name:'state:review'}]}])
 assert.match(report,/same key as #2/)
 assert.match(report,/#3 .*triage/)
 assert.match(report,/#5 .*triage/)
 assert.match(report,/active claims/)
 assert.doesNotMatch(report,/private fixture|#4 /)
 assert.match(summary([]),/No open issues/)
})
test('local and hosted instructions agree and the workflows keep their boundaries',()=>{
 const read=f=>readFileSync(f,'utf8')
 assert.equal(read('AGENTS.md'),read('CLAUDE.md'))
 const w=read('.github/workflows/claude.yml')
 assert.match(w,/github.actor == github.repository_owner/)
 assert.match(w,/github.run_attempt == 1/)
 assert.match(w,/persist-credentials: false/)
 assert.match(w,/ref: .*default_branch/)
 assert.match(w,/if: success\(\) && steps.role.outputs.selected == 'true'/)
 assert.match(w,/claude_code_oauth_token/)
 assert.doesNotMatch(w,/anthropic_api_key|pull_request_target|^  issues:$/m)
 const queue=read('.github/workflows/queue.yml')
 assert.match(queue,/schedule:/)
 assert.doesNotMatch(queue,/claude-code-action|secrets\.|: write/)
 for(const path of ['check','queue','claude']){
  for(const line of read('.github/workflows/'+path+'.yml').split('\n').filter(l=>l.includes('uses:')))
   assert.match(line,/@[a-f0-9]{40}\b/)
 }
})
test('older free-form templates need manual review',()=>{
 const report=summary([{number:2,labels:[{name:'state:ready'},{name:'area:curriculum'}],body:'### Work key, edition and current owner\nshift-2'}])
 assert.match(report,/missing or ambiguous work key/)
 assert.match(readFileSync('.github/ISSUE_TEMPLATE/module.md','utf8'),/^### Work key$/m)
})
