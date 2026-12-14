/* Checkout: client-side validation, then BookingService.create (server will re-validate) */
(async () => {
  Layout.init("explore");
  const main = $("#main"),
    Q = new URLSearchParams(location.search);
  const hotelId = Q.get("id"),
    checkIn = Q.get("in") || Fmt.addDays(7),
    checkOut = Q.get("out") || Fmt.addDays(10),
    guests = +(Q.get("g") || 2);
  let hotel, quote, user;
  if (!hotelId) {
    main.innerHTML = UI.error("No stay selected. Pick one from the Explore page.");
    return;
  }
  try {
    [hotel, quote, user] = await Promise.all([
      HotelService.getById(hotelId),
      BookingService.quote({ hotelId, checkIn, checkOut }),
      AuthService.getCurrentUser(),
    ]);
  } catch (e) {
    main.innerHTML = UI.error(e.message);
    return;
  }

  $("#sum").innerHTML =
    `<div class="ci" style="height:160px;border-radius:12px;background-image:url('${Fmt.esc(Fmt.sized(hotel.imageUrl, 600))}')"></div><h3 style="margin:16px 0 2px">${Fmt.esc(hotel.name)}</h3><p class="mu" style="margin-bottom:12px">${Fmt.esc(hotel.city)}, ${Fmt.esc(hotel.country)}</p>
  <div class="pr"><span>Dates</span><span>${checkIn} → ${checkOut}</span></div><div class="pr"><span>Guests</span><span>${guests}</span></div><div class="pr"><span>${Fmt.money(quote.pricePerNight)} × ${quote.nights} nights</span><span>${Fmt.money(quote.subtotal)}</span></div><div class="pr"><span>Taxes & fees</span><span>${Fmt.money(quote.taxes)}</span></div><div class="pr t"><span>Total</span><span>${Fmt.money(quote.total)}</span></div>`;
  $("#nm").value = user.name;
  $("#em").value = user.email;

  const rules = {
    nm: [Validators.name, "Enter your full name."],
    em: [Validators.email, "Enter a valid email address."],
    ph: [Validators.phone, "Enter a valid phone number (9–14 digits)."],
    cd: [Validators.card, "Card number must be 16 digits."],
  };
  $("#cd").oninput = (e) =>
    (e.target.value = e.target.value
      .replace(/\D/g, "")
      .slice(0, 16)
      .replace(/(.{4})/g, "$1 ")
      .trim());

  $("#bf").onsubmit = async (e) => {
    e.preventDefault();
    $("#fe").textContent = "";
    let ok = true;
    for (const k in rules) {
      const good = rules[k][0]($("#" + k).value);
      $("#" + k).classList.toggle("bad", !good);
      $("#e" + k).textContent = good ? "" : rules[k][1];
      ok = ok && good;
    }
    if (!ok) return;
    const btn = $("#bf button");
    btn.disabled = true;
    btn.textContent = "Confirming…";
    try {
      const b = await BookingService.create({
        hotelId: hotel.id,
        checkIn,
        checkOut,
        guests,
        guest: {
          name: $("#nm").value,
          email: $("#em").value,
          phone: $("#ph").value,
        },
        cardLast4: $("#cd").value.replace(/\s/g, "").slice(-4),
      }); // never send/store the full card number
      main.innerHTML = `<div class="ok pn"><div class="ck">✓</div><h1>Booking confirmed</h1><p class="mu">${Fmt.esc(hotel.name)}, ${Fmt.esc(hotel.city)} · ${checkIn} → ${checkOut}<br>Reference <b>${b.reference}</b> · Total ${Fmt.money(b.total)}</p><div style="display:flex;gap:12px;justify-content:center;margin-top:26px;flex-wrap:wrap"><a class="btn" href="profile.html">View my trips</a><a class="btn ol" href="explore.html">Keep exploring</a></div></div>`;
      window.scrollTo(0, 0);
    } catch (err) {
      $("#fe").textContent =
        err.message + (err.details?.length ? " " + err.details.join(" ") : "");
      btn.disabled = false;
      btn.textContent = "Confirm booking";
    }
  };
})();
