/* Figma landing page interactions. Hotel tiles, destinations and guest reviews are fetched from MongoDB. */
(async () => {
  Layout.init("home");

  const tileHost = $("#ss-stay-tiles");
  const reviewHost = $("#ss-reviews");
  const locationMain = $("#ss-location-main");
  let reviews = [];
  let reviewPage = 0;
  const reviewsPerPage = 2;

  const initials = (name = "Guest") => name.split(/\s+/).filter(Boolean).slice(0, 2).map((x) => x[0].toUpperCase()).join("");
  const tile = (hotel, index) => `
    <a class="ss-tile" href="pages/details.html?id=${encodeURIComponent(hotel.id)}" style="--tile-image:${Fmt.cssImage(Fmt.sized(hotel.imageUrl, 700))}">
      <span class="ss-tile-number">0${index + 1}</span><span class="ss-tile-copy"><small>${Fmt.esc(hotel.tag)}</small><b>${Fmt.esc(hotel.name)}</b><em>${Fmt.esc(hotel.city)}, ${Fmt.esc(hotel.country)}</em></span>
    </a>`;

  const renderReviews = () => {
    if (!reviews.length) {
      reviewHost.innerHTML = `<div class="ss-no-reviews">Guest stories will appear here as travellers share their experiences.</div>`;
      $("#ss-review-dots").innerHTML = "";
      return;
    }
    const pages = Math.max(1, Math.ceil(reviews.length / reviewsPerPage));
    reviewPage = (reviewPage + pages) % pages;
    const slice = reviews.slice(reviewPage * reviewsPerPage, reviewPage * reviewsPerPage + reviewsPerPage);
    reviewHost.innerHTML = slice.map((r) => `
      <article class="ss-review-card"><div class="ss-review-person"><span class="ss-avatar">${Fmt.esc(initials(r.username))}</span><div><b>${Fmt.esc(r.username)}</b><small>StayScape guest</small></div><span class="ss-google-mark" aria-hidden="true">G</span></div>
      <div class="ss-stars" aria-label="${r.rating} out of 5 stars">${"★".repeat(Math.max(0, Math.min(5, Number(r.rating) || 0)))}<span>${"★".repeat(5 - Math.max(0, Math.min(5, Number(r.rating) || 0)))}</span></div><p>${Fmt.esc(r.comment)}</p></article>`).join("");
    $("#ss-review-dots").innerHTML = Array.from({ length: pages }, (_, i) => `<button type="button" class="${i === reviewPage ? "active" : ""}" data-review-page="${i}" aria-label="Show review page ${i + 1}"></button>`).join("");
  };

  $("#ss-review-prev").onclick = () => { reviewPage -= 1; renderReviews(); };
  $("#ss-review-next").onclick = () => { reviewPage += 1; renderReviews(); };
  $("#ss-review-dots").addEventListener("click", (event) => {
    const button = event.target.closest("[data-review-page]");
    if (button) { reviewPage = Number(button.dataset.reviewPage); renderReviews(); }
  });

  try {
    // Main cards are read from the hotels collection. Reviews are the visitor-created second collection.
    const [hotelResponse, reviewResponse] = await Promise.all([
      HotelService.list({ sort: "rating" }),
      HotelService.getReviews(),
    ]);
    const hotels = hotelResponse.items || [];
    tileHost.innerHTML = hotels.length
      ? hotels.slice(0, 4).map(tile).join("")
      : `<div class="ss-loading">No stays have been added yet. Visit the Manage page to add your first hotel.</div>`;

    reviews = reviewResponse || [];
    renderReviews();

    if (hotels.length) {
      const lead = hotels[0];
      $("#ss-why-image").style.setProperty("--why-image", Fmt.cssImage(Fmt.sized(lead.imageUrl, 1000)));
      const left = hotels[1] || lead;
      const right = hotels[2] || hotels[0];
      locationMain.href = `pages/details.html?id=${encodeURIComponent(lead.id)}`;
      locationMain.style.setProperty("--location-image", Fmt.cssImage(Fmt.sized(lead.imageUrl, 1200)));
      $("#ss-location-name").textContent = lead.city;
      $("#ss-location-country").textContent = `${lead.name} · ${lead.country}`;
      $("#ss-location-left").href = `pages/details.html?id=${encodeURIComponent(left.id)}`;
      $("#ss-location-left").style.setProperty("--side-image", Fmt.cssImage(Fmt.sized(left.imageUrl, 700)));
      $("#ss-location-right").href = `pages/details.html?id=${encodeURIComponent(right.id)}`;
      $("#ss-location-right").style.setProperty("--side-image", Fmt.cssImage(Fmt.sized(right.imageUrl, 700)));
    } else {
      locationMain.classList.add("is-empty");
      locationMain.href = "pages/manage.html";
      $("#ss-location-name").textContent = "Add your first StayScape stay";
      $("#ss-location-country").textContent = "Open Manage stays to get started";
    }

    // Accessibility: only one FAQ answer is expanded at once, as in the Figma accordion.
    $("#ss-faq").addEventListener("toggle", (event) => {
      if (event.target.tagName === "DETAILS" && event.target.open) {
        $$("#ss-faq details").filter((item) => item !== event.target).forEach((item) => { item.open = false; });
      }
    }, true);
  } catch (err) {
    tileHost.innerHTML = `<div class="ss-loading ss-error">${Fmt.esc(err.message)}</div>`;
    reviewHost.innerHTML = `<div class="ss-no-reviews">Guest reviews are temporarily unavailable.</div>`;
    UI.toast(err.message);
  }
})();
