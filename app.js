const $ = (s) => document.querySelector(s);
const rs = (n) => "Rs " + n.toLocaleString("en-US");
// Product text is typed on the admin page, so it is made safe before it goes into the page
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// A product on sale has "was", the higher price before. The % is rounded down so it never promises too much.
const off = (p) => (p.was > p.price ? Math.floor((p.was - p.price) * 100 / p.was) : 0);
const priceTag = (p) => rs(p.price) + (p.was > p.price ? ` <s><span class="sr">was </span>${rs(p.was)}</s>` : "");
const offTag = (p) => (off(p) ? `<span class="sale">${off(p)}% off</span>` : "");
// Counts visits, product views and WhatsApp taps for the Analytics page
const seen = (what, id) => { fetch("api/seen", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ what, id }) }).catch(() => {}); };
try { if (!sessionStorage.visited) { sessionStorage.visited = 1; seen("visit"); } } catch {}

// Drawings that stand in for product photos
const lens = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#g-metal)"/><circle cx="${x}" cy="${y}" r="${r * 0.82}" fill="url(#g-lens)"/><circle cx="${x - r * 0.25}" cy="${y - r * 0.3}" r="${r * 0.14}" fill="#fff" opacity=".7"/>`;
const svg = (box, inner, cls = "") => `<svg viewBox="${box}" class="${cls}" aria-hidden="true">${inner}</svg>`;

const CABLE = "M110 112V250C110 372 290 372 290 250V190C290 92 180 110 180 200S262 300 262 236";
const ART = {
  case: (tint = "#ffffff") => svg("0 0 320 660", `
    <rect x="17" y="17" width="286" height="626" rx="48" fill="url(#g-body)"/>
    <rect x="17" y="17" width="286" height="626" rx="48" fill="${tint}" opacity=".5"/>
    <rect x="3" y="3" width="314" height="654" rx="60" fill="${tint}" fill-opacity=".24" stroke="url(#g-rim)" stroke-width="5"/>
    <rect x="13" y="13" width="294" height="634" rx="51" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="4"/>
    <rect x="18" y="18" width="284" height="624" rx="47" fill="none" stroke="#6d747d" stroke-opacity=".4" stroke-width="1.5"/>
    <path d="M64 18H210L18 420V66Q18 18 64 18Z" fill="url(#g-shine)" opacity=".75"/>
    <path d="M302 330V594Q302 642 254 642H150Z" fill="#fff" opacity=".16"/>
    <rect x="30" y="30" width="146" height="154" rx="42" fill="#fff" fill-opacity=".42" stroke="url(#g-rim)" stroke-width="5"/>
    ${lens(72, 73, 29)}${lens(72, 141, 29)}${lens(134, 107, 29)}
    <circle cx="134" cy="58" r="8" fill="#fff" stroke="#b8bdc4"/>
    <rect x="-1" y="170" width="6" height="58" rx="3" fill="#b7bcc3"/><rect x="315" y="190" width="6" height="84" rx="3" fill="#8f959d"/>`, "tall"),
  // An empty clear case: whatever is behind it shows through
  clear: () => svg("0 0 320 660", `
    <path fill-rule="evenodd" d="M63 3H257Q317 3 317 63V597Q317 657 257 657H63Q3 657 3 597V63Q3 3 63 3ZM72 30Q30 30 30 72V142Q30 184 72 184H134Q176 184 176 142V72Q176 30 134 30Z" fill="#fff" fill-opacity=".3"/>
    <rect x="3" y="3" width="314" height="654" rx="60" fill="none" stroke="url(#g-rim)" stroke-width="6"/>
    <rect x="12" y="12" width="296" height="636" rx="52" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="7"/>
    <rect x="19" y="19" width="282" height="622" rx="46" fill="none" stroke="#6d747d" stroke-opacity=".45" stroke-width="1.5"/>
    <path d="M210 19H256Q300 19 300 64V150L70 640H64Q20 640 20 596V440Z" fill="#fff" opacity=".3"/>
    <rect x="30" y="30" width="146" height="154" rx="42" fill="none" stroke="url(#g-rim)" stroke-width="8"/>
    <rect x="36" y="36" width="134" height="142" rx="37" fill="none" stroke="#59606a" stroke-opacity=".5" stroke-width="1.5"/>
    <rect x="-1" y="170" width="7" height="58" rx="3" fill="#b7bcc3"/><rect x="314" y="190" width="7" height="84" rx="3" fill="#8f959d"/>`, "tall"),
  protector: () => svg("0 0 320 660", `
    <rect x="62" y="34" width="250" height="600" rx="42" fill="#cfd4da" fill-opacity=".45" stroke="#a4abb3" stroke-width="3"/>
    <rect x="8" y="14" width="250" height="600" rx="42" fill="#fff" fill-opacity=".55" stroke="url(#g-rim)" stroke-width="5"/>
    <path d="M50 18H180L12 370V58Q12 18 50 18Z" fill="url(#g-shine)"/>
    <path d="M254 250V350L130 610H84Z" fill="#fff" opacity=".6"/>
    <rect x="100" y="34" width="66" height="18" rx="9" fill="#a9b0b8" opacity=".75"/>`, "tall"),
  charger: () => svg("0 0 400 400", `
    <rect x="138" y="24" width="24" height="90" rx="7" fill="url(#g-metal)"/><rect x="238" y="24" width="24" height="90" rx="7" fill="url(#g-metal)"/>
    <rect x="72" y="98" width="256" height="278" rx="52" fill="url(#g-side)" stroke="#fff" stroke-width="3"/>
    <path d="M73 158H327" stroke="#a8aeb5" stroke-width="2.5"/><path d="M73 161H327" stroke="#fff" stroke-width="2"/>
    <rect x="156" y="282" width="88" height="32" rx="16" fill="#8f959d"/><rect x="161" y="287" width="78" height="22" rx="11" fill="#24282e"/><rect x="176" y="295" width="48" height="6" rx="3" fill="#969ca4"/>`),
  cable: () => svg("0 0 400 400", `
    <path d="${CABLE}" transform="translate(5 7)" fill="none" stroke="#b5bac1" stroke-width="18" stroke-linecap="round"/>
    <path d="${CABLE}" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round"/>
    <rect x="96" y="10" width="28" height="36" rx="7" fill="url(#g-metal)"/><rect x="86" y="40" width="48" height="82" rx="13" fill="url(#g-side)"/>
    <rect x="248" y="152" width="28" height="34" rx="7" fill="url(#g-metal)"/><rect x="238" y="180" width="48" height="76" rx="13" fill="url(#g-side)"/>`),
  earbuds: () => svg("0 0 400 400", `
    <g transform="rotate(-10 130 110)"><rect x="112" y="84" width="34" height="118" rx="17" fill="url(#g-side)"/><ellipse cx="124" cy="84" rx="46" ry="40" fill="url(#g-body)"/><ellipse cx="96" cy="88" rx="14" ry="22" fill="#59606a"/></g>
    <g transform="rotate(10 270 110)"><rect x="254" y="84" width="34" height="118" rx="17" fill="url(#g-side)"/><ellipse cx="276" cy="84" rx="46" ry="40" fill="url(#g-body)"/><ellipse cx="304" cy="88" rx="14" ry="22" fill="#59606a"/></g>
    <rect x="66" y="184" width="268" height="196" rx="82" fill="url(#g-side)" stroke="#fff" stroke-width="3"/>
    <path d="M68 252H332" stroke="#a1a7af" stroke-width="3"/><circle cx="200" cy="288" r="5" fill="#0b7a43"/>`),
  powerbank: () => svg("0 0 320 660", `
    <rect x="20" y="40" width="280" height="580" rx="54" fill="url(#g-side)" stroke="#fff" stroke-width="4"/>
    <rect x="122" y="50" width="76" height="22" rx="11" fill="#343940"/>
    ${[0, 1, 2, 3].map((i) => `<circle cx="${124 + i * 24}" cy="118" r="5" fill="${i < 3 ? "#343940" : "#b5bac1"}"/>`).join("")}
    <rect x="292" y="140" width="11" height="60" rx="5" fill="#969ca4"/>`, "tall"),
};
// .webp and .png photos are cut out on a transparent background; .jpg photos fill the tile
const picture = (p) => (p.photo ? `<img src="${p.photo}" alt="" loading="lazy" class="${/\.(webp|png)$/.test(p.photo) ? "cutout" : ""}">` : ART[p.art]?.(p.tint) || `<img src="photos/logo-large.webp" alt="" loading="lazy" class="cutout no-photo">`);

// The gold star for genuine Apple products
const genuineStar = '<svg class="gold" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.8l2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8z" fill="currentColor"/></svg>';

const find = (id) => PRODUCTS.find((p) => p.id === id);

// The menu turns to glass once the page scrolls
const onScroll = () => $("#nav").classList.toggle("glass", scrollY > 40);
addEventListener("scroll", onScroll, { passive: true });
onScroll();

// The home page replaces this, to stop its slides while a window is open
let runHero = () => {};

// Shop
// The preview shows every category. The open shop shows only those that have products
const TYPES = { all: "All", ...Object.fromEntries(Object.entries(CATEGORIES).filter(([k]) => SHOP.preview || PRODUCTS.some((p) => p.type === k)).map(([k, c]) => [k, c.name])) };
const state = { product: null, qty: 1 };
const options = (list, first) => `<option value="">${first}</option>` + list.map((x) => `<option>${esc(x)}</option>`).join("");

// Search by product, type or phone model. "redmi case" finds cases that fit a Redmi.
const search = $("#search");
function match(p, words) {
  const about = `${p.name} ${p.note} ${TYPES[p.type]} ${p.kind}`.toLowerCase();
  const has = (text) => words.every((w) => text.includes(w));
  if (has(about)) return { p, phone: "" };
  const phones = (p.fits === "all" ? PHONES : p.fits).filter((x) => has(`${about} ${x.toLowerCase()}`));
  return phones.length ? { p, phone: phones.length === 1 ? phones[0] : "" } : null;
}
function showResults() {
  const typed = $("#q").value.trim();
  const words = typed.toLowerCase().split(/\s+/).filter(Boolean);
  const found = PRODUCTS.map((p) => match(p, words)).filter(Boolean);
  $("#search-note").textContent = !typed ? "" : found.length ? `${found.length} ${found.length === 1 ? "product" : "products"}` : `Nothing matches "${typed}", try a product like "case", or your phone model`;
  $("#results").innerHTML = found.map(({ p, phone }) => `<li><button type="button" class="result" data-found="${p.id}" data-phone="${esc(phone)}"${p.soldOut ? " disabled" : ""}><span class="thumb">${picture(p)}</span><span><strong>${esc(p.name)}</strong><small>${esc(phone && p.fits !== "all" ? `Fits ${phone}` : p.note)}</small></span><span>${p.soldOut ? "Sold out" : priceTag(p)}</span></button></li>`).join("");
}
$("#open-search").addEventListener("click", () => { $("#q").value = ""; showResults(); search.showModal(); $("#q").focus(); runHero(); });
$("#close-search").addEventListener("click", () => search.close());
$("#q").addEventListener("input", showResults);
$("#results").addEventListener("click", (e) => {
  const b = e.target.closest("[data-found]");
  if (!b) return;
  search.close();
  openSheet(b.dataset.found, b.dataset.phone);
});
search.addEventListener("click", (e) => { if (e.target === search) search.close(); });
search.addEventListener("close", () => runHero());

// Order sheet
const sheet = $("#sheet");
function updateTotal() {
  $("#qty").textContent = state.qty;
  $("#total").textContent = rs(state.product.price * state.qty);
}
function openSheet(id, phone = "") {
  const p = find(id);
  if (!p || p.soldOut) return;
  state.product = p;
  state.qty = 1;
  const needsPhone = p.fits !== "all";
  $("#sheet-name").textContent = p.name;
  $("#sheet-note").textContent = p.note;
  $("#sheet-price").innerHTML = p.was > p.price ? `${priceTag(p)} ${offTag(p)}` : "";
  const shots = [p.photo, ...(p.more || [])];
  $("#sheet-art").innerHTML = shots.length < 2 ? picture(p) : `<div class="shots" tabindex="0" role="group" aria-label="${shots.length} photos">${shots.map((photo) => `<div>${picture({ ...p, photo })}</div>`).join("")}</div><div class="shot-dots">${shots.map((_, i) => `<button type="button" data-shot="${i}" aria-label="Photo ${i + 1} of ${shots.length}" aria-current="${!i}"></button>`).join("")}</div>`;
  seen("look", p.id);
  $("#sheet-phone-field").hidden = !needsPhone;
  $("#sheet-phone").required = needsPhone;
  $("#sheet-phone").innerHTML = needsPhone ? options(p.fits, "Choose your phone") : "";
  if (needsPhone && phone) $("#sheet-phone").value = phone;
  updateTotal();
  sheet.showModal();
  runHero();
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-order]");
  if (b) openSheet(b.dataset.order);
});
$(".stepper").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (b) { state.qty = Math.min(20, Math.max(1, state.qty + Number(b.dataset.step))); updateTotal(); }
});
// More than one photo: swipe on a phone, or press the dots
$("#sheet-art").addEventListener("click", (e) => { const b = e.target.closest("[data-shot]"), box = $(".shots"); if (b) box.scrollTo({ left: b.dataset.shot * box.clientWidth, behavior: calm.matches ? "auto" : "smooth" }); });
$("#sheet-art").addEventListener("scroll", (e) => { const at = Math.round(e.target.scrollLeft / e.target.clientWidth); document.querySelectorAll("[data-shot]").forEach((b, i) => b.setAttribute("aria-current", i === at)); }, true);
$(".close").addEventListener("click", () => sheet.close());
sheet.addEventListener("click", (e) => { if (e.target === sheet) sheet.close(); });

function orderLink() {
  const p = state.product;
  const phone = $("#sheet-phone").value;
  const message = [
    "Hello Snapfone, I want to order:",
    "",
    `${state.qty} x ${p.name}`,
    ...(phone ? [`Phone: ${phone}`] : []),
    `Price: ${rs(p.price * state.qty)} plus delivery`,
    "",
    "Name:",
    "City:",
    "Address:",
    "",
    "Payment: cash on delivery",
  ].join("\n");
  return `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(message)}`;
}
$("#order-form").addEventListener("submit", (e) => {
  e.preventDefault();
  seen("order", state.product.id);
  window.open(orderLink(), "_blank", "noopener");
});

// Reviews. Samples only ever show in preview, so they cannot go live by accident
// Reviews from customers come first, once the owner has chosen to show them.
const reviews = [...(typeof SENT_REVIEWS === "undefined" ? [] : SENT_REVIEWS), ...REVIEWS.filter((r) => SHOP.preview || !r.sample)];
const STAR = "M10 1.8l2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8z";
// fill runs from 0 (grey) to 1 (gold); 0.7 colours the left 70% of the star
const star = (fill) => `<svg viewBox="0 0 20 20" aria-hidden="true"><path class="off" d="${STAR}"/>${fill > 0 ? `<path d="${STAR}" style="clip-path: inset(0 ${Math.round((1 - fill) * 100)}% 0 0)"/>` : ""}</svg>`;
const stars = (n) => `<div class="stars" role="img" aria-label="${n} out of 5 stars">${[1, 2, 3, 4, 5].map((i) => star(Math.min(1, Math.max(0, n - i + 1)))).join("")}</div>`;
const reviewCard = (r) => `<li>${stars(r.stars)}<blockquote>${esc(r.text)}</blockquote><p><strong>${esc(r.name)}</strong>${r.city ? `, ${esc(r.city)}` : ""}<span>${esc(r.product || CATEGORIES[r.type]?.name || "")}</span></p></li>`;

// Liquid glass
const calm = matchMedia("(prefers-reduced-motion: reduce)");
// Chrome, Edge and Android can bend what is behind the glass; other browsers show the same drop without the bend
const bends = !!navigator.userAgentData?.brands.some((b) => b.brand === "Chromium");
let lensCount = 0;
function makeLens() {
  const id = `lens-${++lensCount}`;
  $(".defs defs").insertAdjacentHTML("beforeend", `<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feImage x="0" y="0" preserveAspectRatio="none" result="map"/><feDisplacementMap in="SourceGraphic" in2="map" scale="22" xChannelSelector="R" yChannelSelector="G"/></filter>`);
  const image = $(`#${id} feImage`);
  return { css: `url(#${id})`, size(w, h, rim) {
    const cv = Object.assign(document.createElement("canvas"), { width: w, height: h }), g = cv.getContext("2d"), px = g.createImageData(w, h), r = h / 2;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const cx = Math.min(Math.max(x + .5, r), w - r), dx = x + .5 - cx, dy = y + .5 - r, d = Math.hypot(dx, dy) || 1;
      const k = Math.max(0, 1 - (r - d) / rim) ** 2, i = (y * w + x) * 4;
      px.data.set([128 - (dx / d) * k * 127, 128 - (dy / d) * k * 127, 128, 255], i);
    }
    g.putImageData(px, 0, 0);
    $(`#${id} feDisplacementMap`).setAttribute("scale", rim * 2);
    image.setAttribute("href", cv.toDataURL()); image.setAttribute("width", w); image.setAttribute("height", h);
  } };
}
// The front edge of the drop runs ahead of the back edge, so it stretches, then settles
function liquid(box, resting) {
  const drop = Object.assign(document.createElement("span"), { className: "drop" });
  drop.setAttribute("aria-hidden", "true");
  box.append(drop);
  const lens = bends ? makeLens() : null;
  if (lens) drop.style.backdropFilter = lens.css;
  const edge = { l: 0, r: 0, vl: 0, vr: 0 }, to = { l: 0, r: 0 };
  let frame = 0, last = 0, hover = null, item = null;
  const draw = () => {
    const speed = Math.min(1, Math.abs(edge.vl + edge.vr) / 2600);
    drop.style.width = `${Math.max(20, edge.r - edge.l)}px`;
    drop.style.transform = `translateX(${edge.l}px) scaleY(${1 - speed * .16})`;
  };
  const step = (now) => {
    const dt = Math.min(.032, (now - last) / 1000 || .016); last = now;
    const right = to.l + to.r > edge.l + edge.r;
    for (let n = 0; n < 4; n++) for (const [p, v, lead] of [["l", "vl", !right], ["r", "vr", right]]) {
      edge[v] += ((to[p] - edge[p]) * (lead ? 480 : 120) - edge[v] * (lead ? 31 : 18)) * dt / 4;
      edge[p] += edge[v] * dt / 4;
    }
    const done = Math.abs(to.l - edge.l) + Math.abs(to.r - edge.r) < .3 && Math.abs(edge.vl) + Math.abs(edge.vr) < 4;
    if (done) Object.assign(edge, to, { vl: 0, vr: 0 });
    draw();
    frame = done ? 0 : requestAnimationFrame(step);
  };
  const update = (jump) => {
    const next = hover || resting();
    const wasHidden = !item;
    item = next;
    drop.classList.toggle("show", !!next);
    if (!next) return;
    const w = Math.round(next.offsetWidth), h = Math.round(next.offsetHeight);
    to.l = next.offsetLeft; to.r = to.l + w;
    drop.style.top = `${next.offsetTop}px`; drop.style.height = `${h}px`;
    // keep the bend inside the label's padding, or the edge would show a copy of the letters
    if (lens && w && h) {
      const css = getComputedStyle(next);
      lens.size(w, h, Math.max(2, Math.min(11, (parseFloat(css.paddingLeft) || 12) - 3, (h - parseFloat(css.fontSize)) / 2 - 2)));
    }
    if (jump === true || wasHidden || calm.matches) { cancelAnimationFrame(frame); frame = 0; Object.assign(edge, to, { vl: 0, vr: 0 }); draw(); }
    else if (!frame) { last = performance.now(); frame = requestAnimationFrame(step); }
  };
  const over = (e) => { const b = e.target.closest("a, button"); if (b && b !== hover) { hover = b; update(); } };
  box.addEventListener("pointerover", (e) => { if (e.pointerType === "mouse") over(e); });
  box.addEventListener("pointerleave", () => { if (hover) { hover = null; update(); } });
  new ResizeObserver(() => update(true)).observe(box);
  document.fonts.ready.then(() => update(true));
  return () => { if (resting() !== item && !hover) update(); };
}
// The shine on a glass button follows the pointer
document.addEventListener("pointermove", (e) => {
  const b = e.target.closest?.(".soft");
  if (!b) return;
  const r = b.getBoundingClientRect();
  b.style.setProperty("--x", `${e.clientX - r.left}px`);
  b.style.setProperty("--y", `${e.clientY - r.top}px`);
});

// Footer
$("#foot-types").insertAdjacentHTML("beforeend", Object.entries(TYPES).slice(1).map(([k, v]) => `<a href="shop.html?type=${k}">${v}</a>`).join(""));
for (const a of document.querySelectorAll("[data-wa]")) Object.assign(a, { href: `https://wa.me/${SHOP.whatsapp}`, target: "_blank", rel: "noopener" });
$("#year").textContent = new Date().getFullYear();
const social = [["Instagram", SHOP.instagram], ["TikTok", SHOP.tiktok]].filter(([, link]) => link || SHOP.preview);
$("#follow").insertAdjacentHTML("beforeend", social.map(([name, link]) => (link ? `<a href="${link}" target="_blank" rel="noopener">${name}</a>` : `<span>${name}</span>`)).join(""));
$("#follow").hidden = !social.length;
$("#foot-reviews").hidden = !reviews.length;
