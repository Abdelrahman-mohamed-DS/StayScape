/* Bookings + pricing — backed by the Express / MongoDB REST API (/api/bookings).
   Statuses match the DB enum: confirmed | cancelled | completed. */
const TAX_RATE = 0.12;
const BookingService = {
  /** Price calculation based on live stay price from the API. */
  async quote({ hotelId, checkIn, checkOut }) {
    const h = await HotelService.getById(hotelId);
    const nights = Fmt.nights(checkIn, checkOut);
    const subtotal = nights * h.pricePerNight,
      taxes = Math.round(subtotal * TAX_RATE);
    return {
      nights,
      pricePerNight: h.pricePerNight,
      subtotal,
      taxes,
      total: subtotal + taxes,
    };
  },

  /** POST /api/bookings -> 201 | 400 | 404 | 409 */
  async create({ hotelId, checkIn, checkOut, guests, guest, cardLast4 }) {
    const details = [];
    if (Fmt.nights(checkIn, checkOut) < 1)
      details.push("Check-out must be after check-in.");
    if (checkIn < Fmt.addDays(0))
      details.push("Check-in cannot be in the past.");
    if (!(guests >= 1 && guests <= 6))
      details.push("Guests must be between 1 and 6.");
    if (!Validators.name(guest?.name)) details.push("Enter your full name.");
    if (!Validators.email(guest?.email))
      details.push("Enter a valid email address.");
    if (!Validators.phone(guest?.phone))
      details.push("Enter a valid phone number.");
    if (!/^\d{4}$/.test(cardLast4 || ""))
      details.push("Payment details are invalid.");
    if (details.length)
      throw new ApiError(400, "Please fix the highlighted details.", details);

    return Net.request("POST", "/bookings", {
      hotelId,
      customerName: guest.name.trim(),
      email: guest.email.trim(),
      phone: guest.phone.trim(),
      checkIn,
      checkOut,
      guests,
    });
  },

  /** GET /api/bookings?scope=upcoming|previous */
  async listMine({ scope = "upcoming", email } = {}) {
    const { items } = await Net.request("GET", "/bookings" + Net.qs({ scope, email }));
    return items;
  },

  /** PATCH /api/bookings/:id/cancel -> 200 | 400 | 404 | 409 */
  cancel(id) {
    return Net.request("PATCH", "/bookings/" + encodeURIComponent(id) + "/cancel");
  },
};
