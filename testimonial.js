// A review's type comes from the product it names, so names here must match the product list
const typeOf = (r) => PRODUCTS.find((p) => p.name === r.product)?.type;
const types = Object.entries(TYPES).filter(([k]) => k === "all" || reviews.some((r) => typeOf(r) === k));
let type = "all";
$("#tabs").innerHTML = types.map(([k, v]) => `<button type="button" data-type="${k}">${v}</button>`).join("");
$(".toolbar").hidden = types.length < 3;

if (reviews.length) {
  const average = (reviews.reduce((sum, r) => sum + r.stars, 0) / reviews.length).toFixed(1);
  const sample = reviews.some((r) => r.sample);
  $("#rating").innerHTML = `<strong>${average}</strong><div>${stars(average)}<span>From ${reviews.length} ${sample ? "sample " : ""}${reviews.length === 1 ? "review" : "reviews"}</span></div>`;
}
function render() {
  const list = reviews.filter((r) => type === "all" || typeOf(r) === type);
  document.querySelectorAll("#tabs button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.type === type));
  $("#count").textContent = reviews.length ? `${list.length} ${list.length === 1 ? "review" : "reviews"}` : "No reviews yet. Yours could be the first.";
  // Enough reviews to fill the columns: roll them like a wheel. Otherwise, or when asked, show a plain list.
  const columns = innerWidth > 1000 ? 3 : innerWidth > 720 ? 2 : 1;
  const canRoll = list.length >= columns * 5; // fewer cards would not cover the window and leave a gap
  $("#roll").hidden = !canRoll;
  $("#roll").textContent = rolling ? "Show as a list" : "Roll reviews";
  if (!canRoll || !rolling) {
    $("#review-list").innerHTML = `<ul class="review-list">${list.map(reviewCard).join("")}</ul>`;
    return;
  }
  // Each column holds its cards twice, so it can loop without a visible jump
  const column = (n) => list.filter((_, i) => i % columns === n).map(reviewCard).join("");
  $("#review-list").innerHTML = `<div class="wheel">${Array.from({ length: columns }, (_, n) => `<div class="roller"><ul class="review-list">${column(n)}</ul><ul class="review-list" aria-hidden="true">${column(n)}</ul></div>`).join("")}</div>`;
  document.querySelectorAll(".roller").forEach((el, n) => { el.style.animationDuration = `${el.offsetHeight / 2 / [34, 26, 30][n]}s`; });
}
let rolling = !calm.matches;
render();
$("#roll").addEventListener("click", () => { rolling = !rolling; render(); });
let width = innerWidth;
addEventListener("resize", () => { if (innerWidth !== width) { width = innerWidth; render(); } });
document.fonts.ready.then(render);
const syncTabs = liquid($("#tabs"), () => $('#tabs [aria-pressed="true"]'));
$("#tabs").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (b) { type = b.dataset.type; render(); syncTabs(); }
});
liquid($("#nav nav"), () => null);
$("#write").href = `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent("Hello Snapfone, here is my review.\n\nProduct:\nStars out of 5:\nWhat I think:\n\nYou can show this on your website with my first name and city: yes / no")}`;
