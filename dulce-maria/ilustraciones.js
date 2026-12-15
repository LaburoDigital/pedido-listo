/* Dibujos propios de Dulce María (en lugar de fotos, que la demo no puede cargar). Sin texto adentro. */
{
const S = (w, h, body) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${body}</svg>`);
const CO = "#3b1e17", MI = "#7a4434", DK = "#2a140f", RA = "#d9547a", YU = "#f2c94c", OR = "#f28c38", MA = "#f6b73c", CR = "#fbefe6", PI = "#9cc46b";
const bombon = (x, y, r, k) => {
  const base = [MI, CO, "#5a2e22"][k % 3];
  const deco = [`<path d="M${x - r * .6} ${y}q${r * .3} -${r * .35} ${r * .6} 0t${r * .6} 0" stroke="${CR}" stroke-width="${r * .12}" fill="none" stroke-linecap="round"/>`,
    `<circle cx="${x}" cy="${y}" r="${r * .32}" fill="${RA}"/>`,
    `<path d="M${x - r * .5} ${y - r * .3}l${r} ${r * .6}M${x - r * .5} ${y + r * .1}l${r * .7} ${r * .4}" stroke="${YU}" stroke-width="${r * .1}" stroke-linecap="round"/>`][k % 3];
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${base}"/><circle cx="${x - r * .35}" cy="${y - r * .4}" r="${r * .18}" fill="#fff" opacity=".18"/>${deco}`; };
const gomita = (x, y, s, c) => `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${s * .18}" fill="${c}"/><g fill="#fff" opacity=".7"><circle cx="${x + s * .25}" cy="${y + s * .3}" r="${s * .05}"/><circle cx="${x + s * .6}" cy="${y + s * .2}" r="${s * .04}"/><circle cx="${x + s * .45}" cy="${y + s * .6}" r="${s * .05}"/><circle cx="${x + s * .78}" cy="${y + s * .7}" r="${s * .04}"/></g>`;
const nutcracker = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})" fill="${c}">
<rect x="-14" y="-96" width="28" height="30" rx="4"/><rect x="-18" y="-68" width="36" height="6" rx="3"/>
<circle cx="0" cy="-50" r="14"/><rect x="-16" y="-36" width="32" height="40" rx="6"/>
<rect x="-24" y="-34" width="8" height="30" rx="4"/><rect x="16" y="-34" width="8" height="30" rx="4"/>
<rect x="-14" y="4" width="12" height="34" rx="4"/><rect x="2" y="4" width="12" height="34" rx="4"/><rect x="-18" y="36" width="36" height="8" rx="3"/></g>`;

let cells = "";
const pos = [[150, 150], [250, 150], [350, 150], [150, 250], [250, 250], [350, 250]];
pos.forEach(([x, y], i) => { cells += `<rect x="${x - 44}" y="${y - 44}" width="88" height="88" rx="14" fill="${DK}"/>`;
  cells += i === 1 ? gomita(x - 30, y - 30, 60, YU) : i === 5 ? gomita(x - 30, y - 30, 60, RA) : bombon(x, y, 32, i); });
const hero = S(500, 400, `<rect width="500" height="400" fill="#2a140f"/>
<rect x="70" y="70" width="360" height="270" rx="22" fill="${RA}"/><rect x="88" y="88" width="324" height="234" rx="14" fill="${MI}"/>${cells}
<path d="M430 120c40-20 60 10 50 40" stroke="${YU}" stroke-width="14" fill="none" stroke-linecap="round"/>
<path d="M60 300c-40 20-50 60-20 80" stroke="${YU}" stroke-width="14" fill="none" stroke-linecap="round"/>
${nutcracker(462, 300, .9, MI)}`);

const casca = S(400, 300, `<rect width="400" height="300" fill="${RA}"/>
<circle cx="200" cy="150" r="118" fill="#e57d99"/>${nutcracker(150, 170, 1.35, CO)}${nutcracker(250, 170, 1.35, MI)}
<g fill="${YU}"><circle cx="150" cy="96" r="4"/><circle cx="250" cy="96" r="4"/></g>`);

const gomitas = S(400, 300, `<rect width="400" height="300" fill="${CR}"/>
${gomita(70, 70, 70, YU)}${gomita(165, 60, 70, RA)}${gomita(260, 75, 70, OR)}${gomita(115, 160, 70, MA)}${gomita(212, 165, 70, RA)}${gomita(300, 170, 60, YU)}`);

const nut = (x, c, dots) => `<rect x="${x}" y="80" width="110" height="150" rx="10" fill="${c}"/><rect x="${x}" y="80" width="110" height="14" rx="6" fill="#e9d9c0"/>${dots}`;
const nougat = S(400, 300, `<rect width="400" height="300" fill="${YU}"/>
${nut(80, "#fff8ee", `<g fill="${PI}"><circle cx="110" cy="130" r="8"/><circle cx="155" cy="160" r="7"/><circle cx="120" cy="200" r="8"/></g><g fill="#c9925a"><ellipse cx="150" cy="118" rx="10" ry="6"/><ellipse cx="105" cy="170" rx="10" ry="6"/><ellipse cx="160" cy="205" rx="10" ry="6"/></g>`)}
${nut(210, "#f6c1cf", `<g fill="${RA}"><circle cx="240" cy="125" r="7"/><circle cx="290" cy="150" r="7"/><circle cx="250" cy="195" r="7"/></g><g fill="${CO}"><rect x="275" y="112" width="9" height="6" rx="2"/><rect x="232" y="160" width="9" height="6" rx="2"/><rect x="285" y="200" width="9" height="6" rx="2"/></g>`)}`);

let mix = "";
[[120, 110], [200, 110], [280, 110], [120, 190], [200, 190], [280, 190]].forEach(([x, y], i) => {
  mix += i % 2 ? gomita(x - 28, y - 28, 56, [YU, RA, OR][i % 3]) : bombon(x, y, 30, 0); });
const cajaMix = S(400, 300, `<rect width="400" height="300" fill="${CO}"/><rect x="60" y="56" width="280" height="188" rx="14" fill="${CR}"/><rect x="72" y="68" width="256" height="164" rx="10" fill="#ead6c8"/>${mix}`);

const cajaMedida = S(400, 300, `<rect width="400" height="300" fill="${CR}"/>
<rect x="90" y="70" width="220" height="170" rx="12" fill="${RA}"/>
<g fill="#e57d99"><circle cx="125" cy="105" r="10"/><circle cx="205" cy="95" r="8"/><circle cx="280" cy="120" r="10"/><circle cx="140" cy="200" r="8"/><circle cx="270" cy="210" r="9"/></g>
<path d="M120 150l6 12 13 2-9 9 2 13-12-6-12 6 2-13-9-9 13-2z" fill="${YU}"/>
<rect x="188" y="70" width="24" height="170" fill="${YU}"/><rect x="90" y="143" width="220" height="24" fill="${YU}"/>
<path d="M200 145c-30-44-76-30-58-4s58 6 58 6c0 0 44 18 60-6s-30-36-60 4z" fill="#e0b22f"/>
<path d="M255 175l45 18-8 12-46-14z" fill="#fff"/><circle cx="294" cy="196" r="3" fill="${RA}"/>`);

const imgs = { "cascanueces": casca, "gomitas": gomitas, "nougat": nougat, "caja-gomitas-bombones": cajaMix };
window.CAJA_REGALO_IMG = cajaMedida;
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
