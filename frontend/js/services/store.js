/* The ONLY file allowed to touch localStorage.
   Services call Store; UI code never does. When a real backend exists, services stop
   using Store (except for the theme and the auth token). */
const Store = {
  KEYS: {
    THEME: "ss.theme",
    FAVORITES: "ss.favorites",
    BOOKINGS: "ss.bookings",
    USER: "ss.user",
    USERS: "ss.users",
    SESSION: "ss.session",
  },
  get(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v === null ? fallback : JSON.parse(v);
    } catch (e) {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      /* storage full/blocked */
    }
  },
  remove(key) {
    try {
      localStorage.removeItem(key);
    } catch (e) {}
  },
};
