import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

test('the update reopens only the stale ticket, without importing another observation',()=>{
 const text=readFileSync('docs/northstar-day2-handover/index.html','utf8')
 const [before,update]=text.split('<summary>Ticket 1 update')
 assert.match(before,/09:30 UTC[^<]*each ticket is a separate version/i)
 assert.match(before,/1　09:24　A\/01 E1\/23\/1/)
 assert.match(before,/4　09:29　A\/01 E1\/23\/1 [^\n]*compute-022 P0/)
 assert.match(update,/ticket 1 only/i)
 assert.match(update,/09:24/)
 assert.match(update,/09:29[^<]*compute-023 to kite-train and returned FAIL/)
 assert.doesNotMatch(update,/compute-022|B\/01/)
})
