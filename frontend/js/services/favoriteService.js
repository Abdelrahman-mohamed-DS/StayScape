/* Favorites.  FUTURE API: GET /api/favorites, POST /api/favorites/:hotelId, DELETE /api/favorites/:hotelId */
const FavoriteService = {
  _ids: () => Store.get(Store.KEYS.FAVORITES, []),
  /** @returns {Promise<string[]>} ids of favorite hotels */
  async ids() {
    await Net.delay(30);
    return this._ids();
  },
  /** @returns {Promise<Object[]>} full hotel objects */
  async list() {
    const ids = this._ids(),
      { items } = await HotelService.list();
    return items.filter((h) => ids.includes(h.id));
  },
  /** @returns {Promise<{hotelId:string,favorited:boolean}>} */
  async toggle(hotelId) {
    await Net.delay(60);
    const id = String(hotelId),
      ids = this._ids(),
      favorited = !ids.includes(id);
    Store.set(
      Store.KEYS.FAVORITES,
      favorited ? [...ids, id] : ids.filter((x) => x !== id),
    );
    return { hotelId: id, favorited };
  },
};
