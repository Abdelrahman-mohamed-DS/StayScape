# StayScape — Hotel Booking & Discovery Platform

## Tech stack

| Layer | Technology |
|---|---|
| Front-end | HTML5, CSS3, vanilla JavaScript, `fetch()` |
| Back-end | Node.js, Express 4, CORS, dotenv |
| Database | MongoDB with Mongoose 8 |
| Development | nodemon, npm workspaces |

No front-end framework, page builder, Firebase, or `json-server` is used.

## Project structure

```text
StayScape/
├── backend/
│   ├── models/
│   │   ├── Hotel.js           # Main collection
│   │   ├── Review.js          # Visitor-created second collection
│   │   └── Booking.js         # Reservations
│   ├── .env.example
│   ├── data.js                # Seed source data
│   ├── seed.js                # Seeds MongoDB
│   ├── server.js              # Express API and static front-end hosting
│   └── package.json
├── frontend/
│   ├── assets/                # Local StayScape photos and image fallbacks
│   ├── css/style.css
│   ├── js/
│   │   ├── components/        # Shared navigation, footer, UI components
│   │   ├── pages/              # Page-specific interactions
│   │   ├── services/           # fetch() API services and local preferences
│   │   └── utils/
│   ├── pages/                  # Explore, Details, Booking, Manage, Profile, Login, Register
│   └── index.html              # Figma-based landing page
├── docs/
│   ├── phase1/                  # Phase 1 front-end notes
│   └── screenshots/             # Light/dark page screenshots
├── package.json                # Root npm workspace commands
├── package-lock.json
├── README.md
└── .gitignore
```

The Express server hosts the frontend as well as the API. After starting it, open `http://localhost:3000`.

## Requirements and run instructions

Install **Node.js 18 or later** and start a local **MongoDB** service, or provide a MongoDB Atlas connection string.

From the project root:

```bash
# 1. Install dependencies for the backend workspace
npm install

# Optional: run the dependency-free project integrity checks
npm run check

# 2. Configure MongoDB (first run only)
cp backend/.env.example backend/.env
# Edit backend/.env if your MongoDB URI or port differs from the defaults.

# 3. Seed the database with sample stays, reviews, and example bookings
npm run seed

# 4. Start the development server
npm run dev
```

Then open **http://localhost:3000**. For a production-style start, use `npm start`.

### Environment variables

The optional file is `backend/.env` (copy from `backend/.env.example`).

| Variable | Default | Description |
|---|---|---|
| `PORT` | `3000` | HTTP server port |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/stayscape` | Local MongoDB or MongoDB Atlas connection string |

The `.env` file and all `node_modules` directories are ignored by Git. Do not commit credentials or connection strings.

## Database models

### `hotels` — main collection

The main collection contains 12 realistic seeded stays. Fields include `name`*, `city`*, `country`*, `tag`*, `pricePerNight`*, `avgRating`, `reviewCount`, `imageUrl`*, `gallery[]`, `amenities[]`, `description`*, and timestamps.

### `reviews` — visitor-created second collection

Visitors submit reviews on a hotel's Details page. Fields include `hotelId`*, `username`*, `email`*, `rating`* (1–5), `comment`*, and `createdAt`. The API does not expose the reviewer's email in public responses. A new review also recalculates the related hotel's average rating and review count.

### `bookings` — visitor-created reservations

Reservations store `hotelId`*, `customerName`*, `email`*, `phone`*, `checkIn`*, `checkOut`*, `guests`* (1–6), `subtotal`*, `taxes`*, `total`*, `reference`*, `status`, and `createdAt`. Pricing is calculated by the backend from the current hotel rate; overlapping confirmed reservations for the same hotel/email are rejected.

`*` indicates a required field.

## API reference

Base URL: `http://localhost:3000/api`

| Method | Route | Description | Expected errors |
|---|---|---|---|
| GET | `/health` | API and MongoDB connection status | — |
| GET | `/hotels` | List stays. Filters: `q`, `tag`/`category`, `city`, `country`, `minPrice`, `maxPrice`, `minRating`; sort: `rating`, `priceAsc`, `priceDesc`, `newest`; optional `limit` | 400 invalid filter |
| GET | `/hotels/:id` | Get one stay | 400 invalid ID; 404 not found |
| POST | `/hotels` | Create a stay | 400 missing/invalid data |
| PUT | `/hotels/:id` | Update a stay | 400 invalid ID/data; 404 not found |
| DELETE | `/hotels/:id` | Delete a stay and its reviews | 400 invalid ID; 404 not found |
| GET | `/reviews` | List reviews; optional `?hotelId=` filter | 400 invalid hotel ID |
| POST | `/reviews` | Create a visitor review and update hotel rating | 400 missing/invalid data; 404 stay not found |
| GET | `/bookings` | List bookings; optional `scope=upcoming\|previous`, `status`, and `hotelId` filters | 400 invalid filter |
| POST | `/bookings` | Create a booking; backend calculates total and checks date conflicts | 400 invalid data; 404 stay not found; 409 conflict |
| PATCH | `/bookings/:id/cancel` | Cancel a confirmed booking | 400 invalid ID; 404 not found; 409 cannot cancel |

API errors use a consistent JSON shape:

```json
{
  "status": 400,
  "message": "Validation failed",
  "details": ["city is required"]
}
```

## Pages and data flow

| Page | File | Data and actions |
|---|---|---|
| Landing | `frontend/index.html` | Featured hotel cards from `GET /api/hotels`; guest testimonials from `GET /api/reviews`; light/dark theme toggle |
| Listing | `frontend/pages/explore.html` | Fetches all stays and applies search, category, price, rating, and sort filters |
| Details | `frontend/pages/details.html?id=…` | Fetches one hotel and its reviews; visitor review form submits with `POST /api/reviews` |
| Booking | `frontend/pages/booking.html?id=…` | Fetches the selected hotel and creates reservations with `POST /api/bookings` |
| Manage | `frontend/pages/manage.html` | Adds, edits, and deletes hotels using POST, PUT, and DELETE |
| My trips | `frontend/pages/profile.html` | Fetches upcoming/previous reservations and supports cancellation |
| Login / Register | `frontend/pages/login.html`, `register.html` | Demonstration client-side account flow; not a server-authentication system |

Hotel listings, details, reviews, bookings, and management data are fetched from the Express API. Theme preference, favorites, and the demonstration login/profile remain browser-local; there is no claim of server-side user authentication.

## Screenshots

| Page | Light | Dark |
|---|---|---|
| Landing | ![StayScape landing page — light](docs/screenshots/landing-light.png) | ![StayScape landing page — dark](docs/screenshots/landing-dark.png) |
| Listing | ![StayScape listing — light](docs/screenshots/listing-light.png) | ![StayScape listing — dark](docs/screenshots/listing-dark.png) |
| Details | ![StayScape details — light](docs/screenshots/details-light.png) | ![StayScape details — dark](docs/screenshots/details-dark.png) |
| Manage | ![StayScape manage — light](docs/screenshots/manage-light.png) | ![StayScape manage — dark](docs/screenshots/manage-dark.png) |

## Team & Roles

| # | Member | Feature / Role | Responsibilities | Key Files & Endpoints |
|---|---|---|---|---|
| 01 | **Abdelrahman Mohamed Ibrahim** | Landing & Popular Destinations | Show top 4 hotels by rating, extract top 4 destinations, quick search bar | `index.html`, `home.js` · `GET /api/hotels?sort=rating` |
| 02 | **Abdullah Ashraf** | Search, Filtering & Sorting | Regex search (`name`/`city`/`country`/`category`), max price slider, category, rating, and sorting | `explore.html`, `explore.js`, `hotelService.js` · `GET /api/hotels` |
| 03 | **Abdullah Abo El-Dahab** | Stay Details, Gallery & Live Quote | Hotel details by ID, image gallery, amenities, live price calculation (12% tax) | `details.html`, `details.js`, `BookingService.js` · `GET /api/hotels/:id` |
| 04 | **Omar Gharib Ibrahim** | Guest Reviews & Auto-Rating | Display reviews, add new review (hiding email), auto-calculate `avgRating` & `reviewCount` | `details.js`, `models/Review.js` · `GET & POST /api/reviews` |
| 05 | **Mohamed Asaad** | Booking Checkout & Conflict Prevention | Booking form, format & mask card number, generate ref (`SS-XXXX`), prevent overlapping bookings | `booking.html`, `booking.js`, `models/Booking.js` · `POST /api/bookings` |
| 06 | **Ammar Yasser** | My Trips & Booking Cancellation | Upcoming/previous trips, cancel confirmed booking, update status to `cancelled` | `profile.html`, `profile.js` · `GET /api/bookings?scope=…`, `PATCH /api/bookings/:id/cancel` |
| 07 | **Mohamed Ashraf Saad** | Admin: Create & Update Stays | Add new hotel, load & edit existing stays, validate links & data, save to MongoDB | `manage.html`, `manage.js` · `POST & PUT /api/hotels` |
| 08 | **Omar Khaled Mohamed** | Delete Stays & Database Seeding | Delete hotel + cascade delete related reviews, seed initial data (12 hotels, 14 reviews, 5 bookings) | `manage.js`, `models/Hotel.js`, `seed.js`, `data.js` · `DELETE /api/hotels/:id` |
| 09 | **Omar Mohamed Ibrahim** | Favorites, Auth & Dark/Light Theme | Add/remove favorites, favorites page, demo login/register, dark/light mode toggle | `layout.js`, `favoriteService.js`, `authService.js`, `login.html`, `register.html`, `store.js` |