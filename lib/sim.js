// Simulation frame: controls + readouts + charts.
// A module in sims/ exports { controls, charts, seeded, load?, run(p, seed, data) -> { stats:[[label,value,highlight?]], plots:[...] } }
import { plot } from './plot.js'
let uid = 0
export async function mount(el, def) {
  const id = 's' + ++uid, data = def.load ? await def.load() : null
  let seed = 7
  el.innerHTML = `<div class="ctl">${def.controls.map(c => c.options
    ? `<label for="${id}${c.id}"><span>${c.label}</span><select id="${id}${c.id}">${c.options.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></label>`
    : `<label for="${id}${c.id}"><span>${c.label}<output id="${id}${c.id}v"></output></span><input type="range" id="${id}${c.id}" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.value}"></label>`).join('')}
    ${def.seeded ? `<button type="button">New sample</button>` : ''}</div>
    <dl aria-live="polite"></dl>${def.charts.map(t => `<figure><figcaption>${t}</figcaption><div class="plot"></div></figure>`).join('')}`
  const get = c => el.querySelector('#' + id + c.id), figs = el.querySelectorAll('.plot'), dl = el.querySelector('dl')
  const run = () => {
    const p = {}
    for (const c of def.controls) { const v = get(c).value; p[c.id] = c.options ? v : +v; if (!c.options) el.querySelector(`#${id}${c.id}v`).textContent = c.fmt(+v) }
    const out = def.run(p, seed, data)
    dl.innerHTML = out.stats.map(([k, v, hot]) => `<div${hot ? ' class="hot"' : ''}><dt>${k}</dt><dd>${v}</dd></div>`).join('')
    out.plots.forEach((o, i) => plot(figs[i], { alt: def.charts[i], ...o }))
  }
  let raf; el.addEventListener('input', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(run) })
  el.querySelector('button')?.addEventListener('click', () => { seed = seed * 31 + 17 | 0; run() })
  run()
}
