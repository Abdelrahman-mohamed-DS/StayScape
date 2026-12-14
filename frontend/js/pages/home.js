/* Landing page logic */
(async () => {
  Layout.init("home");
  $("#in").value = Fmt.addDays(7);
  $("#out").value = Fmt.addDays(10);
  $("#in").min = Fmt.addDays(0);
  $("#sf").onsubmit = (e) => {
    e.preventDefault();
    location.href = `${ROOT}pages/explore.html?q=${encodeURIComponent($("#q").value)}`;
  };
  const fs = $("#fs"),
    ds = $("#ds");
  fs.innerHTML = UI.loading();
  try {
    // Landing page sections come from MongoDB through GET /api/hotels
    const [{ items }, fav] = await Promise.all([
      HotelService.list({ sort: "rating" }),
      FavoriteService.ids(),
    ]);
    fs.innerHTML = items.length
      ? items
          .slice(0, 4)
          .map((h) => UI.hotelCard(h, fav))
          .join("")
      : UI.empty("No stays yet", "Add stays from the Manage page to see them here.", "pages/manage.html", "Manage stays");
    const seen = new Set();
    ds.innerHTML = items
      .filter((h) => !seen.has(h.city) && seen.add(h.city))
      .slice(0, 4)
      .map(
        (h) =>
          `<a class="dc" href="${ROOT}pages/explore.html?q=${encodeURIComponent(h.city)}" style="--di:url('${Fmt.esc(Fmt.sized(h.imageUrl, 600))}')"><h3>${Fmt.esc(h.city)}</h3><span>${Fmt.esc(h.country)} · from ${Fmt.money(h.pricePerNight)}</span></a>`,
      )
      .join("");
  } catch (e) {
    fs.innerHTML = UI.error(e.message);
  }
})();
