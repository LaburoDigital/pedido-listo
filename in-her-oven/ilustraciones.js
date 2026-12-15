/* Dibujos propios de In Her Oven (en lugar de fotos, que la demo no puede cargar). Sin texto adentro. */
{
const S = (w, h, body) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${body}</svg>`);
const CH = "#5a2e22", CHL = "#7a4232", PK = "#f7c4ce", PKD = "#e0607e", MT = "#7cc8ad", YL = "#ffd166", CR = "#fff6f2";
const sprinkles = (n, x0, y0, w, h, seed) => { let s = seed, o = ""; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280; const c = [CR, MT, YL, PKD];
  for (let i = 0; i < n; i++) { const x = x0 + r() * w, y = y0 + r() * h, a = r() * 180; o += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="14" height="5" rx="2.5" fill="${c[i % 4]}" transform="rotate(${a.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`; } return o; };
const pop = (cx, cy, r, coat, top, stick = 90) => `<rect x="${cx - 4}" y="${cy}" width="8" height="${stick}" rx="4" fill="#fff"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="${coat}"/><path d="M${cx - r * .9} ${cy - r * .25}q${r * .3} ${r * .3} ${r * .6} 0t${r * .6} 0t${r * .6} 0" stroke="${top}" stroke-width="${r * .14}" fill="none" stroke-linecap="round"/><circle cx="${cx - r * .35}" cy="${cy - r * .45}" r="${r * .16}" fill="#fff" opacity=".35"/>`;

const hero = S(500, 400, `<rect width="500" height="400" fill="${CR}"/>
<rect x="70" y="40" width="360" height="330" rx="46" fill="${MT}"/>
<rect x="70" y="40" width="360" height="78" rx="40" fill="#5fae93"/><rect x="70" y="90" width="360" height="28" fill="#5fae93"/>
<circle cx="125" cy="79" r="16" fill="${CR}"/><circle cx="175" cy="79" r="16" fill="${CR}"/><circle cx="225" cy="79" r="16" fill="${CR}"/>
<rect x="280" y="68" width="110" height="22" rx="11" fill="${CR}" opacity=".85"/>
<rect x="105" y="140" width="290" height="16" rx="8" fill="${CR}"/>
<rect x="105" y="172" width="290" height="168" rx="30" fill="#3a1c1d"/>
<rect x="121" y="188" width="258" height="136" rx="22" fill="#ffb347"/>
<rect x="121" y="188" width="258" height="136" rx="22" fill="#ffe08a" opacity=".55"/>
<rect x="140" y="296" width="220" height="10" rx="5" fill="#c97a2e"/>
${pop(180, 238, 26, CH, PK, 58)}${pop(250, 230, 28, PKD, CR, 66)}${pop(320, 238, 26, CHL, MT, 58)}
<rect x="105" y="352" width="290" height="14" rx="7" fill="#5fae93"/>
${sprinkles(14, 20, 10, 460, 30, 7)}`);

const paleta = S(400, 300, `<rect width="400" height="300" fill="${PK}"/>${sprinkles(16, 10, 10, 380, 280, 3)}
${pop(140, 120, 52, CH, PK, 150)}${pop(260, 110, 52, PKD, CR, 160)}`);

const cajaMini = S(400, 300, `<rect width="400" height="300" fill="${MT}"/>
<rect x="60" y="50" width="280" height="200" rx="18" fill="${CR}"/><rect x="74" y="64" width="252" height="172" rx="12" fill="#f3d9c7"/>
<path d="M200 64v172M74 150h252" stroke="${CR}" stroke-width="8"/>
<circle cx="137" cy="107" r="30" fill="${CH}"/><circle cx="263" cy="107" r="30" fill="${PKD}"/><circle cx="137" cy="193" r="30" fill="${CHL}"/><circle cx="263" cy="193" r="30" fill="#2f2f2f"/>
<path d="M116 100q10 8 20 0t20 0M242 100q10 8 20 0t20 0M116 186q10 8 20 0t20 0" stroke="${CR}" stroke-width="5" fill="none" stroke-linecap="round"/>
<circle cx="255" cy="187" r="4" fill="#fff"/><circle cx="270" cy="198" r="4" fill="#fff"/>
${sprinkles(6, 20, 10, 360, 30, 11)}`);

const cajaNoel = S(400, 300, `<rect width="400" height="300" fill="#e9a8b6"/>
<rect x="70" y="120" width="260" height="140" rx="14" fill="#d94b4b"/><rect x="60" y="96" width="280" height="44" rx="12" fill="#c23a3a"/>
<rect x="188" y="96" width="24" height="164" fill="${YL}"/>
<path d="M200 98c-30-40-70-30-56-6s56 8 56 8c0 0 42 16 56-8s-26-34-56 2z" fill="${YL}"/>
<rect x="276" y="40" width="7" height="70" rx="3.5" fill="#fff"/><circle cx="280" cy="52" r="24" fill="#f2c6a6"/>
<path d="M256 50q24-44 48 0z" fill="#d94b4b"/><circle cx="304" cy="30" r="7" fill="#fff"/><rect x="254" y="46" width="52" height="10" rx="5" fill="#fff"/>
<path d="M264 62q16 18 32 0" fill="#fff"/><circle cx="273" cy="56" r="2.4" fill="#3a1c1d"/><circle cx="287" cy="56" r="2.4" fill="#3a1c1d"/>
${sprinkles(8, 20, 260, 360, 30, 5)}`);

const star = (cx, cy, r, f) => { let p = ""; for (let i = 0; i < 10; i++) { const a = Math.PI / 5 * i - Math.PI / 2, rr = i % 2 ? r * .48 : r; p += `${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)} `; } return `<polygon points="${p}" fill="${f}" stroke="#e8c79a" stroke-width="6" stroke-linejoin="round"/>`; };
const cookies = S(400, 300, `<rect width="400" height="300" fill="${CR}"/>${sprinkles(10, 10, 10, 380, 280, 9)}
${star(120, 120, 62, "#fff")}<path d="M240 60l56 90h-30l40 66h-132l40-66h-30z" fill="${MT}" stroke="#e8c79a" stroke-width="6" stroke-linejoin="round"/>
<circle cx="245" cy="130" r="6" fill="${PKD}"/><circle cx="272" cy="168" r="6" fill="${YL}"/><circle cx="226" cy="186" r="6" fill="${PKD}"/>
<circle cx="150" cy="232" r="44" fill="#e8c79a"/><circle cx="150" cy="232" r="34" fill="#f5e0bd"/><circle cx="150" cy="232" r="14" fill="${CHL}"/>`);

const salchichon = S(400, 300, `<rect width="400" height="300" fill="${YL}"/>
<rect x="40" y="110" width="210" height="96" rx="48" fill="${CH}"/><ellipse cx="250" cy="158" rx="34" ry="48" fill="${CHL}"/>
<ellipse cx="320" cy="170" rx="34" ry="48" fill="${CHL}"/>
<g fill="#f5e0bd"><rect x="305" y="140" width="12" height="9" rx="2"/><rect x="325" y="160" width="10" height="12" rx="2"/><rect x="308" y="186" width="13" height="9" rx="2"/><rect x="236" y="135" width="12" height="9" rx="2"/><rect x="252" y="168" width="10" height="11" rx="2"/></g>
<path d="M60 112q40 18 80 0t80 0" stroke="#fff" stroke-width="7" fill="none" opacity=".5" stroke-linecap="round"/>`);

const imgs = { "paletas-trufa": paleta, "minipaletas-caja": cajaMini, "caja-papa-noel": cajaNoel, "cookies-sable": cookies, "torta-salchichon": salchichon };
try { APP_CONFIG.hero.image = hero; } catch (e) {}
try { PRODUCTS.forEach(p => { if (imgs[p.id]) p.image = imgs[p.id]; }); } catch (e) {}
}
/* Solo para la demo: muestra el mensaje en vez de abrir WhatsApp y reemplaza los alert que el visor bloquea. */
window.alert = function (msg) {
  let t = document.getElementById("toast");
  if (!t) { t = document.createElement("div"); t.id = "toast"; t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
  t.textContent = String(msg); t.hidden = false;
  clearTimeout(window.__toastT); window.__toastT = setTimeout(() => { t.hidden = true; }, 3200);
};
window.open = function (url) {
  const txt = decodeURIComponent((String(url).split("?text=")[1] || ""));
  let d = document.getElementById("pvw");
  if (!d) {
    d = document.createElement("div"); d.id = "pvw";
    d.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;z-index:9999;padding:16px";
    document.body.appendChild(d);
  }
  d.innerHTML = '<div style="background:#fff;color:#111;max-width:440px;width:100%;max-height:90vh;overflow:auto;border-radius:16px;padding:18px;font:15px/1.5 system-ui,sans-serif"><strong>Este mensaje le llegaría al comercio por WhatsApp</strong><pre style="white-space:pre-wrap;font:14px/1.45 system-ui,sans-serif;background:#e7f7e3;padding:12px;border-radius:10px;margin:12px 0"></pre><p style="font-size:13px;color:#555;margin:0 0 12px">En la demo el número es de relleno, así que no se manda a nadie.</p><button id="pvwc" style="min-height:44px;padding:0 16px;margin-right:8px;border-radius:999px;border:1px solid #ccc;background:#fff">Copiar</button><button id="pvwx" style="min-height:44px;padding:0 16px;border-radius:999px;border:0;background:#111;color:#fff">Cerrar</button></div>';
  d.querySelector("pre").textContent = txt; d.style.display = "flex";
  d.querySelector("#pvwx").onclick = () => { d.style.display = "none"; };
  d.querySelector("#pvwc").onclick = () => { try { navigator.clipboard.writeText(txt).catch(() => {}); } catch (e) {} };
  return null;
};
