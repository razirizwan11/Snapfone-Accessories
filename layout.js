// The parts every page shares: menu, footer, search and order window. Change them here once.
document.body.insertAdjacentHTML("afterbegin", `<svg width="0" height="0" class="defs" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="g-body" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#eceef0"/><stop offset="1" stop-color="#c3c7cc"/></linearGradient>
    <linearGradient id="g-side" x1="0" x2="1"><stop offset="0" stop-color="#c3c7cc"/><stop offset=".16" stop-color="#fff"/><stop offset=".7" stop-color="#f1f2f4"/><stop offset="1" stop-color="#b4b9bf"/></linearGradient>
    <linearGradient id="g-metal" x1="0" x2="1"><stop offset="0" stop-color="#83898f"/><stop offset=".35" stop-color="#f4f5f6"/><stop offset="1" stop-color="#8a9097"/></linearGradient>
    <linearGradient id="g-shine" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".4" stop-color="#fff" stop-opacity=".08"/><stop offset=".62" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".4"/></linearGradient>
    <linearGradient id="g-rim" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#a3a9b0"/><stop offset=".6" stop-color="#fff"/><stop offset="1" stop-color="#7f868e"/></linearGradient>
    <radialGradient id="g-lens" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#7d8794"/><stop offset=".35" stop-color="#23272d"/><stop offset="1" stop-color="#08090b"/></radialGradient>
  </defs>
</svg>

<header class="nav" id="nav">
  <a class="brand" href="index.html"><img src="photos/logo.png" alt="Snapfone" width="150" height="212"></a>
  <nav aria-label="Main">
    <a href="shop.html">Shop</a>
    <button type="button" class="search-btn" id="open-search" aria-label="Search products"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.75" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M13 13l4.5 4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>
  </nav>
</header>`);
document.body.insertAdjacentHTML("beforeend", `<footer>
  <img class="foot-logo" src="photos/logo-large.webp" alt="" width="600" height="848">
  <div class="foot">
    <div class="foot-ask">
      <h2><img class="foot-mark" src="photos/logo.png" alt="Snapfone" width="150" height="212">Accessories</h2>
      <p>Snap it on</p>
    </div>
    <nav aria-label="Shop" id="foot-types">
      <h3>Shop</h3>
      <a href="shop.html">All products</a>
    </nav>
    <nav aria-label="Help">
      <h3>Help</h3>
      <a href="index.html#ordering">How to order</a>
      <a href="testimonial.html" id="foot-reviews">Reviews</a>
    </nav>
    <nav aria-label="Follow us" id="follow">
      <h3>Follow</h3>
    </nav>
  </div>
  <div class="foot-end">
    <p>© <span id="year"></span> Snapfone, cash on delivery in Pakistan</p>
    <nav aria-label="Legal"><a href="privacy.html">Privacy policy</a><a href="terms.html">Terms and conditions</a></nav>
  </div>
</footer>

<dialog id="search" class="glass" aria-label="Search products">
  <div class="search-bar">
    <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.75" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M13 13l4.5 4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
    <input type="search" id="q" placeholder="Product or phone model" aria-label="Search products or your phone" autocomplete="off" enterkeyhint="search">
    <button type="button" class="search-btn" id="close-search" aria-label="Close search"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>
  </div>
  <p class="none" id="search-note" role="status"></p>
  <ul id="results"></ul>
</dialog>

<dialog id="sheet" aria-labelledby="sheet-name">
  <form id="order-form">
    <button type="button" class="close" aria-label="Close"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>
    <div class="sheet-art" id="sheet-art"></div>
    <div class="sheet-body">
      <h2 id="sheet-name"></h2>
      <p id="sheet-note"></p>
      <p id="sheet-price"></p>
      <div class="field" id="sheet-phone-field">
        <label for="sheet-phone">Your phone</label>
        <select id="sheet-phone"></select>
      </div>
      <div class="field qty">
        <span id="qty-label">Quantity</span>
        <div class="stepper" role="group" aria-labelledby="qty-label">
          <button type="button" data-step="-1" aria-label="One less">−</button>
          <output id="qty" aria-live="polite">1</output>
          <button type="button" data-step="1" aria-label="One more">+</button>
        </div>
      </div>
      <button type="submit" class="btn order">Order on WhatsApp, <span id="total"></span></button>
      <p class="fine">Delivery is added when we confirm<br>Pay cash on delivery</p>
    </div>
  </form>
</dialog>`);
