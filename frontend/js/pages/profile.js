/* My trips: profile form, upcoming / previous bookings, favorites */
(async () => {
  Layout.init("profile");
  let tab = "up";
  const box = $("#bl");
  const user = await AuthService.getCurrentUser();
  $("#pn").value = user.name;
  $("#pe").value = user.email;
  $("#pf").onsubmit = async (e) => {
    e.preventDefault();
    try {
      await AuthService.updateProfile({
        name: $("#pn").value,
        email: $("#pe").value,
      });
      UI.toast("Profile saved");
    } catch (err) {
      UI.toast(err.details?.[0] || err.message);
    }
  };
  const row = (b) =>
    `<div class="bk"><a class="th" href="details.html?id=${encodeURIComponent(b.hotelId)}" style="--stay-image:${Fmt.cssImage(Fmt.sized(b.hotel.imageUrl, 400))}" aria-label="${Fmt.esc(b.hotel.name)}"></a><div><span class="st ${Fmt.cap(b.status)}">${Fmt.cap(b.status)}</span><h3 style="font-size:20px;margin:6px 0 0"><a href="details.html?id=${encodeURIComponent(b.hotelId)}">${Fmt.esc(b.hotel.name)}</a></h3><p class="mu">${b.checkIn} → ${b.checkOut} · ${b.guests} guests · ${Fmt.money(b.total)} · Ref ${Fmt.esc(b.reference)}${b.customerName ? ` · ${Fmt.esc(b.customerName)}` : ""}</p></div>${tab === "up" ? `<button class="btn dg sm" data-c="${Fmt.esc(b.id)}">Cancel</button>` : ""}</div>`;
  const draw = async () => {
    $$(".tabs button").forEach((x) =>
      x.classList.toggle("on", x.dataset.t === tab),
    );
    box.innerHTML = UI.loading();
    try {
      if (tab === "fv") {
        const [list, fav] = [
          await FavoriteService.list(),
          await FavoriteService.ids(),
        ];
        box.innerHTML = list.length
          ? `<div class="grid">${list.map((h) => UI.hotelCard(h, fav)).join("")}</div>`
          : UI.empty(
              "No favorites yet",
              "Tap the heart on any stay to save it here.",
              "pages/explore.html",
              "Explore stays",
            );
      } else {
        const list = await BookingService.listMine({
          scope: tab === "up" ? "upcoming" : "previous",
          email: user.email,
        });
        box.innerHTML = list.length
          ? list.map(row).join("")
          : UI.empty(
              "Nothing here yet",
              "Your trips will appear in this list.",
              "pages/explore.html",
              "Find a stay",
            );
        $$("[data-c]").forEach(
          (b) =>
            (b.onclick = async () => {
              if (!confirm("Cancel this booking?")) return;
              try {
                await BookingService.cancel(b.dataset.c);
                UI.toast("Booking cancelled");
                draw();
              } catch (err) {
                UI.toast(err.message);
              }
            }),
        );
      }
    } catch (e) {
      box.innerHTML = UI.error(e.message);
    }
  };
  $$(".tabs button").forEach(
    (b) =>
      (b.onclick = () => {
        tab = b.dataset.t;
        draw();
      }),
  );
  document.addEventListener("favchange", () => tab === "fv" && draw());
  draw();
})();
