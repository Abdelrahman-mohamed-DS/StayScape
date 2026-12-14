# StayScape — Premium Stays & Experiences (Phase 2)

StayScape is a hotel / villa booking website. **Phase 1** was the front-end design (landing, explore, details, booking, profile, login/register, light & dark mode).
**Phase 2** turns it into a full-stack web application: an **Express + MongoDB** back-end stores the stays and the visitors' reviews, and every page loads its data from the REST API with `fetch()`. Everything you add, edit or delete is saved permanently in MongoDB and is still there after restarting the server.

## Team

| Full name | Student ID | Main contribution |
|-----------|-----------|-------------------|
| عبدالرحمن محمد ابراهيم (Team Leader) | 2401241678 | Manage page (add / edit / delete) |
| محمد اشرف سعد | 2401244065 | Express API routes + error handling |
| عمر خالد محمد | 2401244613 | seed.js + database integration |
| عمر غريب ابراهيم | 2401243067 | Frontend fetch layer (services) |
| عمر محمد ابراهيم | 2401245460 | Landing + Listing pages |
| عبدالله ابوالدهب خلاف | 2401245052 | Details page + Reviews form |
| Abdullah Ashraf said Elsayed | 2401241906 | Booking + My trips pages |
| Ammar Yasser Zaki Mohamed Mahmoud | 2401249162 | MongoDB + Mongoose models |
| Mohamed Asaad Mohamed | 2401242242 | Testing + documentation |

## Tech stack

| Layer | Technology |
|-------|-----------|
| Front-end | HTML5, CSS3 (design tokens, light/dark theme), vanilla JavaScript (`fetch()`, no frameworks) |
| Back-end | Node.js, Express 4, CORS, dotenv |
| Database | MongoDB with Mongoose 8 |
| Dev tools | nodemon |

## Project structure

```
StayScape/
├── backend/
│   ├── server.js          Express app + all API routes + error handling
│   ├── seed.js            npm run seed  → fills MongoDB
│   ├── data.js            12 stays + 14 reviews + 5 bookings used by seed.js
│   ├── package.json
│   ├── .env.example       copy to .env (git-ignored)
│   └── models/
│       ├── Hotel.js       main collection
│       ├── Review.js      visitor collection (reviews)
│       └── Booking.js     visitor collection (bookings)
├── frontend/
│   ├── index.html         Landing page
│   ├── pages/             explore (listing), details, manage, booking, profile, login, register
│   ├── css/style.css      Phase 1 design (light + dark)
│   └── js/                config, services (fetch layer), components, pages
├── docs/screenshots/
├── README.md
└── .gitignore             node_modules/  and  .env
```

The Express server also serves the `frontend/` folder, so the whole site runs on **http://localhost:3000**.

## How to run

**Requirements:** [Node.js](https://nodejs.org) 18+ and [MongoDB](https://www.mongodb.com/try/download/community) running locally (default `mongodb://127.0.0.1:27017`) — or a free MongoDB Atlas connection string.

```bash
cd backend
npm install        # 1. install dependencies
npm run seed       # 2. fill MongoDB (12 stays + 14 reviews)
npm run dev        # 3. start the server (nodemon)
```

Then open **http://localhost:3000**.

### Environment variables (`backend/.env`)

Copy `backend/.env.example` to `backend/.env`:

| Variable | Default | Meaning |
|----------|---------|---------|
| `PORT` | `3000` | Port of the web server |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/stayscape` | MongoDB connection string (local or Atlas) |

If `.env` is missing the defaults above are used. `.env` is listed in `.gitignore` and is never uploaded.

> If you open the HTML files with VS Code Live Server instead, the front-end automatically calls the API on `http://localhost:3000/api` (CORS is enabled).

## Database

**`hotels`** (main collection) — `name`\*, `city`\*, `country`\*, `tag`\* (category), `pricePerNight`\*, `avgRating`, `reviewCount`, `imageUrl`\*, `gallery[]`, `amenities[]`, `description`\*, `createdAt`, `updatedAt`

**`reviews`** (created by visitors) — `hotelId`\* (ref → hotels), `username`\*, `email`\*, `rating`\* (1–5), `comment`\*, `createdAt`

**`bookings`** (created by visitors) — `hotelId`\* (ref → hotels), `customerName`\*, `email`\*, `phone`\*, `checkIn`\*, `checkOut`\*, `guests`\* (1–6), `subtotal`\*, `taxes`\*, `total`\*, `reference`\*, `status`, `createdAt`

\* required. The visitor's e-mail is stored but never returned by the API.

## API routes

Base URL: `http://localhost:3000/api`

| Method | Route | Description | Success | Errors |
|--------|-------|-------------|---------|--------|
| GET | `/hotels` | All stays. Filters: `q` (name/city/country/tag), `tag` (or `category`), `city`, `country`, `minPrice`, `maxPrice`, `minRating`; also `sort` = `rating` \| `priceAsc` \| `priceDesc` \| `newest`, `limit` | 200 | 400 invalid filter value |
| GET | `/hotels/:id` | One stay | 200 | 400 invalid id · 404 not found |
| POST | `/hotels` | Add a stay | 201 | 400 missing / invalid data |
| PUT | `/hotels/:id` | Edit a stay | 200 | 400 invalid id or data · 404 not found |
| DELETE | `/hotels/:id` | Delete a stay (and its reviews) | 200 | 400 invalid id · 404 not found |
| GET | `/reviews` | All reviews (optional `?hotelId=`) | 200 | 400 invalid hotelId |
| POST | `/reviews` | Add a review (updates the stay's rating) | 201 | 400 missing / invalid data · 404 stay not found |
| GET | `/bookings` | All bookings (optional `?scope=upcoming\|previous`, `?status=`, `?hotelId=`) | 200 | 400 invalid filter |
| POST | `/bookings` | Create a booking (calculates pricing & checks conflicts) | 201 | 400 invalid data · 404 stay not found · 409 date conflict |
| PATCH | `/bookings/:id/cancel` | Cancel a confirmed booking | 200 | 400 invalid id · 404 not found · 409 already cancelled |

Errors always look like `{ "status": 400, "message": "Validation failed", "details": ["city is required"] }`.

Examples: `GET /api/hotels?tag=Boutique` · `GET /api/hotels?q=egypt&maxPrice=200&sort=priceAsc`

## Pages and how they use the API

| Page | File | API usage |
|------|------|-----------|
| Landing | `index.html` | Featured stays + popular destinations ← `GET /api/hotels` |
| Listing | `pages/explore.html` | All stays with search / category / price / rating / sort filters ← `GET /api/hotels?...` |
| Details | `pages/details.html?id=…` | `GET /api/hotels/:id`, `GET /api/reviews?hotelId=`, review form → `POST /api/reviews` |
| Booking | `pages/booking.html?id=…` | Checkout form → `POST /api/bookings` |
| My trips | `pages/profile.html` | Upcoming & previous bookings ← `GET /api/bookings?scope=…`, cancel → `PATCH /api/bookings/:id/cancel` |
| Manage | `pages/manage.html` | Add / Edit / Delete → `POST`, `PUT`, `DELETE /api/hotels` |

Favorites and the demo login from Phase 1 remain in the browser (`localStorage`), while stays, reviews, and bookings are stored in MongoDB.

## Testing persistence

1. `npm run seed`, `npm run dev`, open the **Manage** page and add a stay.
2. It appears in **Explore**. Stop the server (`Ctrl+C`) and start it again (`npm run dev`).
3. The stay is still there — it lives in MongoDB, not in a JavaScript array.

## Screenshots

| | Light | Dark |
|---|---|---|
| Landing | ![](docs/screenshots/landing-light.png) | ![](docs/screenshots/landing-dark.png) |
| Listing | ![](docs/screenshots/listing-light.png) | ![](docs/screenshots/listing-dark.png) |
| Details + review form | ![](docs/screenshots/details-light.png) | ![](docs/screenshots/details-dark.png) |
| My trips | ![](docs/screenshots/trips-light.png) | ![](docs/screenshots/trips-dark.png) |
| Manage | ![](docs/screenshots/manage-light.png) | ![](docs/screenshots/manage-dark.png) |
