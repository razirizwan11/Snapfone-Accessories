// Hero slides
const SLIDES = HERO.map((s) => {
  if (!s.product) return PRODUCTS.some((p) => p.genuine && !p.soldOut) ? s : null;
  const p = find(s.product);
  return p?.photo && !p.soldOut ? { ...s, id: p.id, photo: p.photo, name: p.name, link: `shop.html?type=${p.type}`, button: `Browse ${CATEGORIES[p.type].name.toLowerCase()}` } : null;
}).filter(Boolean);
const hero = { at: 0, timer: 0, still: matchMedia("(prefers-reduced-motion: reduce)").matches, hold: false };
// The small picture in the corner is the next product. The seal belongs to its own slide only.
const nextProduct = (i) => [...SLIDES.slice(i + 1), ...SLIDES].find((s) => s.product) || SLIDES[i];
const heroPic = (s, cls) => `<div class="${cls} ${s.id}" aria-hidden="true"><img src="${s.photo}" alt="" width="1000" height="1000"></div>`;
$("#slides").innerHTML = SLIDES.map((s, i) => `
  <article class="slide" aria-roledescription="slide" aria-label="${i + 1} of ${SLIDES.length}">
    <p class="ghost${(s.ghost || s.words).some((w) => w.length > 5) ? " long" : ""}" aria-hidden="true">${(s.ghost || s.words).join("<br>")}</p>
    ${heroPic(s, "hero-main")}
    <div class="hero-copy">
      <h2><span class="stacked">${s.words.join(" <br>")}</span><span class="one-line">${esc(s.name).replace(/\S+-\S+/g, "<nobr>$&</nobr>")}</span></h2>
      <p>${s.text}</p>
      <a class="soft" href="${s.link}">${s.button}</a>
    </div>
    ${heroPic(nextProduct(i), "hero-next")}
  </article>`).join("");
$("#dots").innerHTML = SLIDES.map((s, i) => `<button type="button" class="dot" data-slide="${i}" aria-label="Show ${esc(s.name)}"></button>`).join("");

function showSlide(i) {
  hero.at = i;
  document.querySelectorAll(".slide").forEach((el, n) => { el.classList.toggle("on", n === i); el.inert = n !== i; });
  document.querySelectorAll(".dot").forEach((el, n) => el.setAttribute("aria-current", n === i));
  runHero();
}
runHero = () => {
  clearTimeout(hero.timer);
  if (SLIDES.length > 1 && !hero.still && !hero.hold && !document.hidden && !$("dialog[open]")) hero.timer = setTimeout(() => showSlide((hero.at + 1) % SLIDES.length), HERO_SECONDS * 1000);
};
$("#dots").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (b) showSlide(Number(b.dataset.slide));
});
// The slide waits while someone is reading it with the mouse on its words, or has reached its button with the keyboard
const hold = (on) => { if (on !== hero.hold) { hero.hold = on; runHero(); } };
$("#slides").addEventListener("pointerover", (e) => { if (e.pointerType === "mouse") hold(!!e.target.closest(".hero-copy")); });
$("#slides").addEventListener("pointerleave", () => hold(false));
$("#slides").addEventListener("focusin", (e) => hold(e.target.matches(":focus-visible")));
$("#slides").addEventListener("focusout", () => hold(false));
// Swipe on phones
let startX = null;
$("#slides").addEventListener("touchstart", (e) => { startX = e.touches[0].clientX; }, { passive: true });
$("#slides").addEventListener("touchend", (e) => {
  const dx = e.changedTouches[0].clientX - startX;
  if (Math.abs(dx) > 50) showSlide((hero.at + (dx < 0 ? 1 : -1) + SLIDES.length) % SLIDES.length);
});
document.addEventListener("visibilitychange", () => runHero());
$("#sheet").addEventListener("close", () => runHero());
$(".hero").hidden = !SLIDES.length;
if (SLIDES.length) showSlide(0);
if (!find("clear-case") || find("clear-case").soldOut) $(".feature").hidden = true;

// Hot right now: products marked on the admin page, newest mark first. The newest other products fill any of the four places left.
const stocked = PRODUCTS.filter((p) => !p.soldOut);
const hot = [...stocked.filter((p) => p.hot).sort((a, b) => b.hot - a.hot), ...stocked.filter((p) => !p.hot)].slice(0, 4);
$("#hot").hidden = !hot.length;
$("#hot-grid").innerHTML = hot.map((p) => `
  <li><button type="button" class="hot-item" data-order="${p.id}">
    <span class="hot-text"><strong>${esc(p.name)}</strong><span>${esc(p.note).replace(/\S+-\S+/g, "<nobr>$&</nobr>")}</span><span class="price">${priceTag(p)} ${offTag(p)}</span></span>
    <span class="hot-pic">${picture(p)}</span>
  </button></li>`).join("");

// The first three reviews; testimonial.html has them all
$("#reviews").hidden = !reviews.length;
$("#review-list").innerHTML = reviews.slice(0, 3).map(reviewCard).join("");

// Our promise: one card is open at a time
const ICONS = {
  returns: '<path d="M11 8L5 14l6 6"/><path d="M5 14h14a7 7 0 0 1 0 14h-6"/>',
  replace: '<path d="M27 16a11 11 0 1 1-3.2-7.8L27 11"/><path d="M27 4.5V11h-6.5"/><path d="M16 10.8l4.6 2.6v5.2L16 21.2l-4.6-2.6v-5.2z"/><path d="M11.4 13.4L16 16l4.6-2.6M16 16v5.2"/>',
  delivery: '<path d="M2.5 8h16v14h-16z"/><path d="M18.5 13h5.5l5 5v4h-10.5z"/><circle cx="9" cy="23" r="2.8"/><circle cx="23.5" cy="23" r="2.8"/>',
  steps: '<path d="M13 8h14M13 16h14M13 24h14"/><path d="M5 8h.01M5 16h.01M5 24h.01" stroke-width="3.4"/>',
};
const STEPS = '<ol><li><svg viewBox="0 0 32 32" aria-hidden="true"><rect x="9" y="3" width="14" height="26" rx="3.6"/><rect x="11.8" y="5.8" width="6" height="6" rx="1.8"/></svg>Pick your item</li><li><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 4A12 12 0 0 0 5.7 22.1L4 28l6.1-1.6A12 12 0 1 0 16 4z"/><path d="M12.4 10.4c-1.2.9-1.6 2.2-1.1 3.6 1.1 3 3.6 5.5 6.7 6.6 1.4.5 2.7.1 3.6-1.1l-2.6-2.2-1.5 1.2c-1.5-.7-2.7-1.9-3.4-3.4l1.2-1.5z"/></svg>WhatsApp us</li><li><svg viewBox="0 0 32 32" aria-hidden="true"><rect x="3" y="8.5" width="26" height="15" rx="3"/><circle cx="16" cy="16" r="3.4"/><path d="M7.5 16h.010M24.5 16h.010"/></svg>Pay at your door</li></ol>';
const promises = PROMISES.filter((p) => SHOP.preview || !p.sample);
$("#ordering").hidden = !promises.length;
$("#promise-list").innerHTML = promises.map((p, i) => `
  <li><svg viewBox="0 0 32 32" aria-hidden="true">${ICONS[p.icon]}</svg>
    <h3><button type="button" aria-controls="promise-${i}">${p.title}</button></h3>
    <div class="more" id="promise-${i}"><div>${p.steps ? STEPS : `<p>${p.text}</p>`}${p.link ? `<a href="${p.link}">${p.button}</a>` : ""}</div></div></li>`).join("");
const cards = [...document.querySelectorAll("#promise-list > li")];
const openCard = (card) => cards.forEach((c) => {
  c.classList.toggle("on", c === card);
  c.querySelector("button").setAttribute("aria-expanded", c === card);
  c.querySelector(".more").inert = c !== card;
});
openCard(cards[Math.max(0, promises.findIndex((p) => p.open))]);
for (const c of cards) {
  c.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") openCard(c); });
  c.addEventListener("click", () => openCard(c));
}

// "How to order" in the footer opens that card
const showSteps = () => openCard(cards[promises.findIndex((p) => p.steps)]);
if (location.hash === "#ordering") showSteps();
document.addEventListener("click", (e) => { if (e.target.closest('a[href$="#ordering"]')) showSteps(); });

// On the home page the drop only shows while the mouse is over the menu
liquid($("#nav nav"), () => null);

// These sections are drawn by this script, so a link such as index.html#ordering needs a second look
if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
