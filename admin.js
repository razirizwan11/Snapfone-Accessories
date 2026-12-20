const $ = (s) => document.querySelector(s);
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const rs = (n) => "Rs " + n.toLocaleString("en-US");
let products = [], lists = null;
let editing = null, shots = [], chosen = new Set(), dirty = false;

async function ask(method, path, body) {
  const raw = body instanceof Blob;
  let res;
  try { res = await fetch("/api/" + path, { method, body: raw ? body : body && JSON.stringify(body), headers: body && !raw ? { "Content-Type": "application/json" } : {} }); }
  catch { throw Error("No connection, check your internet, then try again"); }
  const data = await res.json().catch(() => ({}));
  if (res.ok) return data;
  if (res.status === 401 && path !== "login") { show("login"); throw Error("Please log in again"); }
  throw Error(data.error || (res.status === 413 ? "That photo is too big" : "Something went wrong, try again"));
}
function show(id) {
  for (const m of document.querySelectorAll("main")) m.hidden = m.id !== id;
  $("#side").hidden = id === "login";
  for (const b of document.querySelectorAll("#side [data-go]")) b.setAttribute("aria-current", b.dataset.go === id && !(id === "edit" && editing) ? "page" : "false");
  scrollTo(0, 0);
}
// Turns a button off while its work runs, so a double tap cannot publish twice
async function busy(button, words, work) {
  const before = button.textContent;
  button.disabled = true; if (words) button.textContent = words;
  try { return await work(); } finally { button.disabled = false; if (words) button.textContent = before; }
}
const image = (src) => `<img src="${esc(src)}" alt="" class="${/\.(webp|png)$/.test(src) ? "cutout" : ""}">`;

// Log in
$("#login-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const problem = $("#login .problem"); problem.textContent = "";
  busy($("#login-form button"), "Logging in", async () => {
    await ask("POST", "login", { password: $("#password").value });
    $("#password").value = "";
    await load();
  }).catch((err) => { problem.textContent = err.message; });
});
$("#logout").addEventListener("click", async () => { try { await ask("POST", "logout"); show("login"); } catch (err) { tell(err.message); } });

// List
async function load() { ({ products, lists } = await ask("GET", "products")); rows(); show("list"); fetchReviews().catch(() => {}); }
const stay = () => dirty && !confirm("Leave without saving?");
$("#side nav").addEventListener("click", (e) => {
  const to = e.target.closest("button")?.dataset.go;
  if (!to || stay()) return;
  dirty = false; tell("");
  if (to === "edit") open(null); else if (to === "numbers") numbers(); else if (to === "said") { show("said"); sayTold(""); fetchReviews().catch((err) => sayTold(err.message)); } else { rows(); show("list"); }
});
const tell = (text) => { $("#told").textContent = text; };
function rows() {
  const q = $("#find").value.trim().toLowerCase();
  const found = products.filter((p) => `${p.name} ${p.note} ${p.kind} ${lists.categories[p.type].name}`.toLowerCase().includes(q));
  $("#rows").innerHTML = found.map((p) => `<li class="${p.soldOut ? "off" : ""}"><button type="button" class="open" data-edit="${p.id}"><span class="thumb-a">${p.photo ? image(p.photo) : "No photo"}</span><span><strong>${esc(p.name)}</strong><small>${rs(p.price)}${p.was ? ` <s>${rs(p.was)}</s> ${cut(p.was, p.price)}% off` : ""}, ${esc(p.kind)}${p.genuine ? ", genuine Apple" : ""}${p.hot ? ", hot" : ""}</small></span></button><button type="button" class="stock" role="switch" aria-checked="${!p.soldOut}" aria-label="${esc(p.name)} in stock" data-stock="${p.id}"><i></i><span>${p.soldOut ? "Sold out" : "In stock"}</span></button></li>`).join("")
    || `<li><p>${products.length ? "No product matches that" : "No products yet, add your first one"}</p></li>`;
}
$("#find").addEventListener("input", rows);
$("#rows").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.edit) return open(products.find((p) => p.id === b.dataset.edit));
  const p = products.find((x) => x.id === b.dataset.stock);
  busy(b, "", async () => {
    const { product } = await ask("PUT", "products/" + p.id, { ...p, soldOut: !p.soldOut });
    products = products.map((x) => (x.id === product.id ? product : x));
    tell(product.soldOut ? `${product.name} is marked sold out` : `${product.name} is back in stock`);
  }).catch((err) => tell(err.message)).finally(() => lists && rows());
});

// Form
function phoneChips() {
  const all = [...new Set([...lists.phones, ...products.flatMap((p) => (p.fits === "all" ? [] : p.fits)), ...chosen])];
  $("#phones").innerHTML = all.map((x) => `<label><input type="checkbox" value="${esc(x)}"${chosen.has(x) ? " checked" : ""}><span>${esc(x)}</span></label>`).join("");
}
const cut = (was, now) => Math.floor((was - now) * 100 / was); // the same sum as the shop
const rupees = (id) => Number($(id).value.replace(/^\s*rs\.?\s*/i, "").replace(/[,\s]/g, ""));
function sale() {
  const was = rupees("#price"), now = rupees("#new-price");
  $("#sale").innerHTML = !$("#new-price").value.trim() ? "" : now > 0 && now < was ? `The shop shows <b>${rs(now)}</b> <s>${rs(was)}</s>${cut(was, now) ? ` and <b>${cut(was, now)}% off</b>` : ""}` : "The new price must be lower than the price";
}
for (const id of ["#price", "#new-price"]) $(id).addEventListener("input", sale);
// Up to three photos. The first is the main one.
function showShots() {
  $("#shots").innerHTML = shots.map((x, i) => `<div class="shot">${x.blob ? `<img src="${x.src}" alt="" class="${x.blob.type === "image/jpeg" ? "" : "cutout"}">` : image(x.src)}<button type="button" class="shot-off" data-off="${i}" aria-label="Remove photo ${i + 1}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15"/></svg></button>${i ? `<button type="button" class="shot-main" data-main="${i}">Make main</button>` : ""}</div>`).join("")
    + (shots.length < 3 ? `<button type="button" class="shot add" id="add-photo"><span>${shots.length ? "Add another" : "Add a photo"}<small>${shots.length ? `${3 - shots.length} left` : "Camera or gallery"}</small></span></button>` : "");
}
$("#shots").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.id === "add-photo") return $("#photo").click();
  const [x] = shots.splice(Number(b.dataset.off ?? b.dataset.main), 1);
  if (b.dataset.main) shots.unshift(x); else if (x.blob) URL.revokeObjectURL(x.src);
  dirty = true; showShots();
});
function open(p) {
  editing = p; shots = p ? [p.photo, ...(p.more || [])].filter(Boolean).map((src) => ({ src })) : []; chosen = new Set(p && p.fits !== "all" ? p.fits : []);
  $("#form").reset(); $("#form-problem").textContent = ""; tell("");
  $("#form-title").textContent = p ? "Edit product" : "Add product";
  $("#save").textContent = p ? "Save changes" : "Publish";
  $("#remove").hidden = !p;
  // Every category in one list, under its group heading
  $("#kind").innerHTML = `<option value="">Choose a category</option>` + Object.entries(lists.categories).map(([k, c]) => `<optgroup label="${esc(c.name)}">${c.kinds.map((x) => `<option value="${k}|${esc(x)}">${esc(x)}</option>`).join("")}</optgroup>`).join("");
  if (p) { $("#name").value = p.name; $("#note").value = p.note; $("#price").value = p.was || p.price; $("#new-price").value = p.was ? p.price : ""; $("#genuine").checked = !!p.genuine; $("#kind").value = `${p.type}|${p.kind}`; $("#hot").checked = !!p.hot; $("#sold-out").checked = !!p.soldOut; }
  $(`[name=fits][value=${chosen.size ? "some" : "all"}]`).checked = true;
  $("#phones-box").hidden = !chosen.size;
  phoneChips(); showShots(); sale();
  dirty = false; show("edit");
}
$("#form").addEventListener("input", () => { dirty = true; });
$("#back").addEventListener("click", () => { if (!stay()) { dirty = false; rows(); show("list"); } });
addEventListener("beforeunload", (e) => { if (dirty) e.preventDefault(); });
for (const r of document.querySelectorAll("[name=fits]")) r.addEventListener("change", () => { $("#phones-box").hidden = r.value === "all"; });
$("#phones").addEventListener("change", (e) => { e.target.checked ? chosen.add(e.target.value) : chosen.delete(e.target.value); });
function addPhone() {
  const typed = $("#new-phone").value.replace(/\s+/g, " ").trim(); if (!typed) return;
  const same = [...document.querySelectorAll("#phones input")].find((i) => i.value.toLowerCase() === typed.toLowerCase());
  chosen.add(same ? same.value : typed); $("#new-phone").value = ""; dirty = true; phoneChips();
}
$("#add-phone").addEventListener("click", addPhone);
$("#new-phone").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); addPhone(); } });

// Phone photos are large, so make them smaller before sending. A see-through background is kept.
async function shrink(file) {
  const url = URL.createObjectURL(file), img = new Image();
  try { img.src = url; await img.decode(); } catch { throw Error("This photo could not be opened, try a JPG photo or a screenshot of it"); } finally { URL.revokeObjectURL(url); }
  const scale = Math.min(1, 1400 / Math.max(img.naturalWidth, img.naturalHeight));
  const cv = Object.assign(document.createElement("canvas"), { width: Math.max(1, Math.round(img.naturalWidth * scale)), height: Math.max(1, Math.round(img.naturalHeight * scale)) });
  const g = cv.getContext("2d"); g.drawImage(img, 0, 0, cv.width, cv.height);
  const clear = [[0, 0], [cv.width - 1, 0], [0, cv.height - 1], [cv.width - 1, cv.height - 1]].some(([x, y]) => g.getImageData(x, y, 1, 1).data[3] < 128);
  if (!clear) { g.globalCompositeOperation = "destination-over"; g.fillStyle = "#fff"; g.fillRect(0, 0, cv.width, cv.height); }
  const out = await new Promise((done) => cv.toBlob(done, clear ? "image/webp" : "image/jpeg", .86));
  if (!out) throw Error("This photo could not be opened, try another one");
  return out;
}
$("#photo").addEventListener("change", async (e) => {
  const files = [...e.target.files], room = 3 - shots.length; e.target.value = ""; if (!files.length) return;
  const problem = $("#form-problem"), list = shots; problem.textContent = "";
  try {
    for (const file of files.slice(0, room)) {
      const blob = await shrink(file);
      if (shots !== list) return; // another product was opened meanwhile
      if (shots.length < 3) shots.push({ src: URL.createObjectURL(blob), blob });
      dirty = true; showShots();
    }
    if (files.length > room) throw Error("A product can have three photos at most, so the rest were left out");
  } catch (err) { problem.textContent = err.message; problem.scrollIntoView({ block: "center" }); }
});

$("#form").addEventListener("submit", (e) => {
  e.preventDefault();
  const problem = $("#form-problem"); problem.textContent = "";
  const stop = (text, field) => { problem.textContent = text; $(field)?.focus(); };
  const full = rupees("#price"), onSale = !!$("#new-price").value.trim(), price = onSale ? rupees("#new-price") : full;
  const some = $("[name=fits]:checked").value === "some";
  if (!$("#name").value.trim()) return stop("Add a product name", "#name");
  if (!Number.isInteger(full) || full < 1) return stop("Add a price in whole rupees, like 2500", "#price");
  if (!Number.isInteger(price) || price < 1) return stop("Add the new price in whole rupees, or leave it empty", "#new-price");
  if (onSale && price >= full) return stop("The new price must be lower than the price", "#new-price");
  if (!$("#kind").value) return stop("Choose a category", "#kind");
  const [type, kind] = $("#kind").value.split("|");
  if (some && $("#new-phone").value.trim()) addPhone(); // typed but not added yet
  if (some && !chosen.size) return stop("Choose at least one phone, or pick Any phone", "#new-phone");
  busy($("#save"), editing ? "Saving" : "Publishing", async () => {
    for (const x of shots) if (x.blob) { const { photo } = await ask("POST", "photos", x.blob); URL.revokeObjectURL(x.src); x.src = photo; delete x.blob; }
    const [photo = "", ...more] = shots.map((x) => x.src);
    const data = { name: $("#name").value, note: $("#note").value, price, was: onSale ? full : null, type, kind, fits: some ? [...chosen] : "all", photo, more, genuine: $("#genuine").checked, hot: $("#hot").checked, soldOut: $("#sold-out").checked };
    const was = editing;
    const { product } = await ask(was ? "PUT" : "POST", was ? "products/" + was.id : "products", data);
    products = was ? products.map((x) => (x.id === product.id ? product : x)) : [product, ...products];
    dirty = false; $("#find").value = ""; rows(); show("list");
    tell(was ? `${product.name} is saved` : `${product.name} is now in the shop`);
  }).catch((err) => { problem.textContent = err.message; });
});

$("#remove").addEventListener("click", () => { $("#sure-title").textContent = `Delete ${editing.name}?`; $("#sure").showModal(); });
$("#keep").addEventListener("click", () => $("#sure").close());
$("#delete").addEventListener("click", () => busy($("#delete"), "Deleting", async () => {
  await ask("DELETE", "products/" + editing.id);
  products = products.filter((x) => x.id !== editing.id);
  dirty = false; rows(); show("list"); tell(`${editing.name} is deleted`);
}).catch((err) => { $("#form-problem").textContent = err.message; }).finally(() => $("#sure").close()));

// Reviews from customers. The ones waiting come first.
let said = [];
const sayTold = (text) => { $("#said-told").textContent = text; };
async function fetchReviews() { said = (await ask("GET", "reviews")).reviews; drawReviews(); }
function drawReviews() {
  const waiting = said.filter((r) => !r.shown);
  $("#waiting").hidden = !waiting.length; $("#waiting").textContent = waiting.length; $("#waiting").title = "Waiting for you";
  $("#said-list").innerHTML = [...waiting, ...said.filter((r) => r.shown)].map((r) => `<li><p class="said-stars" role="img" aria-label="${r.stars} out of 5 stars">${"★".repeat(r.stars)}<i>${"★".repeat(5 - r.stars)}</i></p><blockquote>${esc(r.text)}</blockquote><p><strong>${esc(r.name)}</strong> <small>${[lists.categories[r.type]?.name, new Date(r.at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }), r.shown ? "On the site" : "Waiting"].filter(Boolean).map(esc).join(", ")}</small></p><div><button type="button" class="btn ${r.shown ? "" : "dark"}" data-show="${r.id}">${r.shown ? "Hide" : "Approve"}</button><button type="button" class="plain red-text" data-drop="${r.id}">Delete</button></div></li>`).join("") || "<li>No reviews yet, they arrive here when a customer sends one from the testimonials page</li>";
}
$("#said-list").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  const r = said.find((x) => x.id === (b.dataset.show || b.dataset.drop));
  if (b.dataset.drop && !confirm(`Delete the review from ${r.name}? This cannot be undone`)) return;
  busy(b, "", async () => {
    said = (await (b.dataset.drop ? ask("DELETE", "reviews/" + r.id) : ask("PUT", "reviews/" + r.id, { shown: !r.shown }))).reviews;
    drawReviews(); sayTold(b.dataset.drop ? `The review from ${r.name} is deleted` : r.shown ? `The review from ${r.name} is hidden` : `The review from ${r.name} is on the site`);
  }).catch((err) => sayTold(err.message));
});

// Analytics
let stats = null;
async function numbers() {
  show("numbers"); $("#numbers-problem").textContent = "";
  try { stats = await ask("GET", "stats"); draw(); } catch (err) { $("#numbers-problem").textContent = err.message; }
}
for (const r of document.querySelectorAll("[name=span]")) r.addEventListener("change", () => stats && draw());
function draw() {
  const span = Number($("[name=span]:checked").value), sum = (o) => Object.values(o).reduce((a, n) => a + n, 0);
  const end = Date.parse(stats.today + "T00:00:00Z");
  const days = Array.from({ length: span }, (_, i) => { const at = new Date(end - (span - 1 - i) * 864e5), key = at.toISOString().slice(0, 10); return { at, ...(stats.days[key] || { visit: 0, look: {}, order: {} }) }; });
  const says = (d, o) => d.at.toLocaleDateString("en-GB", { timeZone: "UTC", ...o });
  const total = (f) => days.reduce((a, d) => a + f(d), 0), n = (x) => x.toLocaleString("en-US");
  $("#totals").innerHTML = [["Visits", total((d) => d.visit)], ["Product views", total((d) => sum(d.look))], ["WhatsApp taps", total((d) => sum(d.order))]].map(([k, v]) => `<div><dt>${k}</dt><dd>${n(v)}</dd></div>`).join("");
  // Round the top of the scale to an easy even number
  const most = Math.max(...days.map((d) => d.visit)), unit = 10 ** Math.floor(Math.log10(most || 1)), top = Math.max(2, [1, 2, 4, 6, 8, 10].map((k) => k * unit).find((k) => k >= most));
  $("#chart").innerHTML = !most ? `<p class="none-yet">No visits in these ${span} days yet</p>` : `<div class="plot">${[top, top / 2, 0].map((v) => `<i style="bottom:${v / top * 100}%"><span>${n(v)}</span></i>`).join("")}<div class="bars">${days.map((d, i) => `<button type="button" aria-label="${says(d, { weekday: "long", day: "numeric", month: "long" })}: ${n(d.visit)} visits"><b style="height:${d.visit / top * 100}%"></b><span class="tip${i < span / 4 ? " start" : i > span * 3 / 4 - 1 ? " end" : ""}"><strong>${n(d.visit)}</strong> ${d.visit === 1 ? "visit" : "visits"}<br>${says(d, { weekday: "short", day: "numeric", month: "short" })}</span></button>`).join("")}</div></div><div class="when">${days.map((d, i) => `<span>${span === 7 ? says(d, { weekday: "short" }) : (span - 1 - i) % 7 === 0 ? `<em>${says(d, { day: "numeric", month: "short" })}</em>` : ""}</span>`).join("")}</div>`;
  $("#day-table").innerHTML = `<thead><tr><th>Day</th><th>Visits</th><th>Views</th><th>WhatsApp</th></tr></thead><tbody>${[...days].reverse().map((d) => `<tr><td>${says(d, { day: "numeric", month: "short" })}</td><td>${n(d.visit)}</td><td>${n(sum(d.look))}</td><td>${n(sum(d.order))}</td></tr>`).join("")}</tbody>`;
  const of = (what, id) => total((d) => (Object.hasOwn(d[what], id) ? d[what][id] : 0));
  const best = products.map((p) => ({ p, look: of("look", p.id), order: of("order", p.id) })).filter((x) => x.look || x.order).sort((a, b) => b.look - a.look || b.order - a.order).slice(0, 10);
  $("#top-table").innerHTML = best.length ? `<thead><tr><th>Product</th><th>Views</th><th>WhatsApp</th></tr></thead><tbody>${best.map((x) => `<tr><td>${esc(x.p.name)}</td><td>${n(x.look)}</td><td>${n(x.order)}</td></tr>`).join("")}</tbody>` : "<tbody><tr><td>Nobody has opened a product yet</td></tr></tbody>";
}

load().catch((err) => { if (lists === null) { show("login"); if (err.message !== "Please log in again") $("#login .problem").textContent = err.message; } });
