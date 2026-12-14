# StayScape — Project Documentation (Stages 2–3)

## 1. Problem Statement
Travelers compare hotels across many websites, cannot see real availability, and lose track of their bookings. Small hotels lack a simple platform to list rooms and receive reservations. StayScape gives one place to search stays, check availability, book a room, and manage reservations.

## 2. Objectives
1. Let users register, log in, and keep a private profile.
2. Let users search and filter hotels by destination, price, rating and amenities.
3. Show hotel details, rooms, amenities and reviews from the database.
4. Let authenticated users book a room and prevent double-booking of the same dates.
5. Let users view, and cancel, only their own bookings; manage favorites; write reviews.
6. Deliver a secure, tested, documented full-stack application.

## 3. Scope
**In scope:** Landing page, Explore, Stay Details, Booking/Checkout, My Bookings/Profile, Login/Register; REST API; MySQL database; JWT auth; simulated payment record; Light/Dark theme.
**Out of scope:** real payment gateway, email/SMS, hotel-owner dashboard, multi-currency, real-time chat.
**Roles:** `guest` (not logged in: browse only), `user` (book, favorite, review), `admin` (manage hotels/rooms via API).

## 4. Functional Requirements
| ID | Requirement |
|---|---|
| FR-01 | Register with name, email, password (validated, password hashed with bcrypt). |
| FR-02 | Log in and receive a JWT; invalid credentials return 401. |
| FR-03 | View and update own profile. |
| FR-04 | List hotels with search (destination/name), filters (price, rating, amenities) and sorting. |
| FR-05 | View hotel details: gallery, description, amenities, rooms, reviews. |
| FR-06 | Check room availability for a date range and guest count. |
| FR-07 | Create a booking; server computes nights, subtotal, taxes (12%) and total. |
| FR-08 | Reject overlapping bookings for the same room (409 Conflict). |
| FR-09 | List own bookings (upcoming/previous) with status. |
| FR-10 | Cancel own upcoming booking; users cannot modify others' bookings (403). |
| FR-11 | Add/remove favorites; list favorites. |
| FR-12 | Create one review per completed booking; hotel rating is recalculated. |
| FR-13 | Admin can create/update/delete hotels and rooms (CRUD). |
| FR-14 | Record a simulated payment for each booking. |
| FR-15 | Light/Dark theme with saved preference. |

## 5. Non-Functional Requirements
| ID | Category | Requirement |
|---|---|---|
| NFR-01 | Security | bcrypt hashing, JWT expiry, parameterized SQL only, no secrets in frontend, CORS restricted to the frontend origin. |
| NFR-02 | Validation | All inputs validated on the server; client validation is only for convenience. |
| NFR-03 | Reliability | Booking creation runs in a DB transaction; consistent JSON errors and correct HTTP codes. |
| NFR-04 | Performance | Indexes on search/join columns; list endpoints paginated; typical response < 500 ms locally. |
| NFR-05 | Usability | Responsive (mobile/tablet/desktop), loading/empty/error states. |
| NFR-06 | Accessibility | Semantic HTML, labels, visible focus, sufficient contrast in both themes. |
| NFR-07 | Maintainability | Layered architecture, no single-file backend, commented code, `.env` configuration. |

## 6. System Architecture
```mermaid
flowchart LR
  B[Browser<br/>HTML · CSS · Vanilla JS<br/>pages / components / services / utils] -- "Fetch + JSON (JWT header)" --> A
  subgraph A[Node.js + Express]
    R[Routes] --> V[Validators] --> M[Middleware<br/>auth · role · errors] --> C[Controllers] --> SV[Services<br/>business logic] --> MD[Models<br/>SQL layer]
  end
  MD -- "mysql2 (parameterized)" --> DB[(MySQL)]
```
**Backend layout**
```
backend/
  src/
    config/        db.js, env.js
    routes/        auth, hotels, bookings, favorites, reviews
    controllers/
    services/      booking.service.js (availability, pricing, conflicts)
    models/        user, hotel, room, booking, favorite, review, payment
    middleware/    auth.js, roles.js, errorHandler.js
    validators/
    utils/         ApiError.js, response.js
  database/        schema.sql, seed.sql, setup.js
  tests/
  server.js  .env.example  package.json
```
**Frontend layout** (target): `pages/`, `components/`, `services/api.js` (+ per-resource services), `utils/`, `styles/`, `assets/`.

**Standard JSON response**
```json
{ "success": true, "data": {}, "message": "" }
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "…", "details": [] } }
```

## 7. Entity Relationship Diagram (ERD)
```mermaid
erDiagram
  USERS ||--o{ BOOKINGS : makes
  USERS ||--o{ FAVORITES : saves
  USERS ||--o{ REVIEWS : writes
  HOTELS ||--o{ ROOMS : has
  HOTELS ||--o{ FAVORITES : "saved in"
  HOTELS ||--o{ REVIEWS : receives
  HOTELS ||--o{ HOTEL_AMENITIES : offers
  AMENITIES ||--o{ HOTEL_AMENITIES : "listed in"
  ROOMS ||--o{ BOOKINGS : "booked as"
  BOOKINGS ||--o| PAYMENTS : "paid by"
  BOOKINGS ||--o| REVIEWS : "reviewed in"
  USERS { int id PK  varchar name  varchar email UK  varchar password_hash  enum role  datetime created_at }
  HOTELS { int id PK  varchar name  varchar city  varchar country  text description  varchar image_url  decimal avg_rating  int review_count  varchar tag }
  ROOMS { int id PK  int hotel_id FK  varchar name  int capacity  decimal price_per_night }
  AMENITIES { int id PK  varchar name UK }
  HOTEL_AMENITIES { int hotel_id PK_FK  int amenity_id PK_FK }
  BOOKINGS { int id PK  varchar reference UK  int user_id FK  int room_id FK  date check_in  date check_out  int guests  decimal subtotal  decimal taxes  decimal total  enum status  datetime created_at }
  REVIEWS { int id PK  int user_id FK  int hotel_id FK  int booking_id FK_UK  tinyint rating  text comment  datetime created_at }
  FAVORITES { int user_id PK_FK  int hotel_id PK_FK  datetime created_at }
  PAYMENTS { int id PK  int booking_id FK_UK  decimal amount  enum method  enum status  varchar card_last4  datetime paid_at }
```
> Note: each **room** is one bookable unit (one row = one physical room), so availability is a date-overlap check on that room.

## 8. Database Schema Design
| Table | Purpose | Keys & constraints |
|---|---|---|
| `users` | Accounts and roles | PK `id`; UNIQUE `email`; `role` ENUM(user, admin) default user |
| `hotels` | Properties shown in search | PK `id`; INDEX (`city`), (`avg_rating`) |
| `rooms` | Bookable rooms of a hotel | PK `id`; FK `hotel_id` → hotels (ON DELETE CASCADE); CHECK `price_per_night > 0`, `capacity ≥ 1` |
| `amenities` | Master list of services | PK `id`; UNIQUE `name` |
| `hotel_amenities` | Many-to-many hotels ↔ amenities | Composite PK (`hotel_id`, `amenity_id`); both FKs CASCADE |
| `bookings` | Reservations | PK `id`; UNIQUE `reference`; FK `user_id`, `room_id`; CHECK `check_out > check_in`; status ENUM(confirmed, cancelled, completed); INDEX (`room_id`, `check_in`, `check_out`), (`user_id`) |
| `payments` | Simulated payment per booking | PK `id`; UNIQUE FK `booking_id`; stores only `card_last4`, never full card number |
| `reviews` | Guest ratings | PK `id`; UNIQUE `booking_id` (one review per stay); CHECK rating 1–5 |
| `favorites` | Saved hotels | Composite PK (`user_id`, `hotel_id`) prevents duplicates |

**Business rules enforced in code + DB:** overlap check inside a transaction (`SELECT … FOR UPDATE`) — a booking conflicts when `new.check_in < existing.check_out AND new.check_out > existing.check_in` and existing status = confirmed; guests ≤ room capacity; users may cancel/review only their own bookings.

## 9. API Overview (full docs in Stage 9)
| Method | URL | Auth |
|---|---|---|
| POST | /api/auth/register · /api/auth/login | Public |
| GET/PUT | /api/users/me | User |
| GET | /api/hotels (q, minPrice, maxPrice, minRating, amenities, sort, page) | Public |
| GET | /api/hotels/:id · /api/hotels/:id/availability | Public |
| POST/PUT/DELETE | /api/hotels, /api/hotels/:id (+ rooms) | Admin |
| POST | /api/bookings | User |
| GET | /api/bookings/me | User |
| PATCH | /api/bookings/:id/cancel | Owner |
| GET/POST/DELETE | /api/favorites(/:hotelId) | User |
| POST | /api/hotels/:id/reviews | User (completed booking) |

## 10. Implementation Plan
| Stage | Output | Needs |
|---|---|---|
| 4 Frontend | Rebuild pages with `services/`, Login/Register, API-ready | Figma file for Landing |
| 5 Database | `schema.sql`, `seed.sql`, setup script | MySQL/MariaDB installed |
| 6 Backend | Layered Express API | — |
| 7 Integration | Replace localStorage data with API | Stages 5–6 |
| 8 Testing | Executed API + E2E tests with real results | Running DB |
| 9–10 | API docs, test report, README, final review | — |
