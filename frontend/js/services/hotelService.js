/* Hotel + review data access — every method is a real fetch() to the Express API (MongoDB behind it). */
const HotelService = {
  /** GET /api/hotels?q=&tag=&maxPrice=&minRating=&sort=&limit=  ->  { items, total } */
  list({ q, tag, maxPrice, minRating, sort, limit } = {}) {
    return Net.request(
      "GET",
      "/hotels" +
        Net.qs({
          q: (q || "").trim(),
          tag,
          maxPrice: Number.isFinite(maxPrice) ? maxPrice : "",
          minRating: minRating > 0 ? minRating : "",
          sort,
          limit,
        }),
    );
  },
  /** GET /api/hotels/:id  (400 bad id, 404 missing) */
  getById(id) {
    return Net.request("GET", "/hotels/" + encodeURIComponent(id));
  },
  /** POST /api/hotels */
  create(data) {
    return Net.request("POST", "/hotels", data);
  },
  /** PUT /api/hotels/:id */
  update(id, data) {
    return Net.request("PUT", "/hotels/" + encodeURIComponent(id), data);
  },
  /** DELETE /api/hotels/:id */
  remove(id) {
    return Net.request("DELETE", "/hotels/" + encodeURIComponent(id));
  },
  /** GET /api/reviews?hotelId=  ->  array of reviews (newest first) */
  async getReviews(hotelId) {
    const { items } = await Net.request("GET", "/reviews" + Net.qs({ hotelId }));
    return items;
  },
  /** POST /api/reviews  (second collection — created by the visitor) */
  addReview(data) {
    return Net.request("POST", "/reviews", data);
  },
};
