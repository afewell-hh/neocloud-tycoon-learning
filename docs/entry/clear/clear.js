(function () {
  'use strict'

  const cases = {
    uncertain: {
      reply: 'timeout', event: 'R41 · deny',
      reason: 'The network blocked R41. R42 got no reply, but we still need a matching record or a fresh check.'
    },
    exposed: {
      reply: 'Lark ready', event: 'R42 · allow',
      reason: 'The catalog answered server-09 after the move. Support needs the R42 reply and network record to investigate.'
    },
    clear: {
      reply: 'timeout', event: 'R42 · deny',
      reason: 'The network blocked R42 from server-09 and server-17 got a reply. Only this catalog access check passes.'
    }
  }
  const choices = [
    ['uncertain', 'Recheck the old worker'],
    ['exposed', 'Escalate to support'],
    ['clear', 'Pass this access check']
  ]

  function render(host, kind, onDecision) {
    if (!Object.hasOwn(cases, kind)) throw new Error('Unknown worker case')
    const record = cases[kind]
    const guidance = record.reply === 'timeout'
      ? 'A timeout means no reply. Match the request ID to a network denial to confirm a block. For example, a denial for A1 leaves A2 unexplained.'
      : 'A “Lark ready” reply means that worker reached the catalog. Match its request ID to an “allow” record to see which attempt the network let through.'
    host.innerHTML = `<div class="we-panel">
      <div class="we-grid">
        <div>
          <strong class="we-title">Plan after the move · YAML excerpt</strong>
          <pre class="we-plan"><code>kind: VPCAttachment
spec:
  connection:
    server-17--unbundled--leaf-02
  subnet: lark-blue/workers</code></pre>
          <p>The connection names the server assigned to Lark’s workers subnet. The plan alone can’t show who got through.</p>
        </div>
        <div>
          <strong class="we-title">Lark catalog on server-10 · Simulated</strong>
          <p>Today after the 10:00 UTC move, both workers tried <code>https://10.31.10.24:9443/status</code>.</p>
          <dl class="we-results">
            <dt>New · server-17 · 10:06 UTC</dt>
            <dd>R40 · Lark ready</dd>
            <dt>Old · server-09 · 10:07 UTC</dt>
            <dd>R42 · ${record.reply}</dd>
            <dt>Network record for server-09 · 10:07 UTC</dt>
            <dd>${record.event}</dd>
          </dl>
        </div>
      </div>
      <p>Only the new worker should get “Lark ready”. ${guidance}</p>
      <strong class="we-title">What should you report?</strong>
      <div class="we-actions">${choices.map(([,label]) =>
        `<button type="button" class="we-choice">${label}</button>`).join('')}</div>
      <div class="we-feedback" tabindex="-1" role="status"></div>
    </div>`

    let done = false
    const feedback = host.querySelector('.we-feedback')
    const buttons = host.querySelectorAll('.we-choice')
    buttons.forEach((button, index) => {
      button.onclick = () => {
        if (done) return
        const [choice, label] = choices[index]
        done = choice === kind
        feedback.textContent = done ? 'Report filed · ' + label + '. ' + record.reason : record.reason + ' Try again.'
        if (done) {
          buttons.forEach(item => { item.disabled = true })
          feedback.focus()
          onDecision(kind)
        }
      }
    })
  }

  if (typeof window !== 'undefined') window.WorkerEvidence = {render}
  if (typeof module !== 'undefined') module.exports = {render}
})()
