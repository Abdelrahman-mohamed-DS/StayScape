/* Shared UI: header/footer, theme, toast, hotel card, state helpers.
   Talks to services only (never to localStorage directly). */
const ROOT = document.body.dataset.root || "";

const UI = {
  toast(msg) {
    let t = $("#toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "toast";
      t.setAttribute("role", "status");
      document.body.append(t);
    }
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t.h);
    t.h = setTimeout(() => t.classList.remove("show"), 2200);
  },
  loading: () =>
    `<div class="empty" role="status"><p class="mu">Loading…</p></div>`,
  error: (msg) =>
    `<div class="empty" role="alert"><h3>Something went wrong</h3><p class="mu">${Fmt.esc(msg)}</p></div>`,
  empty: (title, msg, href, cta) =>
    `<div class="empty"><h3>${title}</h3><p class="mu" style="margin:8px 0 18px">${msg}</p>${href ? `<a class="btn sm" href="${ROOT}${href}">${cta}</a>` : ""}</div>`,
  hotelCard: (h, favIds = []) =>
    `<article class="card"><a class="ci" href="${ROOT}pages/details.html?id=${encodeURIComponent(h.id)}" style="background-image:url('${Fmt.esc(Fmt.sized(h.imageUrl, 900))}')" aria-label="${Fmt.esc(h.name)}"></a><button class="fav ${favIds.includes(h.id) ? "on" : ""}" data-fav="${Fmt.esc(h.id)}" aria-label="Toggle favorite">♥</button><div class="cb"><span class="tag">${Fmt.esc(h.tag)}</span><h3>${Fmt.esc(h.name)}</h3><p class="mu">${Fmt.esc(h.city)}, ${Fmt.esc(h.country)}</p><div class="row"><b>${Fmt.money(h.pricePerNight)} <small>/ night</small></b><span>★ ${h.avgRating}</span></div></div></article>`,
};

const Layout = {
  setTheme(t) {
    document.documentElement.dataset.theme = t;
    Store.set(Store.KEYS.THEME, t);
    const b = $("#tg");
    if (b) b.textContent = t === "dark" ? "☀" : "☾";
  },
  /** Call once per page with the active nav key: "home" | "explore" | "profile" | "manage" */
  init(active) {
    const links = [
      ["index.html", "Home", "home"],
      ["pages/explore.html", "Explore", "explore"],
      ["pages/profile.html", "My trips", "profile"],
      ["pages/manage.html", "Manage", "manage"],
    ];
    $("#hdr").innerHTML =
      `<header class="nav"><div class="wrap nb"><a class="logo" href="${ROOT}index.html"><i>◆</i>STAYSCAPE</a><nav id="nv">${links.map((l) => `<a href="${ROOT + l[0]}" class="${active === l[2] ? "act" : ""}">${l[1]}</a>`).join("")}</nav><div class="nr">${AuthService.isLoggedIn() ? `<button id="lo" class="btn ol sm">Log out</button>` : `<a class="btn ol sm" href="${ROOT}pages/login.html">Log in</a>`}<button id="tg" class="ib" aria-label="Switch theme"></button><button id="bg" class="ib bur" aria-label="Menu">☰</button></div></div></header>`;
    $("#ftr").innerHTML =
      `<footer><div class="wrap fb"><div><div class="logo"><i>◆</i>STAYSCAPE</div><p>Find your place. Feel somewhere new.</p></div><p>© 2026 StayScape — Web Programming project</p></div></footer>`;
    this.setTheme(Store.get(Store.KEYS.THEME, "light"));
    $("#tg").onclick = () =>
      this.setTheme(
        document.documentElement.dataset.theme === "dark" ? "light" : "dark",
      );
    if ($("#lo"))
      $("#lo").onclick = () => {
        AuthService.logout();
        location.href = `${ROOT}index.html`;
      };
    $("#bg").onclick = () => $("#nv").classList.toggle("open");
    // One delegated handler for every favorite heart on the page.
    document.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-fav]");
      if (!b) return;
      e.preventDefault();
      try {
        const r = await FavoriteService.toggle(b.dataset.fav);
        $$(`[data-fav="${r.hotelId}"]`).forEach((x) =>
          x.classList.toggle("on", r.favorited),
        );
        UI.toast(r.favorited ? "Saved to favorites" : "Removed from favorites");
        document.dispatchEvent(new CustomEvent("favchange"));
      } catch (err) {
        UI.toast(err.message);
      }
    });
  },
};
