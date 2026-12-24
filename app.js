import { plot, nf } from './lib/plot.js'
import { mount } from './lib/sim.js'
import { vti } from './lib/data.js'
import { mean, std, normCdf } from './lib/stats.js'

const main = document.getElementById('main'), md = markdownit({ html: true, typographer: false })
const text = async u => { const r = await fetch(u, { cache: 'no-cache' }); if (!r.ok) throw Error(`${u}: ${r.status}`); return r.text() }
const tracks = JSON.parse(await text('content/catalog.json'))
const lessons = tracks.flatMap(t => t.lessons.filter(l => l.file).map(l => ({ ...l, track: t })))

const phases = [...new Set(tracks.map(t => t.phase))], slug = s => s.toLowerCase().replaceAll(' ', '-')

const KEY = 'quantlab.done'
let done = new Set(); try { done = new Set(JSON.parse(localStorage.getItem(KEY) ?? '[]')) } catch {}
const toggle = id => { done.has(id) ? done.delete(id) : done.add(id); try { localStorage.setItem(KEY, JSON.stringify([...done])) } catch {} }

// Swap formulas for placeholders before Markdown so that _ and | inside them survive
export function render(src) {
  const math = []
  const s = src.replace(/```[\s\S]*?```|`[^`\n]*`|\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g, (m, block, inline) => {
    if (block == null && inline == null) return m
    math.push(katex.renderToString(block ?? inline, { displayMode: block != null, throwOnError: false, strict: 'ignore' })); return `\uE000${math.length - 1}\uE001`
  })
  return md.render(s).replace(/\uE000(\d+)\uE001/g, (_, i) => math[i])
}

function home() {
  document.title = 'Quant Lab'
  main.innerHTML = `<section class="hero"><div class="band"><h1>Quantitative Finance</h1>
    <p>Tadeu Ferreira, CQF</p></div><div class="bleed" id="hero"></div></section>
    <section class="band facts" id="facts"></section>
    <section class="band tracks">${phases.map(p => `<h2 class="phase" id="p-${slug(p)}">${p}</h2>${tracks.filter(t => t.phase === p).map(t => {
      const ready = t.lessons.filter(l => l.file), plan = t.lessons.filter(l => !l.file)
      return `<div class="track" id="t-${t.id}"><div><h3><span>${tracks.indexOf(t) + 1}</span>${t.title}</h3><p class="book">${t.book}</p></div><div>${ready.length ? `<ol>${ready.map(l => `<li${done.has(l.id) ? ' class="done"' : ''}><a href="#${l.id}">${l.title}<small>${l.level}</small></a></li>`).join('')}</ol>` : ''}${plan.length ? `<ul class="plan">${plan.map(l => `<li>${l.title}</li>`).join('')}</ul>` : ''}</div></div>`
    }).join('')}`).join('')}</section>`
  vti().then(({ r, years }) => {
    const el = document.getElementById('hero'); if (!el) return
    const m = mean(r), s = std(r), k = m - 4 * s, bad = r.map((x, i) => [years[i], x]).filter(p => p[1] < k), i = r.indexOf(Math.min(...r)), n = nf(1)
    plot(el, { bare: true, h: el.clientHeight, x: [years[0], years.at(-1)], y: [-.13, .13], alt: 'VTI daily returns', marks: [
      { t: 'needles', w: 1, pts: r.map((x, j) => [years[j], x]) }, { t: 'needles', w: 3, c: 'red', pts: bad },
      { t: 'text', x: years[i], y: r[i], dx: -10, dy: -2, a: 'end', c: 'red', s: `${n((Math.exp(r[i]) - 1) * 100)}% on Mar 16, 2020` }] })
    document.getElementById('facts').innerHTML = [[nf()(r.length), 'VTI daily returns, 2001 to 2026'], [bad.length, 'falls beyond 4σ'], [n(r.length * normCdf(-4)), 'expected under the Normal']].map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('')
  }).catch(fail)
}

async function lesson(l) {
  document.title = l.title + ' | Quant Lab'
  const sib = l.track.lessons.filter(x => x.file), i = lessons.findIndex(x => x.id === l.id), next = lessons[i + 1], prev = lessons[i - 1]
  const html = render(await text(`content/${l.track.id}/${l.file}.md`))
  if (location.hash.slice(1) !== l.id) return
  main.innerHTML = `<div class="band lesson"><nav class="side" aria-label="Lessons"><ol>${sib.map(x => `<li><a href="#${x.id}"${x.id === l.id ? ' aria-current="page"' : ''}>${x.title}</a></li>`).join('')}</ol></nav>
    <article class="prose"><div class="level">${l.track.title}, ${l.level.toLowerCase()} level</div><h1>${l.title}</h1>${html}
    <div class="pager">${prev ? `<a href="#${prev.id}">Previous: ${prev.title}</a>` : ''}<button type="button" id="done"></button>${next ? `<a href="#${next.id}">Next: ${next.title}</a>` : ''}</div></article></div>`
  const label = () => { document.getElementById('done').textContent = done.has(l.id) ? 'Mark as not done' : 'Mark as done' }
  label(); document.getElementById('done').onclick = () => { toggle(l.id); label() }
  for (const t of main.querySelectorAll('table')) { const w = document.createElement('div'); w.className = 'scroll'; t.replaceWith(w); w.append(t) }
  for (const p of main.querySelectorAll('pre')) {
    const w = document.createElement('div'), b = document.createElement('button'); w.className = 'code'; b.type = 'button'; b.textContent = 'Copy'
    b.onclick = () => navigator.clipboard.writeText(p.textContent).then(() => b.textContent = 'Copied', () => b.textContent = 'Could not copy')
    p.replaceWith(w); w.append(p, b)
  }
  for (const el of main.querySelectorAll('[data-sim]')) import(`./sims/${el.dataset.sim}.js${stamp}`).then(m => mount(el, m.default)).catch(e => { console.error(e); el.innerHTML = '<p class="err">The simulation did not load. Reload the page.</p>' })
}

const fail = e => { console.error(e); main.innerHTML = '<div class="band"><p class="err">The content did not load. Reload the page.</p></div>' }
function route() {
  const h = location.hash.slice(1), l = lessons.find(x => x.id === h)
  if (l) { lesson(l).then(() => scrollTo(0, 0)).catch(fail); return }
  home(); const t = document.getElementById(h); t ? t.scrollIntoView() : scrollTo(0, 0)
}
document.getElementById('nav').innerHTML = phases.map(p => `<a href="#p-${slug(p)}">${p}</a>`).join('')
addEventListener('hashchange', route); route()
