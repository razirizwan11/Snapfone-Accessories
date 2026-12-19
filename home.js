// Hero slides
const SLIDES = HERO.filter((s) => { const p = find(s.product); return p?.photo && !p.soldOut; });
const hero = { at: 0, timer: 0, paused: matchMedia("(prefers-reduced-motion: reduce)").matches };
const heroPic = (slide, cls) => `<div class="${cls} ${slide.product}" aria-hidden="true"><img src="${find(slide.product).photo}" alt="" width="1000" height="1000"></div>`;
$("#slides").innerHTML = SLIDES.map((s, i) => `
  <article class="slide" aria-roledescription="slide" aria-label="${i + 1} of ${SLIDES.length}">
    <p class="ghost" aria-hidden="true">${s.words.join("<br>")}</p>
    ${heroPic(s, "hero-main")}
    <div class="hero-copy">
      <h2><span class="stacked">${s.words.join(" <br>")}</span><span class="one-line">${esc(find(s.product).name).replace(/\S+-\S+/g, "<nobr>$&</nobr>")}</span></h2>
      <p>${s.text}</p>
      <button type="button" class="soft" data-order="${s.product}">Order, ${rs(find(s.product).price)}</button>
    </div>
    ${heroPic(SLIDES[(i + 1) % SLIDES.length], "hero-next")}
  </article>`).join("");
$("#dots").insertAdjacentHTML("afterbegin", SLIDES.map((s, i) => `<button type="button" class="dot" data-slide="${i}" aria-label="Show ${esc(find(s.product).name)}"></button>`).join(""));

function showSlide(i) {
  hero.at = i;
  document.querySelectorAll(".slide").forEach((el, n) => { el.classList.toggle("on", n === i); el.inert = n !== i; });
  document.querySelectorAll(".dot").forEach((el, n) => el.setAttribute("aria-current", n === i));
  runHero();
}
runHero = () => {
  clearTimeout(hero.timer);
  $("#pause").setAttribute("aria-label", hero.paused ? "Play slides" : "Pause slides");
  $("#pause").innerHTML = `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="${hero.paused ? "M3 1.5v9l7-4.5z" : "M2.5 1.5h2.5v9H2.5zM7 1.5h2.5v9H7z"}" fill="currentColor"/></svg>`;
  if (SLIDES.length > 1 && !hero.paused && !document.hidden && !$("dialog[open]")) hero.timer = setTimeout(() => showSlide((hero.at + 1) % SLIDES.length), HERO_SECONDS * 1000);
};
$("#dots").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.id === "pause") { hero.paused = !hero.paused; runHero(); } else showSlide(Number(b.dataset.slide));
});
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
    <span class="hot-text"><strong>${esc(p.name)}</strong><span>${esc(p.note).replace(/\S+-\S+/g, "<nobr>$&</nobr>")}</span><span class="price">${rs(p.price)}</span></span>
    <span class="hot-pic">${picture(p)}</span>
  </button></li>`).join("");

// The first three reviews; testimonial.html has them all
$("#reviews").hidden = !reviews.length;
$("#review-list").innerHTML = reviews.slice(0, 3).map(reviewCard).join("");

// On the home page the drop only shows while the mouse is over the menu
liquid($("#nav nav"), () => null);

// These sections are drawn by this script, so a link such as index.html#ordering needs a second look
if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
