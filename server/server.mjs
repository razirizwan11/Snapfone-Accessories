// Serves the shop and the admin page. No packages to install: run it with "node server/server.mjs".
import { createServer } from "node:http";
import { readFileSync, writeFileSync, renameSync, copyFileSync, existsSync, mkdirSync, rmSync, statSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { randomBytes } from "node:crypto";
import { join, extname } from "node:path";
import { checkPassword, newSession, validSession, DAYS } from "./auth.mjs";
import lists from "./lists.json" with { type: "json" };
import seed from "./seed.mjs";
import demo from "./demo.mjs";

const SITE = join(import.meta.dirname, "..");
const DATA = process.env.DATA || join(SITE, "data");
const PHOTOS = join(DATA, "photos"), CATALOG = join(DATA, "catalog.json"), AUTH = join(DATA, "auth.json"), STATS = join(DATA, "stats.json"), REVIEWS = join(DATA, "reviews.json");
mkdirSync(PHOTOS, { recursive: true });

let products = existsSync(CATALOG) ? JSON.parse(readFileSync(CATALOG, "utf8")) : seed;
// Types that were renamed or split since a product was saved
const RENAMED = { Earbuds: "Wireless earbuds", Headphones: "Bluetooth headphones", Handsfree: "3.5mm handsfree", Chargers: "Type-C chargers", Cables: "Type-C cables", "Power banks": "10,000 mAh power banks", Smartwatches: "Round dial smartwatches", Straps: "Silicone straps", "Watch chargers": "Watch charging cables", Trackers: "Smart trackers", Mics: "Wireless mics", "OTG adapters": "OTG and USB" };
products = products.map((p) => (RENAMED[p.kind] ? { ...p, kind: RENAMED[p.kind] } : p));
// Samples saved before the genuine Apple mark existed take it from the starting list
products = products.map((p) => (p.genuine === undefined ? { ...p, genuine: !!(p.sample && seed.find((s) => s.id === p.id)?.genuine) } : p));
// The demo products go in once. The file remembers that, so deleted ones do not come back.
const DEMO_DONE = join(DATA, "demo-added");
if (!existsSync(DEMO_DONE)) {
  products = [...demo.filter((d) => !products.some((p) => p.id === d.id)), ...products];
  writeFileSync(CATALOG + ".new", JSON.stringify(products, null, 1));
  if (existsSync(CATALOG)) copyFileSync(CATALOG, CATALOG + ".before-demo");
  renameSync(CATALOG + ".new", CATALOG);
  writeFileSync(DEMO_DONE, "");
}
// Write beside the real file, then swap, so a power cut cannot leave half a list. The previous list is kept.
function save(next) {
  writeFileSync(CATALOG + ".new", JSON.stringify(next, null, 1));
  if (existsSync(CATALOG)) copyFileSync(CATALOG, CATALOG + ".previous");
  renameSync(CATALOG + ".new", CATALOG);
  products = next;
}
const auth = () => (existsSync(AUTH) ? JSON.parse(readFileSync(AUTH, "utf8")) : null);

class Refused extends Error { constructor(status, message) { super(message); this.status = status; } }
const refuse = (status, message) => { throw new Refused(status, message); };

// Check everything the form sends
const line = (v, max) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, max) : "");
function clean(input, old = {}) {
  const name = line(input.name, 80), note = line(input.note, 120), price = input.price, type = input.type, kind = input.kind;
  if (!name) refuse(400, "Add a product name");
  if (!Number.isInteger(price) || price < 1 || price > 5_000_000) refuse(400, "Add a price in whole rupees");
  if (typeof type !== "string" || !Object.hasOwn(lists.categories, type)) refuse(400, "Choose a category");
  if (!lists.categories[type].kinds.includes(kind)) refuse(400, "Choose a type");
  let fits = "all";
  if (input.fits !== "all") {
    fits = Array.isArray(input.fits) ? [...new Set(input.fits.map((f) => line(f, 50)).filter(Boolean))].slice(0, 200) : [];
    if (!fits.length) refuse(400, "Choose at least one phone, or pick Any phone");
  }
  // "price" is what the customer pays. "was" is the higher price before a discount.
  const was = input.was ?? 0;
  if (was && (!Number.isInteger(was) || was > 5_000_000 || was <= price)) refuse(400, "The new price must be lower than the price");
  const photos = [...new Set([input.photo, ...(Array.isArray(input.more) ? input.more : [])].filter(Boolean))], before = photosOf(old);
  if (photos.length > 3) refuse(400, "A product can have three photos at most");
  for (const photo of photos) if (!before.includes(photo) && !(typeof photo === "string" && /^uploads\/[0-9a-f]{24}\.(jpg|png|webp)$/.test(photo) && existsSync(join(PHOTOS, photo.slice(8))))) refuse(400, "That photo did not arrive, choose it again");
  const p = { id: old.id, name, note, type, kind, price, fits, genuine: !!(input.genuine ?? old.genuine) };
  if (was) p.was = was;
  if (photos.length) p.photo = photos[0];
  if (photos.length > 1) p.more = photos.slice(1);
  if (!photos.length && old.art) { p.art = old.art; if (old.tint) p.tint = old.tint; }
  if (input.hot) p.hot = old.hot || Date.now();
  if (input.soldOut) p.soldOut = true;
  if (old.sample && old.name === name && old.price === price && (old.was || 0) === was && before.join() === photos.join()) p.sample = true; // changing it makes it a real product
  return p;
}
function newId(name) {
  const base = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "product";
  let id = base; for (let n = 2; products.some((p) => p.id === id); n++) id = `${base}-${n}`;
  return id;
}
const photosOf = (p) => [p?.photo, ...(p?.more || [])].filter(Boolean);
function dropPhotos(old, now) {
  for (const photo of photosOf(old)) if (!photosOf(now).includes(photo) && photo.startsWith("uploads/") && !products.some((p) => photosOf(p).includes(photo))) rmSync(join(PHOTOS, photo.slice(8)), { force: true });
}

// Analytics: daily totals only. Nothing about the visitor is stored.
let stats = {}, statsTimer = null;
try { if (existsSync(STATS)) stats = JSON.parse(readFileSync(STATS, "utf8")); } catch { renameSync(STATS, STATS + ".broken"); }
function saveStats() { clearTimeout(statsTimer); statsTimer = null; writeFileSync(STATS + ".new", JSON.stringify(stats)); renameSync(STATS + ".new", STATS); }
const today = () => new Date(Date.now() + 5 * 3600_000).toISOString().slice(0, 10); // the date in Pakistan
const sessionOf = (req) => /(?:^|;\s*)session=([^;]+)/.exec(req.headers.cookie || "")?.[1];
// Reviews sent from the testimonials page. Each one waits until the owner shows it.
let reviews = existsSync(REVIEWS) ? JSON.parse(readFileSync(REVIEWS, "utf8")) : [];
function saveReviews(next) { writeFileSync(REVIEWS + ".new", JSON.stringify(next, null, 1)); renameSync(REVIEWS + ".new", REVIEWS); reviews = next; }
const writers = new Map(); let writersSince = 0;
async function review(req) {
  const now = Date.now(), who = req.headers["x-real-ip"] || req.socket.remoteAddress;
  const input = await json(req), name = line(input.name, 40), text = line(input.text, 500), stars = input.stars;
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) refuse(400, "Choose how many stars");
  if (!name) refuse(400, "Add your name");
  if (typeof input.type !== "string" || !Object.hasOwn(lists.categories, input.type)) refuse(400, "Choose a category");
  if (text.length < 5) refuse(400, "Write a few words about it");
  if (now - writersSince > 3600_000) { writers.clear(); writersSince = now; }
  if ((writers.get(who) || 0) >= 30 || reviews.filter((r) => !r.shown).length >= 300) refuse(429, "Too many reviews right now, please try again later");
  writers.set(who, (writers.get(who) || 0) + 1);
  saveReviews([{ id: randomBytes(8).toString("hex"), name, stars, text, type: input.type, at: now, shown: false }, ...reviews]);
  return { ok: true };
}
const senders = new Map(); let sendersSince = 0;
async function seen(req) {
  const now = Date.now(), who = req.headers["x-real-ip"] || req.socket.remoteAddress;
  if (now - sendersSince > 60_000) { senders.clear(); sendersSince = now; }
  senders.set(who, (senders.get(who) || 0) + 1);
  if (senders.get(who) > 600) refuse(429, "Too many at once"); // many visitors can share one Cloudflare address
  const { what, id } = await json(req);
  if (!["visit", "look", "order"].includes(what) || (what !== "visit" && !products.some((p) => p.id === id))) refuse(400, "Not counted");
  if (validSession(auth(), sessionOf(req))) return { ok: true }; // the owner looking at the shop is not a customer
  const day = (stats[today()] ||= { visit: 0, look: {}, order: {} });
  if (what === "visit") day.visit++;
  else day[what][id] = (Object.hasOwn(day[what], id) ? day[what][id] : 0) + 1;
  for (const old of Object.keys(stats).sort().slice(0, -400)) delete stats[old];
  statsTimer ||= setTimeout(() => { try { saveStats(); } catch (e) { console.error(e); } }, 2000);
  return { ok: true };
}

async function body(req, max) {
  const parts = []; let size = 0;
  for await (const part of req) { size += part.length; if (size > max) refuse(413, "That file is too big"); parts.push(part); }
  return Buffer.concat(parts);
}
async function json(req) {
  let value; try { value = JSON.parse(await body(req, 50_000)); } catch (e) { if (e instanceof Refused) throw e; refuse(400, "That did not arrive properly, try again"); }
  return value && typeof value === "object" ? value : refuse(400, "That did not arrive properly, try again");
}
// Go by the file's own first bytes, not by its name
const photoType = (b) => (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff ? "jpg" : b.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) ? "png" : b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP" ? "webp" : null);

// After 8 wrong passwords from one address, wait 15 minutes
const misses = new Map();
const WAIT = 15 * 60_000;
async function login(req, res) {
  const who = req.headers["x-real-ip"] || req.socket.remoteAddress, now = Date.now();
  for (const [k, v] of misses) if (now - v.since > WAIT) misses.delete(k);
  const m = misses.get(who) || { count: 0, since: now };
  if (m.count >= 8) refuse(429, "Too many tries, wait 15 minutes, then try again");
  const { password } = await json(req), a = auth();
  if (!a) refuse(503, "No password has been set on the server yet");
  m.count++; misses.set(who, m); // counted before the check, so tries sent at the same time count too
  if (typeof password !== "string" || password.length > 200 || !(await checkPassword(a, password))) refuse(401, "Wrong password");
  misses.delete(who);
  cookie(req, res, newSession(a), DAYS * 86400);
  return { ok: true };
}
function cookie(req, res, value, age) {
  const local = /^(localhost|127\.0\.0\.1)(:|$)/.test(req.headers.host || "");
  res.setHeader("Set-Cookie", `session=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${age}${local ? "" : "; Secure"}`);
}

async function api(req, res, path) {
  if (req.method !== "GET") { // only our own pages may send changes
    let from = ""; try { from = new URL(req.headers.origin).host; } catch {}
    if (from !== req.headers.host) refuse(403, "Open the admin page and try again");
  }
  if (path === "/api/login" && req.method === "POST") return login(req, res);
  if (path === "/api/seen" && req.method === "POST") return seen(req);
  if (path === "/api/reviews" && req.method === "POST") return review(req);
  if (!validSession(auth(), sessionOf(req))) refuse(401, "Please log in");
  if (path === "/api/logout" && req.method === "POST") { cookie(req, res, "", 0); return { ok: true }; }
  if (path === "/api/products" && req.method === "GET") return { products, lists };
  if (path === "/api/reviews" && req.method === "GET") return { reviews };
  const rid = /^\/api\/reviews\/([0-9a-f]{16})$/.exec(path)?.[1];
  if (rid && (req.method === "PUT" || req.method === "DELETE")) {
    const shown = req.method === "PUT" && !!(await json(req)).shown;
    if (!reviews.some((r) => r.id === rid)) refuse(404, "That review is no longer there");
    saveReviews(req.method === "PUT" ? reviews.map((r) => (r.id === rid ? { ...r, shown } : r)) : reviews.filter((r) => r.id !== rid));
    return { reviews };
  }
  if (path === "/api/stats" && req.method === "GET") return { today: today(), days: stats };
  if (path === "/api/photos" && req.method === "POST") {
    const file = await body(req, 3_500_000), type = photoType(file);
    if (!type) refuse(400, "That file is not a photo we can use");
    const name = `${randomBytes(12).toString("hex")}.${type}`;
    writeFileSync(join(PHOTOS, name), file);
    return { photo: `uploads/${name}` };
  }
  if (path === "/api/products" && req.method === "POST") {
    const p = clean(await json(req)); p.id = newId(p.name);
    save([p, ...products]);
    return { product: p };
  }
  const id = /^\/api\/products\/([a-z0-9-]+)$/.exec(path)?.[1];
  if (id && (req.method === "PUT" || req.method === "DELETE")) {
    const input = req.method === "PUT" ? await json(req) : null;
    const old = products.find((p) => p.id === id) || refuse(404, "That product is no longer there");
    const p = input && clean(input, old);
    save(p ? products.map((x) => (x.id === id ? p : x)) : products.filter((x) => x.id !== id));
    dropPhotos(old, p);
    return p ? { product: p } : { ok: true };
  }
  refuse(404, "Not found");
}

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg" };
const forScript = (v) => JSON.stringify(v).replace(/</g, "\\u003c");
// Only page files in the main folder, photos and uploads can be asked for. Server code and data cannot.
function fileFor(path) {
  if (path === "/") return join(SITE, "index.html");
  if (/^\/[a-z-]+$/.test(path)) return join(SITE, path + ".html");
  if (/^\/[a-z-]+\.(html|js|css)$/.test(path) || /^\/photos\/[\w-]+\.(webp|png|jpg)$/.test(path)) return join(SITE, path);
  if (/^\/uploads\/[0-9a-f]{24}\.(jpg|png|webp)$/.test(path)) return join(PHOTOS, path.slice(9));
}
async function page(req, res, path) {
  if (req.method !== "GET" && req.method !== "HEAD") refuse(405, "Not allowed");
  if (path === "/catalog") { // no .js ending, because Cloudflare keeps .js files for hours and new products would not show
    const phones = [...new Set([...lists.phones, ...products.flatMap((p) => (p.fits === "all" ? [] : p.fits))])];
    res.writeHead(200, { "Content-Type": TYPES[".js"], "Cache-Control": "no-store" });
    return res.end(`// Made by the server from the admin page\nconst CATEGORIES = ${forScript(lists.categories)};\nconst PHONES = ${forScript(phones)};\nconst PRODUCTS = ${forScript(products)}.filter((p) => SHOP.preview || !p.sample);\nconst SENT_REVIEWS = ${forScript(reviews.filter((r) => r.shown).map(({ name, stars, text, type }) => ({ name, stars, text, type })))};\n`);
  }
  const file = fileFor(path), info = file && statSync(file, { throwIfNoEntry: false });
  if (!info?.isFile()) { res.writeHead(404, { "Content-Type": TYPES[".html"] }); return res.end('<!DOCTYPE html><meta name="viewport" content="width=device-width"><title>Not found</title><p style="font:18px sans-serif;margin:40px">This page is not here<br><a href="/">Go to the shop</a>'); }
  const tag = `"${info.size.toString(36)}-${Math.round(info.mtimeMs).toString(36)}"`;
  const head = { "Content-Type": TYPES[extname(file)], ETag: tag, "Cache-Control": path.startsWith("/uploads/") ? "public, max-age=31536000, immutable" : "no-cache" };
  if (extname(file) !== ".html" && req.headers["if-none-match"]?.replace("W/", "") === tag) { res.writeHead(304, head); return res.end(); }
  let data = await readFile(file);
  if (extname(file) === ".html") {
    // Give each script and style a new address when it changes, so nobody is left with an old copy
    data = Buffer.from(data.toString().replace(/(src|href)="([a-z-]+\.(?:js|css))"/g, (all, at, name) => {
      const i = statSync(join(SITE, name), { throwIfNoEntry: false });
      return i ? `${at}="${name}?v=${i.size.toString(36)}-${Math.round(i.mtimeMs).toString(36)}"` : all;
    }));
    delete head.ETag; // the page can change while its own file does not
  }
  res.writeHead(200, { ...head, "Content-Length": data.length });
  res.end(req.method === "HEAD" ? undefined : data);
}

const server = createServer(async (req, res) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  const path = req.url.split("?")[0];
  // Cloudflare says which address the visitor used. Passwords must never travel over plain http.
  if (req.headers["x-forwarded-proto"] === "http" && /^[a-z0-9.-]+$/i.test(req.headers.host || "")) { res.writeHead(308, { Location: `https://${req.headers.host}${req.url.startsWith("/") ? req.url : "/"}` }); return res.end(); }
  try {
    if (!path.startsWith("/api/")) return await page(req, res, path);
    res.setHeader("Cache-Control", "no-store");
    const out = await api(req, res, path);
    res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify(out));
  } catch (e) {
    if (!(e instanceof Refused)) console.error(e);
    if (res.headersSent) return res.destroy();
    res.writeHead(e.status || 500, { "Content-Type": "application/json", ...(e.status === 413 ? { Connection: "close" } : {}) });
    res.end(JSON.stringify({ error: e.status ? e.message : "Something went wrong on the server, try again" }));
  }
});
const port = Number(process.env.PORT || 5500), host = process.env.HOST || "127.0.0.1";
server.listen(port, host, () => console.log(`Shop: http://${host}:${port}  Admin: /admin`));
for (const s of ["SIGTERM", "SIGINT"]) process.on(s, () => { if (statsTimer) saveStats(); server.close(() => process.exit(0)); server.closeIdleConnections(); });
