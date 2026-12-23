// Minimal SVG chart. plot(el, {x:[a,b], y:[a,b], logY, xf, yf, h, xl, yl, marks:[...]})
// marks: line{pts} dots{pts,r} needles{pts,base} bars{pts,w,base} rule{x|y} text{x,y,t} seg{pts:[[x0,x1,y]]}
//        all accept c: 'ink' | 'red' | 'mute' | 'soft', w (thickness), dash
const observers = new WeakMap()
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`)
const ticks = (a, b, n) => {
  const raw = (b - a) / n, p = 10 ** Math.floor(Math.log10(raw)), s = [1, 2, 5, 10].find(k => k * p >= raw) * p, out = []
  for (let i = Math.ceil(a / s - 1e-9); i * s <= b + s * 1e-9; i++) out.push(i * s)
  return out
}
const logTicks = (a, b) => {
  const out = [], lo = Math.floor(Math.log10(a)), hi = Math.ceil(Math.log10(b)), few = hi - lo > 2
  for (let e = lo; e <= hi; e++) for (const k of few ? [1] : [1, 2, 5]) { const v = k * 10 ** e; if (v >= a * .999 && v <= b * 1.001) out.push(v) }
  return out
}
export const nf = (d = 0) => { const f = new Intl.NumberFormat('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); return v => { const s = f.format(v); return /[1-9]/.test(s) ? s.replace('-', '−') : s.replace('-', '') } }
export const pf = (d = 0) => { const f = nf(d); return v => f(v * 100) + '%' }

function draw(el, o) {
  const W = el.clientWidth, H = o.h ?? 300; if (!W) return
  const L = o.bare ? 0 : 58, R = o.bare ? 0 : 22, T = o.bare ? 0 : 26, B = o.bare ? 0 : 40
  const ty = o.logY ? Math.log : v => v, [x0, x1] = o.x, [y0, y1] = o.y.map(ty)
  const X = v => +(L + (v - x0) / (x1 - x0) * (W - L - R)).toFixed(1), Y = v => +(H - B - (ty(v) - y0) / (y1 - y0) * (H - T - B)).toFixed(1)
  const xf = o.xf ?? nf(), yf = o.yf ?? nf(), id = 'c' + Math.random().toString(36).slice(2)
  const path = p => { let s = '', up = true; for (const [a, b] of p) { if (b == null || !isFinite(ty(b))) { up = true; continue } s += (up ? 'M' : 'L') + X(a) + ' ' + Y(b); up = false } return s }
  let s = ''
  if (!o.bare) {
    for (const t of o.logY ? logTicks(...o.y) : ticks(...o.y, 5)) s += `<line class="grid" x1="${L}" x2="${W - R}" y1="${Y(t)}" y2="${Y(t)}"/><text x="${L - 8}" y="${Y(t) + 4}" text-anchor="end">${yf(t)}</text>`
    for (const t of o.xt ?? ticks(x0, x1, Math.max(3, Math.min(8, W / 90)))) s += `<text x="${X(t)}" y="${H - B + 18}" text-anchor="middle">${xf(t)}</text>`
    s += `<line class="axis" x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}"/>`
    if (o.xl) s += `<text x="${W - R}" y="${H - 5}" text-anchor="end">${esc(o.xl)}</text>`
    if (o.yl) s += `<text x="0" y="13">${esc(o.yl)}</text>`
  }
  s += `<clipPath id="${id}"><rect x="${L}" y="${T}" width="${W - L - R}" height="${H - T - B}"/></clipPath><g clip-path="url(#${id})">`
  let top = ''
  for (const m of o.marks) {
    const c = `class="k-${m.c ?? 'ink'}" stroke-width="${m.w ?? 1.5}"${m.dash ? ' stroke-dasharray="5 4"' : ''}`, base = m.base ?? 0
    if (m.t === 'line') s += `<path fill="none" ${c} d="${path(m.pts)}"/>`
    else if (m.t === 'needles') s += `<path fill="none" ${c} d="${m.pts.map(([a, b]) => `M${X(a)} ${Y(base)}V${Y(b)}`).join('')}"/>`
    else if (m.t === 'dots') s += m.pts.map(([a, b]) => `<circle class="f-${m.c ?? 'ink'}" cx="${X(a)}" cy="${Y(b)}" r="${m.r ?? 2}"/>`).join('')
    else if (m.t === 'bars') s += m.pts.filter(p => p[1] > 0).map(([a, b]) => { const l = X(a - m.bw / 2), r = X(a + m.bw / 2), y = Y(b), z = o.logY ? H - B : Y(base); return `<rect class="f-${m.c ?? 'soft'}" x="${l + .5}" width="${Math.max(.5, r - l - 1)}" y="${y}" height="${Math.max(0, z - y)}"/>` }).join('')
    else if (m.t === 'seg') s += `<path fill="none" ${c} d="${m.pts.map(([a, b, y]) => `M${X(a)} ${Y(y)}H${X(b)}`).join('')}"/>`
    else if (m.t === 'rule') s += m.x != null ? `<line ${c} x1="${X(m.x)}" x2="${X(m.x)}" y1="${T}" y2="${H - B}"/>` : `<line ${c} x1="${L}" x2="${W - R}" y1="${Y(m.y)}" y2="${Y(m.y)}"/>`
    else if (m.t === 'text') top += `<text class="lab f-${m.c ?? 'ink'}" x="${Math.min(W - R, Math.max(L, X(m.x) + (m.dx ?? 0)))}" y="${m.y === 'top' ? T + 12 + (m.dy ?? 0) : Y(m.y) + (m.dy ?? 0)}" text-anchor="${m.a ?? 'start'}">${esc(m.s)}</text>`
  }
  el.innerHTML = `<svg width="${W}" height="${H}" role="img" aria-label="${esc(o.alt ?? '')}">${s}</g>${top}</svg>`
}
export function plot(el, o) {
  el._o = o; draw(el, o)
  if (!observers.has(el)) { let w = el.clientWidth; const ro = new ResizeObserver(() => { if (el.clientWidth !== w) { w = el.clientWidth; draw(el, el._o) } }); ro.observe(el); observers.set(el, ro) }
}
