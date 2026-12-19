const $ = (s) => document.querySelector(s);
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const rs = (n) => "Rs " + n.toLocaleString("en-US");
let products = [], lists = null;
let editing = null, photo = "", picked = null, chosen = new Set(), dirty = false;

async function ask(method, path, body) {
  const raw = body instanceof Blob;
  let res;
  try { res = await fetch("/api/" + path, { method, body: raw ? body : body && JSON.stringify(body), headers: body && !raw ? { "Content-Type": "application/json" } : {} }); }
  catch { throw Error("No connection. Check your internet, then try again."); }
  const data = await res.json().catch(() => ({}));
  if (res.ok) return data;
  if (res.status === 401 && path !== "login") { show("login"); throw Error("Please log in again."); }
  throw Error(data.error || (res.status === 413 ? "That photo is too big." : "Something went wrong. Try again."));
}
function show(id) {
  for (const m of document.querySelectorAll("main")) m.hidden = m.id !== id;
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
async function load() { ({ products, lists } = await ask("GET", "products")); rows(); show("list"); }
const tell = (text) => { $("#told").textContent = text; };
function rows() {
  const q = $("#find").value.trim().toLowerCase();
  const found = products.filter((p) => `${p.name} ${p.note} ${p.kind} ${lists.categories[p.type].name}`.toLowerCase().includes(q));
  $("#rows").innerHTML = found.map((p) => `<li class="${p.soldOut ? "off" : ""}"><button type="button" class="open" data-edit="${p.id}"><span class="thumb-a">${p.photo ? image(p.photo) : "No photo"}</span><span><strong>${esc(p.name)}</strong><small>${rs(p.price)}, ${esc(p.kind)}${p.hot ? ", hot" : ""}${p.sample ? ", sample" : ""}</small></span></button><button type="button" class="stock" role="switch" aria-checked="${!p.soldOut}" aria-label="${esc(p.name)} in stock" data-stock="${p.id}"><i></i><span>${p.soldOut ? "Sold out" : "In stock"}</span></button></li>`).join("")
    || `<li><p>${products.length ? "No product matches that." : "No products yet. Add your first one."}</p></li>`;
}
$("#find").addEventListener("input", rows);
$("#rows").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.edit) return open(products.find((p) => p.id === b.dataset.edit));
  const p = products.find((x) => x.id === b.dataset.stock);
  busy(b, "", async () => {
    const { product } = await ask("PUT", "products/" + p.id, { ...p, soldOut: !p.soldOut });
    products = products.map((x) => (x.id === product.id ? product : x));
    tell(product.soldOut ? `${product.name} is marked sold out.` : `${product.name} is back in stock.`);
  }).catch((err) => tell(err.message)).finally(() => lists && rows());
});

// Form
$("#add").addEventListener("click", () => open(null));
function phoneChips() {
  const all = [...new Set([...lists.phones, ...products.flatMap((p) => (p.fits === "all" ? [] : p.fits)), ...chosen])];
  $("#phones").innerHTML = all.map((x) => `<label><input type="checkbox" value="${esc(x)}"${chosen.has(x) ? " checked" : ""}><span>${esc(x)}</span></label>`).join("");
}
function showPhoto(src) {
  $("#photo-view").innerHTML = src ? (src.startsWith("blob:") ? `<img src="${src}" alt="" class="${picked?.type === "image/jpeg" ? "" : "cutout"}">` : image(src)) : "<span>Add a photo<small>Camera or gallery</small></span>";
  $("#photo-off").hidden = !src;
}
function open(p) {
  editing = p; photo = p?.photo || ""; picked = null; chosen = new Set(p && p.fits !== "all" ? p.fits : []);
  $("#form").reset(); $("#form-problem").textContent = ""; tell("");
  $("#form-title").textContent = p ? "Edit product" : "Add product";
  $("#save").textContent = p ? "Save changes" : "Publish";
  $("#remove").hidden = !p;
  // Every category in one list, under its group heading
  $("#kind").innerHTML = `<option value="">Choose a category</option>` + Object.entries(lists.categories).map(([k, c]) => `<optgroup label="${esc(c.name)}">${c.kinds.map((x) => `<option value="${k}|${esc(x)}">${esc(x)}</option>`).join("")}</optgroup>`).join("");
  if (p) { $("#name").value = p.name; $("#note").value = p.note; $("#price").value = p.price; $("#kind").value = `${p.type}|${p.kind}`; $("#hot").checked = !!p.hot; $("#sold-out").checked = !!p.soldOut; }
  $(`[name=fits][value=${chosen.size ? "some" : "all"}]`).checked = true;
  $("#phones-box").hidden = !chosen.size;
  phoneChips(); showPhoto(photo);
  dirty = false; show("edit");
}
$("#form").addEventListener("input", () => { dirty = true; });
$("#back").addEventListener("click", () => { if (!dirty || confirm("Leave without saving?")) { dirty = false; rows(); show("list"); } });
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
  try { img.src = url; await img.decode(); } catch { throw Error("This photo could not be opened. Try a JPG photo or a screenshot of it."); } finally { URL.revokeObjectURL(url); }
  const scale = Math.min(1, 1400 / Math.max(img.naturalWidth, img.naturalHeight));
  const cv = Object.assign(document.createElement("canvas"), { width: Math.max(1, Math.round(img.naturalWidth * scale)), height: Math.max(1, Math.round(img.naturalHeight * scale)) });
  const g = cv.getContext("2d"); g.drawImage(img, 0, 0, cv.width, cv.height);
  const clear = [[0, 0], [cv.width - 1, 0], [0, cv.height - 1], [cv.width - 1, cv.height - 1]].some(([x, y]) => g.getImageData(x, y, 1, 1).data[3] < 128);
  if (!clear) { g.globalCompositeOperation = "destination-over"; g.fillStyle = "#fff"; g.fillRect(0, 0, cv.width, cv.height); }
  const out = await new Promise((done) => cv.toBlob(done, clear ? "image/webp" : "image/jpeg", .86));
  if (!out) throw Error("This photo could not be opened. Try another one.");
  return out;
}
let preview = "";
$("#photo").addEventListener("change", async (e) => {
  const file = e.target.files[0]; e.target.value = ""; if (!file) return;
  $("#form-problem").textContent = "";
  try {
    picked = await shrink(file); dirty = true;
    if (preview) URL.revokeObjectURL(preview);
    showPhoto(preview = URL.createObjectURL(picked));
  } catch (err) { $("#form-problem").textContent = err.message; $("#form-problem").scrollIntoView({ block: "center" }); }
});
$("#photo-off").addEventListener("click", () => { picked = null; photo = ""; dirty = true; showPhoto(""); });

$("#form").addEventListener("submit", (e) => {
  e.preventDefault();
  const problem = $("#form-problem"); problem.textContent = "";
  const stop = (text, field) => { problem.textContent = text; $(field)?.focus(); };
  const price = Number($("#price").value.replace(/^\s*rs\.?\s*/i, "").replace(/[,\s]/g, ""));
  const some = $("[name=fits]:checked").value === "some";
  if (!$("#name").value.trim()) return stop("Add a product name.", "#name");
  if (!Number.isInteger(price) || price < 1) return stop("Add a price in whole rupees, like 2500.", "#price");
  if (!$("#kind").value) return stop("Choose a category.", "#kind");
  const [type, kind] = $("#kind").value.split("|");
  if (some && $("#new-phone").value.trim()) addPhone(); // typed but not added yet
  if (some && !chosen.size) return stop("Choose at least one phone, or pick Any phone.", "#new-phone");
  busy($("#save"), editing ? "Saving" : "Publishing", async () => {
    if (picked) { photo = (await ask("POST", "photos", picked)).photo; picked = null; }
    const data = { name: $("#name").value, note: $("#note").value, price, type, kind, fits: some ? [...chosen] : "all", photo, hot: $("#hot").checked, soldOut: $("#sold-out").checked };
    const was = editing;
    const { product } = await ask(was ? "PUT" : "POST", was ? "products/" + was.id : "products", data);
    products = was ? products.map((x) => (x.id === product.id ? product : x)) : [product, ...products];
    dirty = false; $("#find").value = ""; rows(); show("list");
    tell(was ? `${product.name} is saved.` : `${product.name} is now in the shop.`);
  }).catch((err) => { problem.textContent = err.message; });
});

$("#remove").addEventListener("click", () => { $("#sure-title").textContent = `Delete ${editing.name}?`; $("#sure").showModal(); });
$("#keep").addEventListener("click", () => $("#sure").close());
$("#delete").addEventListener("click", () => busy($("#delete"), "Deleting", async () => {
  await ask("DELETE", "products/" + editing.id);
  products = products.filter((x) => x.id !== editing.id);
  dirty = false; rows(); show("list"); tell(`${editing.name} is deleted.`);
}).catch((err) => { $("#form-problem").textContent = err.message; }).finally(() => $("#sure").close()));

load().catch((err) => { if (lists === null) { show("login"); if (err.message !== "Please log in again.") $("#login .problem").textContent = err.message; } });
