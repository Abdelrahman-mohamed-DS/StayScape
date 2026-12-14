/* ApiError mirrors the JSON error the Express API returns: { status, message, details }.
   Net.request is the single fetch() wrapper used by every service that talks to the backend.
   Net.delay is only used by the few Phase 1 features that are still simulated (bookings, favorites, auth). */
class ApiError extends Error {
  constructor(status, message, details = []) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

const Net = {
  delay: (ms = 150) => new Promise((r) => setTimeout(r, ms)),

  /** Build "?a=1&b=2" from an object, skipping empty values. */
  qs(params = {}) {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(params))
      if (v !== undefined && v !== null && v !== "") p.set(k, v);
    const s = p.toString();
    return s ? "?" + s : "";
  },

  /** fetch(API_BASE + path) -> parsed JSON, or throws ApiError for network problems and non-2xx answers. */
  async request(method, path, body) {
    let res;
    try {
      res = await fetch(API_BASE + path, {
        method,
        headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
    } catch (e) {
      throw new ApiError(
        0,
        "Cannot reach the server. Start the backend (npm run dev) and open http://localhost:3000.",
      );
    }
    let data = null;
    try {
      data = await res.json();
    } catch (e) {
      /* empty or non-JSON body */
    }
    if (!res.ok)
      throw new ApiError(
        res.status,
        (data && data.message) || res.statusText || "Request failed",
        (data && data.details) || [],
      );
    return data;
  },
};
