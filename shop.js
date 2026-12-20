const view = { type: "all", kind: "", sort: "" };
const asked = new URLSearchParams(location.search).get("type"); // shop.html?type=cases opens on cases, ?type=apple on genuine Apple products
if (asked && (asked === "apple" || Object.hasOwn(TYPES, asked))) view.type = asked;

$("#tabs").innerHTML = Object.entries(TYPES).map(([k, v]) => `<button type="button" data-type="${k}">${v}</button>`).join("");

function render() {
  const list = PRODUCTS.filter((p) => (view.type === "all" || (view.type === "apple" ? p.genuine : p.type === view.type)) && (!view.kind || p.kind === view.kind));
  // Inside a category, its smaller types appear as a second row
  const kinds = !CATEGORIES[view.type] ? [] : CATEGORIES[view.type].kinds.filter((k) => SHOP.preview || PRODUCTS.some((p) => p.type === view.type && p.kind === k));
  $("#apple").setAttribute("aria-pressed", view.type === "apple");
  $("#apple-note").hidden = view.type !== "apple";
  $("#kinds").hidden = kinds.length < 2;
  $("#kinds").innerHTML = ["", ...kinds].map((k) => `<button type="button" data-kind="${k}" aria-pressed="${k === view.kind}">${k || "All"}</button>`).join("");
  if (view.sort) list.sort((a, b) => (view.sort === "low" ? a.price - b.price : b.price - a.price));
  $("#count").textContent = `${list.length} ${list.length === 1 ? "product" : "products"}`;
  document.querySelectorAll("#tabs button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.type === view.type));
  $("#grid").innerHTML = list.length
    ? list.map((p) => `<li><button type="button" class="item" data-order="${p.id}"${p.soldOut ? " disabled" : ""}><span class="pic">${picture(p)}${p.genuine ? `<span class="genuine">${genuineStar}Genuine Apple</span>` : ""}${offTag(p)}</span><strong>${esc(p.name)}</strong><span class="note">${esc(p.note)}</span><span class="buy"><span>${priceTag(p)}</span>${p.soldOut ? "<i>Sold out</i>" : "<b>Order</b>"}</span></button></li>`).join("")
    : "<li class=\"empty\">Nothing here yet, try another category</li>";
}
$("#apple").innerHTML = `${genuineStar}Apple Genuine Products`;
render();
$("#tabs").scrollLeft = ($("#tabs [aria-pressed=true]")?.offsetLeft || 0) - 60; // opens with the chosen category in view

const syncTabs = liquid($("#tabs"), () => $('#tabs [aria-pressed="true"]'));
$("#tabs").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  choose(b.dataset.type);
  b.scrollIntoView({ block: "nearest", inline: "nearest" });
});
$("#apple").addEventListener("click", () => choose(view.type === "apple" ? "all" : "apple"));
function choose(type) {
  view.type = type;
  view.kind = "";
  history.replaceState(null, "", type === "all" ? location.pathname : `?type=${type}`);
  render();
  syncTabs();
}
$("#kinds").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  view.kind = b.dataset.kind;
  render();
  $("#kinds [aria-pressed=true]").focus();
});
$("#sort").addEventListener("change", (e) => { view.sort = e.target.value; render(); });

$('#nav [href="shop.html"]').setAttribute("aria-current", "page");
liquid($("#nav nav"), () => $('#nav [aria-current="page"]'));
