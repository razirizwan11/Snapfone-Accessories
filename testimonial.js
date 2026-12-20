// A customer picks the category. The others take it from the product they name, so names must match the product list
const typeOf = (r) => r.type || PRODUCTS.find((p) => p.name === r.product)?.type;
const types = Object.entries(TYPES).filter(([k]) => k === "all" || reviews.some((r) => typeOf(r) === k));
let type = "all";
$("#tabs").innerHTML = types.map(([k, v]) => `<button type="button" data-type="${k}">${v}</button>`).join("");
$(".toolbar").hidden = types.length < 3;

if (reviews.length) {
  const average = (reviews.reduce((sum, r) => sum + r.stars, 0) / reviews.length).toFixed(1);
  $("#rating").innerHTML = `<strong>${average}</strong><div>${stars(average)}<span>From ${reviews.length} ${reviews.length === 1 ? "review" : "reviews"}</span></div>`;
}
function render() {
  const list = reviews.filter((r) => type === "all" || typeOf(r) === type);
  document.querySelectorAll("#tabs button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.type === type));
  $("#count").textContent = reviews.length ? `${list.length} ${list.length === 1 ? "review" : "reviews"}` : "No reviews yet, yours could be the first";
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

// The "Write a review" pop-up. A review goes to the admin page first and shows here once the owner allows it.
const box = $("#review-box"), form = $("#review-form");
$("#rate").innerHTML = [1, 2, 3, 4, 5].map((n) => `<label><input type="radio" name="stars" value="${n}"><span class="sr">${n} ${n === 1 ? "star" : "stars"}</span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="${STAR}"/></svg></label>`).join("");
$("#review-type").innerHTML = `<option value="">Choose a category</option>` + Object.entries(TYPES).slice(1).map(([k, v]) => `<option value="${k}">${v}</option>`).join("");
$("#write").addEventListener("click", () => { if ($("#review-done").hidden === false) { form.reset(); form.hidden = false; $("#review-done").hidden = true; } $("#review-problem").textContent = ""; box.showModal(); });
for (const b of box.querySelectorAll("[data-close]")) b.addEventListener("click", () => box.close());
box.addEventListener("mousedown", (e) => { if (e.target === box) box.close(); });
form.addEventListener("input", () => { $("#review-problem").textContent = ""; });
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const problem = $("#review-problem"), send = $("#review-send"), picked = form.querySelector("[name=stars]:checked");
  const stop = (text, field) => { problem.textContent = text; field.focus(); };
  problem.textContent = "";
  if (!picked) return stop("Choose how many stars", form.querySelector("[name=stars]"));
  if (!$("#review-type").value) return stop("Choose a category", $("#review-type"));
  if ($("#review-text").value.trim().length < 5) return stop("Write a few words about it", $("#review-text"));
  if (!$("#review-name").value.trim()) return stop("Add your name", $("#review-name"));
  send.disabled = true; send.textContent = "Sending";
  try {
    const res = await fetch("api/reviews", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ stars: Number(picked.value), text: $("#review-text").value, name: $("#review-name").value, type: $("#review-type").value }) }).catch(() => { throw Error("No connection, check your internet, then try again"); });
    if (!res.ok) throw Error((await res.json().catch(() => ({}))).error || "Something went wrong, try again");
    form.hidden = true; $("#review-done").hidden = false; $("#review-done h2").focus();
  } catch (err) { problem.textContent = err.message; }
  send.disabled = false; send.textContent = "Send review";
});
