# StayScape — Front-End Architecture & Backend Compatibility

Phase 1 is **front-end only**: no backend is implemented. The code is organised so the mock data layer can be replaced by Node.js/Express/MySQL REST calls without touching any page or component.

## Layers
```
js/
  data/mockData.js        the only hard-coded records (MOCK_HOTELS, MOCK_REVIEWS, …)
  services/
    http.js               ApiError + Net (simulated latency; future fetch wrapper)
    store.js              the ONLY file that uses localStorage
    hotelService.js       hotels, reviews
    bookingService.js     pricing, validation, conflicts, create/list/cancel
    favoriteService.js    favorites
    authService.js        current user / profile
  components/layout.js    header, footer, theme, toast, hotel card, loading/error/empty states
  pages/*.js              one controller per HTML page (UI only, calls services)
  utils/                  format.js (DOM + formatting), validators.js (shared rules)
```
Rules: pages → services → (Store | mockData). Pages never touch `localStorage` or `MOCK_*`. Every service method is `async` and throws `ApiError(status, message, details)`, exactly like a real HTTP client will.

## Data model (matches the planned MySQL tables, camelCase JSON)
| Entity | Fields |
|---|---|
| Hotel | id, name, city, country, tag, pricePerNight, avgRating, reviewCount, imageUrl, gallery[], amenities[], description |
| Review | id, userName, rating, comment |
| Booking | id, reference, userId, hotelId, checkIn, checkOut, guests, subtotal, taxes, total, status (`confirmed`\|`cancelled`\|`completed`), createdAt |
| User | id, name, email, role |
| Favorite | userId + hotelId (service exposes hotel ids) |

## Service → future endpoint map
| Service method | Future REST endpoint | Errors mirrored |
|---|---|---|
| HotelService.list(filters) | GET /api/hotels?q&maxPrice&minRating&sort | — |
| HotelService.getById(id) | GET /api/hotels/:id | 404 |
| HotelService.getReviews(id) | GET /api/hotels/:id/reviews | — |
| BookingService.quote(…) | GET /api/hotels/:id/quote | 404 |
| BookingService.create(…) | POST /api/bookings | 422, 404, 409 |
| BookingService.listMine({scope}) | GET /api/bookings/me?scope= | — |
| BookingService.cancel(id) | PATCH /api/bookings/:id/cancel | 404, 403, 409 |
| FavoriteService.ids()/list()/toggle(id) | GET /api/favorites · POST/DELETE /api/favorites/:hotelId | — |
| AuthService.getCurrentUser()/updateProfile() | GET/PUT /api/users/me | 422 |

## How to switch to the API later
1. Add `Net.request(method, url, body)` in `http.js` (fetch + `Authorization` header, throw `ApiError` for non-2xx).
2. Replace each service body with one `Net.request` call (comment above each method names the endpoint).
3. Remove `mockData.js`; keep `store.js` only for the theme and auth token.
Pages and components stay unchanged.

## Verification performed
`node /tmp`-style harness ran the service layer with a localStorage stub: **23/23 passed** (search, filters, sorting, 404, quote math, booking, conflict 409, validation 422, ownership/state errors on cancel, favorites, profile). **Not yet done:** in-browser testing of the pages (DOM/visuals/responsive) and Figma matching.
