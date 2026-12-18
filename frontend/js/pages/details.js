/* Stay details: gallery, amenities, reviews (+ review form), live price quote, book button.
   The stay is loaded from the API using the ?id= in the URL; reviews come from the second collection. */
(async () => {
  Layout.init("explore");
  const main = $("#main");
  main.innerHTML = UI.loading();
  const Q = new URLSearchParams(location.search),
    id = Q.get("id");
  if (!id) {
    main.innerHTML = UI.error("No stay selected. Pick one from the Explore page.");
    return;
  }
  let h, reviews;
  try {
    [h, reviews] = await Promise.all([
      HotelService.getById(id),
      HotelService.getReviews(id),
    ]);
  } catch (e) {
    main.innerHTML = UI.error(e.message);
    return;
  }
  document.title = h.name + " — StayScape";
  const gallery = h.gallery && h.gallery.length ? h.gallery : [h.imageUrl];
  const meta = () =>
    `${Fmt.esc(h.city)}, ${Fmt.esc(h.country)} · ★ ${h.avgRating} (${h.reviewCount} reviews)`;
  const reviewList = (list) =>
    list.length
      ? list
          .map(
            (r) =>
              `<div class="rv"><b>${Fmt.esc(r.username)}</b> <span class="mu">★ ${r.rating}.0</span><p class="mu">${Fmt.esc(r.comment)}</p></div>`,
          )
          .join("")
      : `<p class="mu">No reviews yet — be the first to share your stay.</p>`;

  main.innerHTML = `<div class="ph"><span class="tag">${Fmt.esc(h.tag)}</span><h1 style="margin-top:10px">${Fmt.esc(h.name)}</h1><p class="mu" id="hm">${meta()}</p></div>
  <div class="gal"><div class="gm" id="gm" style="--stay-image:${Fmt.cssImage(Fmt.sized(gallery[0], 1400))}"></div><div class="gt">${gallery.map((u, k) => `<button class="${k ? "" : "on"}" data-u="${Fmt.esc(u)}" style="--stay-image:${Fmt.cssImage(Fmt.sized(u, 400))}" aria-label="Photo ${k + 1}"></button>`).join("")}</div></div>
  <div class="dl"><div><h2>About this stay</h2><p class="mu">${Fmt.esc(h.description)}</p>
  <h2>What's included</h2><div class="am">${h.amenities.map((a) => `<span>✓ ${Fmt.esc(a)}</span>`).join("")}</div>
  <h2>Guest reviews</h2><div id="rl">${reviewList(reviews)}</div>
  <h2>Write a review</h2>
  <form class="pn" id="rf" novalidate>
    <div class="f2">
      <div class="fg"><label for="ru">Your name</label><input id="ru" autocomplete="name" maxlength="40"></div>
      <div class="fg"><label for="re">Email (never shown publicly)</label><input id="re" type="email" autocomplete="email"></div>
    </div>
    <div class="fg"><label for="rr">Rating</label><select id="rr"><option value="5">5 — Excellent</option><option value="4">4 — Very good</option><option value="3">3 — Good</option><option value="2">2 — Fair</option><option value="1">1 — Poor</option></select></div>
    <div class="fg"><label for="rc">Your review</label><textarea id="rc" rows="4" maxlength="500" placeholder="Tell other travellers about your stay…"></textarea></div>
    <div class="err" id="rerr" role="alert"></div>
    <button class="btn">Submit review</button>
  </form></div>
  <aside class="bx"><h3 style="font-size:26px">${Fmt.money(h.pricePerNight)} <small class="mu" style="font:400 15px Inter,sans-serif">/ night</small></h3><div class="f2" style="margin-top:18px"><div class="fg"><label for="in">Check-in</label><input type="date" id="in"></div><div class="fg"><label for="out">Check-out</label><input type="date" id="out"></div></div>
  <div class="fg"><label for="g">Guests</label><select id="g">${[1, 2, 3, 4, 5, 6].map((n) => `<option ${n === 2 ? "selected" : ""}>${n}</option>`).join("")}</select></div>
  <div id="sm"></div><div class="err" id="er" role="alert"></div><button class="btn full" id="bn">Book now</button><button class="btn ol full" data-fav="${Fmt.esc(h.id)}" style="margin-top:10px">♥ Save to favorites</button></aside></div>`;

  $$(".gt button").forEach(
    (b) =>
      (b.onclick = () => {
        $("#gm").style.setProperty("--stay-image", Fmt.cssImage(Fmt.sized(b.dataset.u, 1400)));
        $$(".gt button").forEach((x) => x.classList.remove("on"));
        b.classList.add("on");
      }),
  );

  /* ----- review form: POST /api/reviews, then refresh the list and the rating ----- */
  $("#rf").onsubmit = async (e) => {
    e.preventDefault();
    const err = $("#rerr"),
      btn = $("#rf button");
    err.textContent = "";
    const body = {
      hotelId: h.id,
      username: $("#ru").value.trim(),
      email: $("#re").value.trim(),
      rating: +$("#rr").value,
      comment: $("#rc").value.trim(),
    };
    const problems = [];
    if (body.username.length < 2) problems.push("Enter your name.");
    if (!Validators.email(body.email)) problems.push("Enter a valid email address.");
    if (body.comment.length < 5) problems.push("Write at least a few words in your review.");
    if (problems.length) {
      err.textContent = problems.join(" ");
      return;
    }
    btn.disabled = true;
    btn.textContent = "Sending…";
    try {
      await HotelService.addReview(body);
      [h, reviews] = await Promise.all([HotelService.getById(id), HotelService.getReviews(id)]);
      $("#rl").innerHTML = reviewList(reviews);
      $("#hm").innerHTML = meta();
      $("#rf").reset();
      UI.toast("Thanks! Your review was published.");
    } catch (ex) {
      err.textContent = [ex.message, ...(ex.details || [])].join(" ");
    } finally {
      btn.disabled = false;
      btn.textContent = "Submit review";
    }
  };

  $("#in").value = Q.get("in") || Fmt.addDays(7);
  $("#out").value = Q.get("out") || Fmt.addDays(10);
  $("#in").min = Fmt.addDays(0);

  let seq = 0,
    valid = false;
  const calc = async () => {
    const my = ++seq,
      d = { hotelId: h.id, checkIn: $("#in").value, checkOut: $("#out").value };
    valid = Fmt.nights(d.checkIn, d.checkOut) > 0;
    $("#er").textContent = valid ? "" : "Check-out must be after check-in.";
    const q = await BookingService.quote(d);
    if (my !== seq) return;
    $("#sm").innerHTML =
      `<div class="pr"><span>${Fmt.money(q.pricePerNight)} × ${q.nights} nights</span><span>${Fmt.money(q.subtotal)}</span></div><div class="pr"><span>Taxes & fees (12%)</span><span>${Fmt.money(q.taxes)}</span></div><div class="pr t"><span>Total</span><span>${Fmt.money(q.total)}</span></div>`;
  };
  ["in", "out"].forEach((x) => ($("#" + x).oninput = calc));
  calc().catch(() => {});
  $("#bn").onclick = () => {
    if (valid)
      location.href = `booking.html?id=${encodeURIComponent(h.id)}&in=${$("#in").value}&out=${$("#out").value}&g=${$("#g").value}`;
  };
  // Reflect saved state of the favorite button
  FavoriteService.ids().then(
    (f) =>
      f.includes(h.id) &&
      $$(`[data-fav="${h.id}"]`).forEach((x) => x.classList.add("on")),
  );
})();
