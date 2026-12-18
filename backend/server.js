require("dotenv").config();
const path = require("path");
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const Hotel = require("./models/Hotel");
const Review = require("./models/Review");
const Booking = require("./models/Booking");

const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/stayscape";

const app = express();
app.disable("x-powered-by");
app.use(cors());
app.use(express.json({ limit: "1mb" }));

/* ---------- helpers ---------- */
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const fail = (res, status, message, details = []) => res.status(status).json({ status, message, details });
const isId = (id) => mongoose.Types.ObjectId.isValid(id) && String(new mongoose.Types.ObjectId(id)) === String(id);
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const toList = (v) => (Array.isArray(v) ? v : String(v ?? "").split(/[\n,]/)).map((x) => String(x).trim()).filter(Boolean);

const HOTEL_FIELDS = ["name", "city", "country", "tag", "pricePerNight", "avgRating", "reviewCount", "imageUrl", "gallery", "amenities", "description"];
function hotelPayload(body) {
  const data = {};
  for (const f of HOTEL_FIELDS) if (body[f] !== undefined) data[f] = body[f];
  if (data.gallery !== undefined) data.gallery = toList(data.gallery);
  if (data.amenities !== undefined) data.amenities = toList(data.amenities);
  return data;
}

/* ---------- Health check ---------- */
app.get("/api/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    service: "StayScape API",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

/* ---------- Hotels (main collection) ---------- */

// GET /api/hotels  — filters: q, tag (or category), city, country, minPrice, maxPrice, minRating
//                    extras: sort=rating|priceAsc|priceDesc|newest, limit
app.get("/api/hotels", wrap(async (req, res) => {
  const { q, tag, category, city, country, minPrice, maxPrice, minRating, sort, limit } = req.query;
  const filter = {};
  const exact = (v) => new RegExp(`^${escapeRegex(String(v).trim())}$`, "i");

  if (q && String(q).trim()) {
    const rx = new RegExp(escapeRegex(String(q).trim()), "i");
    filter.$or = [{ name: rx }, { city: rx }, { country: rx }, { tag: rx }];
  }
  if (tag || category) filter.tag = exact(tag || category);
  if (city) filter.city = exact(city);
  if (country) filter.country = exact(country);

  for (const [key, val] of Object.entries({ minPrice, maxPrice, minRating, limit })) {
    if (val !== undefined && val !== "" && !Number.isFinite(Number(val))) return fail(res, 400, `${key} must be a number`);
  }
  if (minPrice !== undefined && Number(minPrice) < 0) return fail(res, 400, "minPrice cannot be negative");
  if (maxPrice !== undefined && Number(maxPrice) < 0) return fail(res, 400, "maxPrice cannot be negative");
  if (minPrice !== undefined && maxPrice !== undefined && Number(minPrice) > Number(maxPrice)) return fail(res, 400, "minPrice cannot exceed maxPrice");
  if (minRating !== undefined && (Number(minRating) < 0 || Number(minRating) > 5)) return fail(res, 400, "minRating must be between 0 and 5");
  if (limit !== undefined && (Number(limit) < 1 || !Number.isInteger(Number(limit)) || Number(limit) > 100)) return fail(res, 400, "limit must be an integer between 1 and 100");
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.pricePerNight = {};
    if (minPrice !== undefined) filter.pricePerNight.$gte = Number(minPrice);
    if (maxPrice !== undefined) filter.pricePerNight.$lte = Number(maxPrice);
  }
  if (minRating !== undefined) filter.avgRating = { $gte: Number(minRating) };

  const sorts = { rating: { avgRating: -1, name: 1 }, priceAsc: { pricePerNight: 1 }, priceDesc: { pricePerNight: -1 }, newest: { createdAt: -1 } };
  if (sort && !sorts[sort]) return fail(res, 400, "sort must be one of: " + Object.keys(sorts).join(", "));

  let query = Hotel.find(filter).sort(sorts[sort] || sorts.rating);
  if (limit !== undefined) query = query.limit(Number(limit));
  const items = await query;
  res.status(200).json({ items, total: items.length });
}));

// GET /api/hotels/:id
app.get("/api/hotels/:id", wrap(async (req, res) => {
  if (!isId(req.params.id)) return fail(res, 400, "Invalid hotel id");
  const hotel = await Hotel.findById(req.params.id);
  if (!hotel) return fail(res, 404, "This stay could not be found.");
  res.status(200).json(hotel);
}));

// POST /api/hotels
app.post("/api/hotels", wrap(async (req, res) => {
  const data = hotelPayload(req.body || {});
  if (!Object.keys(data).length) return fail(res, 400, "Request body is empty");
  const hotel = await Hotel.create(data); // validation errors -> 400 (see error handler)
  res.status(201).json(hotel);
}));

// PUT /api/hotels/:id
app.put("/api/hotels/:id", wrap(async (req, res) => {
  if (!isId(req.params.id)) return fail(res, 400, "Invalid hotel id");
  const data = hotelPayload(req.body || {});
  if (!Object.keys(data).length) return fail(res, 400, "Request body is empty");
  const hotel = await Hotel.findById(req.params.id);
  if (!hotel) return fail(res, 404, "This stay could not be found.");
  hotel.set(data);
  await hotel.save();
  res.status(200).json(hotel);
}));

// DELETE /api/hotels/:id  (its reviews are deleted too)
app.delete("/api/hotels/:id", wrap(async (req, res) => {
  if (!isId(req.params.id)) return fail(res, 400, "Invalid hotel id");
  const hotel = await Hotel.findByIdAndDelete(req.params.id);
  if (!hotel) return fail(res, 404, "This stay could not be found.");
  await Review.deleteMany({ hotelId: hotel._id });
  res.status(200).json({ message: "Stay deleted", id: req.params.id });
}));

/* ---------- Reviews (second collection) ---------- */

// GET /api/reviews  — optional filter ?hotelId=
app.get("/api/reviews", wrap(async (req, res) => {
  const filter = {};
  if (req.query.hotelId !== undefined) {
    if (!isId(req.query.hotelId)) return fail(res, 400, "Invalid hotelId");
    filter.hotelId = req.query.hotelId;
  }
  const items = await Review.find(filter).sort({ createdAt: -1 });
  res.status(200).json({ items, total: items.length });
}));

// POST /api/reviews
app.post("/api/reviews", wrap(async (req, res) => {
  const { hotelId, username, email, rating, comment } = req.body || {};
  if (!hotelId) return fail(res, 400, "hotelId is required");
  if (!isId(hotelId)) return fail(res, 400, "Invalid hotelId");
  const hotel = await Hotel.findById(hotelId);
  if (!hotel) return fail(res, 404, "This stay could not be found.");

  const review = await Review.create({ hotelId, username, email, rating, comment });

  // keep the stay's average rating / review count in sync with the new review
  const count = hotel.reviewCount + 1;
  hotel.avgRating = Math.round(((hotel.avgRating * hotel.reviewCount + review.rating) / count) * 10) / 10;
  hotel.reviewCount = count;
  await hotel.save();

  res.status(201).json(review);
}));

/* ---------- Bookings (visitor-created reservations) ---------- */

const TAX_RATE = 0.12;
const isoDay = (offset = 0) => {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + offset);
  return d;
};

// GET /api/bookings  — optional filters: ?scope=upcoming|previous, ?status=, ?hotelId=
app.get("/api/bookings", wrap(async (req, res) => {
  const { scope, status, hotelId, email } = req.query;
  const filter = {};

  if (email !== undefined) {
    const cleanEmail = String(email).trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) return fail(res, 400, "Invalid email");
    filter.email = cleanEmail;
  }
  if (hotelId !== undefined) {
    if (!isId(hotelId)) return fail(res, 400, "Invalid hotelId");
    filter.hotelId = hotelId;
  }
  if (status) {
    if (!["confirmed", "cancelled", "completed"].includes(status)) {
      return fail(res, 400, "status must be one of: confirmed, cancelled, completed");
    }
    filter.status = status;
  }
  if (scope) {
    if (!["upcoming", "previous"].includes(scope)) {
      return fail(res, 400, "scope must be upcoming or previous");
    }
    const today = isoDay(0);
    if (scope === "upcoming") {
      filter.status = "confirmed";
      filter.checkOut = { $gte: today };
    } else {
      filter.$or = [{ status: { $ne: "confirmed" } }, { checkOut: { $lt: today } }];
    }
  }

  const docs = await Booking.find(filter)
    .populate("hotelId", "name city country imageUrl")
    .sort({ checkIn: -1, createdAt: -1 });

  const items = docs.map((d) => {
    const obj = d.toJSON();
    if (!obj.hotel) {
      obj.hotel = {
        id: obj.hotelId || "",
        name: "Stay no longer available",
        city: "",
        country: "",
        imageUrl: "",
      };
    }
    return obj;
  });

  res.status(200).json({ items, total: items.length });
}));

// POST /api/bookings
app.post("/api/bookings", wrap(async (req, res) => {
  const { hotelId, customerName, email, phone, checkIn, checkOut, guests } = req.body || {};
  if (!hotelId) return fail(res, 400, "hotelId is required");
  if (!isId(hotelId)) return fail(res, 400, "Invalid hotelId");

  const hotel = await Hotel.findById(hotelId);
  if (!hotel) return fail(res, 404, "This stay could not be found.");

  const rawIn = String(checkIn || "").slice(0, 10);
  const rawOut = String(checkOut || "").slice(0, 10);
  const inDate = /^\d{4}-\d{2}-\d{2}$/.test(rawIn) ? new Date(`${rawIn}T00:00:00.000Z`) : null;
  const outDate = /^\d{4}-\d{2}-\d{2}$/.test(rawOut) ? new Date(`${rawOut}T00:00:00.000Z`) : null;
  const details = [];
  if (!inDate || Number.isNaN(inDate.getTime()) || inDate.toISOString().slice(0, 10) !== rawIn) details.push("Valid checkIn date is required.");
  if (!outDate || Number.isNaN(outDate.getTime()) || outDate.toISOString().slice(0, 10) !== rawOut) details.push("Valid checkOut date is required.");
  if (inDate && outDate && !Number.isNaN(inDate.getTime()) && !Number.isNaN(outDate.getTime())) {
    if (outDate <= inDate) details.push("Check-out must be after check-in.");
    if (inDate < isoDay(0)) details.push("Check-in cannot be in the past.");
  }
  const cleanPhone = String(phone || "").replace(/\s/g, "");
  if (details.length) return fail(res, 400, "Validation failed", details);

  const clash = await Booking.findOne({
    hotelId: hotel._id,
    email: String(email || "").trim().toLowerCase(),
    status: "confirmed",
    checkIn: { $lt: outDate },
    checkOut: { $gt: inDate },
  });
  if (clash) {
    return fail(res, 409, "You already have a booking at this stay for those dates.");
  }

  const nights = Math.max(1, Math.round((outDate - inDate) / 864e5));
  const subtotal = nights * hotel.pricePerNight;
  const taxes = Math.round(subtotal * TAX_RATE);
  const total = subtotal + taxes;
  const reference = "SS-" + Math.floor(1000 + Math.random() * 9000);

  const booking = await Booking.create({
    hotelId: hotel._id,
    customerName,
    email,
    phone: cleanPhone,
    checkIn: inDate,
    checkOut: outDate,
    guests: Number(guests),
    subtotal,
    taxes,
    total,
    reference,
    status: "confirmed",
  });

  const out = booking.toJSON();
  out.hotel = {
    id: hotel._id.toString(),
    name: hotel.name,
    city: hotel.city,
    country: hotel.country,
    imageUrl: hotel.imageUrl,
  };
  res.status(201).json(out);
}));

// PATCH /api/bookings/:id/cancel
app.patch("/api/bookings/:id/cancel", wrap(async (req, res) => {
  if (!isId(req.params.id)) return fail(res, 400, "Invalid booking id");
  const booking = await Booking.findById(req.params.id);
  if (!booking) return fail(res, 404, "Booking not found.");
  if (booking.status !== "confirmed") {
    return fail(res, 409, "Only confirmed bookings can be cancelled.");
  }
  booking.status = "cancelled";
  await booking.save();
  res.status(200).json(booking);
}));

/* ---------- 404 for unknown API routes, error handler ---------- */
app.use("/api", (req, res) => fail(res, 404, `Route not found: ${req.method} ${req.originalUrl}`));

// The backend also serves the front-end, so http://localhost:3000 is the whole site.
app.use(express.static(path.join(__dirname, "..", "frontend")));

app.use((err, req, res, _next) => {
  if (err.type === "entity.parse.failed") return fail(res, 400, "Invalid JSON body");
  if (err.name === "ValidationError") {
    const details = Object.values(err.errors).map((e) => (e.name === "CastError" ? `${e.path} has an invalid value` : e.message));
    return fail(res, 400, "Validation failed", details);
  }
  if (err.name === "CastError") return fail(res, 400, `Invalid value for ${err.path}`);
  console.error(err);
  fail(res, 500, "Internal server error");
});

async function startServer() {
  try {
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 8000 });
    console.log("MongoDB connected");
    const server = app.listen(PORT, () => console.log(`StayScape running on http://localhost:${PORT}`));
    return server;
  } catch (err) {
    console.error("MongoDB connection failed:", err.message);
    process.exitCode = 1;
    throw err;
  }
}

if (require.main === module) {
  startServer().catch(() => {});
}

module.exports = { app, startServer };
