/* Small DOM + formatting helpers. No data access here. */
const $ = (q, e = document) => e.querySelector(q);
const $$ = (q, e = document) => [...e.querySelectorAll(q)];
const Fmt = {
  money: (n) => "$" + Math.round(n).toLocaleString("en-US"),
  iso: (d) => d.toISOString().slice(0, 10),
  addDays(n) {
    const d = new Date();
    d.setDate(d.getDate() + n);
    return Fmt.iso(d);
  },
  // Whole nights between two ISO dates (0 if invalid or reversed).
  nights: (a, b) =>
    a && b ? Math.max(0, Math.round((new Date(b) - new Date(a)) / 864e5)) : 0,
  // Image URLs come from the API; only Unsplash URLs support a width parameter.
  sized: (url, w) =>
    /images\.unsplash\.com/.test(url)
      ? url + (url.includes("?") ? "&" : "?") + "w=" + w
      : url,
  // Accept only HTTP(S) URLs before placing API data in a CSS image declaration.
  cssImage: (url) => {
    try {
      const parsed = new URL(String(url || ""), location.href);
      if (!["http:", "https:"].includes(parsed.protocol)) throw new Error("Unsupported image URL protocol");
      return `url('${parsed.href.replaceAll("'", "%27")}')`;
    } catch {
      const localFallback = `${document.body?.dataset.root || ""}assets/stayscape-hero.jpg`;
      return `url('${localFallback}')`;
    }
  },
  // Escape text coming from the database before putting it into innerHTML.
  esc: (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    ),
  cap: (s) => s.charAt(0).toUpperCase() + s.slice(1),
};
