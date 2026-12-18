/* Shared UI: navigation, theme, toast and hotel cards. */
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
  loading: () => `<div class="empty" role="status"><p class="mu">Loading…</p></div>`,
  error: (msg) => `<div class="empty" role="alert"><h3>Something went wrong</h3><p class="mu">${Fmt.esc(msg)}</p></div>`,
  empty: (title, msg, href, cta) => `<div class="empty"><h3>${title}</h3><p class="mu" style="margin:8px 0 18px">${msg}</p>${href ? `<a class="btn sm" href="${ROOT}${href}">${cta}</a>` : ""}</div>`,
  hotelCard: (h, favIds = []) => `<article class="card"><a class="ci" href="${ROOT}pages/details.html?id=${encodeURIComponent(h.id)}" style="--stay-image:${Fmt.cssImage(Fmt.sized(h.imageUrl, 900))}" aria-label="${Fmt.esc(h.name)}"></a><button class="fav ${favIds.includes(h.id) ? "on" : ""}" data-fav="${Fmt.esc(h.id)}" aria-label="Toggle favorite">♥</button><div class="cb"><span class="tag">${Fmt.esc(h.tag)}</span><h3>${Fmt.esc(h.name)}</h3><p class="mu">${Fmt.esc(h.city)}, ${Fmt.esc(h.country)}</p><div class="row"><b>${Fmt.money(h.pricePerNight)} <small>/ night</small></b><span>★ ${h.avgRating}</span></div></div></article>`,
};

const Layout = {
  setTheme(t) {
    const theme = t === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    Store.set(Store.KEYS.THEME, theme);
    const b = $("#tg");
    if (b) {
      b.textContent = theme === "dark" ? "☀" : "☾";
      b.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
      b.setAttribute("title", theme === "dark" ? "Light theme" : "Dark theme");
    }
  },

  init(active) {
    if (active === "home") {
      $("#hdr").innerHTML = `
        <header class="ss-nav">
          <div class="ss-nav-inner">
            <a class="ss-wordmark" href="${ROOT}index.html" aria-label="StayScape home">STAYSCAPE</a>
            <button id="bg" class="ss-menu-toggle" type="button" aria-label="Open navigation">☰</button>
            <nav id="nv" class="ss-nav-links" aria-label="Main navigation">
              <a href="#home" class="act">Home</a><a href="#services">Services</a><a href="#about">About us</a><a href="#contact">Contact us</a>
            </nav>
            <div class="ss-nav-actions"><button id="tg" class="ss-theme-toggle" type="button" aria-label="Switch theme">☾</button><a class="ss-book-btn" href="${ROOT}pages/explore.html">Book Now</a></div>
          </div>
        </header>`;
      $("#ftr").innerHTML = `
        <footer class="ss-footer">
          <div class="ss-footer-main">
            <div class="ss-footer-brand"><a class="ss-wordmark" href="${ROOT}index.html">STAYSCAPE</a><p>Find your place.<br />Feel somewhere new.</p></div>
            <div class="ss-footer-col"><b>Explore</b><a href="${ROOT}index.html">Home</a><a href="${ROOT}pages/explore.html">Stays</a><a href="${ROOT}index.html#services">Services</a><a href="${ROOT}index.html#about">About us</a></div>
            <div class="ss-footer-col"><b>Information</b><a href="${ROOT}pages/profile.html">My trips</a><a href="${ROOT}pages/login.html">Sign in</a><a href="${ROOT}pages/register.html">Create account</a><a href="${ROOT}pages/manage.html">Manage stays</a></div>
            <div class="ss-footer-col"><b>Contact Info</b><span>+20 570 555 777</span><span>Alexandria, Egypt</span><span>hello@stayscape.com</span></div>
          </div>
          <div class="ss-footer-bar"><span>© 2026 StayScape. All rights reserved.</span><span class="ss-social" aria-label="Social links"><a href="#contact" aria-label="Instagram">◎</a><a href="#contact" aria-label="Facebook">f</a><a href="#contact" aria-label="LinkedIn">in</a></span></div>
        </footer>`;
    } else {
      const links = [
        ["index.html", "Home", "home"],
        ["pages/explore.html", "Explore", "explore"],
        ["pages/profile.html", "My trips", "profile"],
        ["pages/manage.html", "Manage", "manage"],
      ];
      $("#hdr").innerHTML = `<header class="nav"><div class="wrap nb"><a class="logo" href="${ROOT}index.html"><i>◆</i>STAYSCAPE</a><nav id="nv">${links.map((l) => `<a href="${ROOT + l[0]}" class="${active === l[2] ? "act" : ""}">${l[1]}</a>`).join("")}</nav><div class="nr">${AuthService.isLoggedIn() ? `<button id="lo" class="btn ol sm">Log out</button>` : `<a class="btn ol sm" href="${ROOT}pages/login.html">Log in</a>`}<button id="tg" class="ib" aria-label="Switch theme"></button><button id="bg" class="ib bur" aria-label="Menu">☰</button></div></div></header>`;
      $("#ftr").innerHTML = `<footer><div class="wrap fb"><div><div class="logo"><i>◆</i>STAYSCAPE</div><p>Find your place. Feel somewhere new.</p></div><p>© 2026 StayScape — Web Programming project</p></div></footer>`;
    }

    const requestedTheme = new URLSearchParams(location.search).get("theme");
    this.setTheme(["light", "dark"].includes(requestedTheme) ? requestedTheme : Store.get(Store.KEYS.THEME, "light"));
    $("#tg").onclick = () => this.setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
    if ($("#lo")) {
      $("#lo").onclick = () => {
        AuthService.logout();
        location.href = `${ROOT}index.html`;
      };
    }
    if ($("#bg")) $("#bg").onclick = () => $("#nv").classList.toggle("open");

    // A single delegated handler supports every favorite heart, including API-rendered cards.
    document.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-fav]");
      if (!b) return;
      e.preventDefault();
      try {
        const r = await FavoriteService.toggle(b.dataset.fav);
        $$(`[data-fav="${r.hotelId}"]`).forEach((x) => x.classList.toggle("on", r.favorited));
        UI.toast(r.favorited ? "Saved to favorites" : "Removed from favorites");
        document.dispatchEvent(new CustomEvent("favchange"));
      } catch (err) {
        UI.toast(err.message);
      }
    });
  },
};
