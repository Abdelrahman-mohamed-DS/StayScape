/* Explore: search, filters, sorting */
(async () => {
  Layout.init("explore");
  $("#q").value = new URLSearchParams(location.search).get("q") || "";
  const gr = $("#gr");
  // Fill the category filter with the tags that exist in the database.
  try {
    const all = await HotelService.list();
    [...new Set(all.items.map((h) => h.tag))].sort().forEach((t) => {
      const o = document.createElement("option");
      o.value = o.textContent = t;
      $("#tg2").append(o);
    });
  } catch (e) {
    /* the main request below shows the error */
  }
  let seq = 0,
    first = true;
  const run = async () => {
    const my = ++seq;
    const atMax = +$("#pr").value >= +$("#pr").max; // slider at the far right = no price limit
    $("#pv").textContent = atMax ? Fmt.money(+$("#pr").max) + "+" : Fmt.money(+$("#pr").value);
    if (first) gr.innerHTML = UI.loading();
    try {
      const [{ items, total }, fav] = await Promise.all([
        HotelService.list({
          q: $("#q").value,
          tag: $("#tg2").value,
          maxPrice: atMax ? undefined : +$("#pr").value,
          minRating: +$("#rt").value,
          sort: $("#so").value,
        }),
        FavoriteService.ids(),
      ]);
      if (my !== seq) return; // ignore out-of-date responses
      first = false;
      $("#ct").textContent =
        `${total} ${total === 1 ? "stay" : "stays"} available`;
      gr.innerHTML = total
        ? items.map((h) => UI.hotelCard(h, fav)).join("")
        : `<div class="empty"><h3>No stays match your filters</h3><p class="mu" style="margin:8px 0 18px">Try a higher price limit or a lower rating.</p><button class="btn sm" id="rs">Reset filters</button></div>`;
      const rs = $("#rs");
      if (rs)
        rs.onclick = () => {
          $("#q").value = "";
          $("#pr").value = $("#pr").max;
          $("#rt").value = 0;
          $("#tg2").value = "";
          run();
        };
    } catch (e) {
      if (my === seq) gr.innerHTML = UI.error(e.message);
    }
  };
  $$(".flt").forEach((el) => el.addEventListener("input", run));
  run();
})();
