/* npm run seed — wipes collections and fills them with the data from data.js */
require("dotenv").config();
const mongoose = require("mongoose");
const Hotel = require("./models/Hotel");
const Review = require("./models/Review");
const Booking = require("./models/Booking");
const { hotels, reviews, bookings } = require("./data");

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/stayscape";
const dayDate = (offset) => {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + offset);
  return d;
};

(async () => {
  try {
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 8000 });
    console.log("Connected to MongoDB:", MONGO_URI);

    await Booking.deleteMany({});
    await Review.deleteMany({});
    await Hotel.deleteMany({});

    const created = await Hotel.insertMany(hotels);
    const byName = new Map(created.map((h) => [h.name, h]));
    const docs = reviews.map(([hotel, username, email, rating, comment]) => ({
      hotelId: byName.get(hotel)._id,
      username,
      email,
      rating,
      comment,
    }));
    await Review.insertMany(docs);

    const bookingDocs = bookings.map(([hotelName, customerName, email, phone, inOff, outOff, guests, status, reference]) => {
      const h = byName.get(hotelName);
      const nights = Math.max(1, outOff - inOff);
      const subtotal = nights * h.pricePerNight;
      const taxes = Math.round(subtotal * 0.12);
      return {
        hotelId: h._id,
        customerName,
        email,
        phone,
        checkIn: dayDate(inOff),
        checkOut: dayDate(outOff),
        guests,
        subtotal,
        taxes,
        total: subtotal + taxes,
        reference,
        status,
      };
    });
    await Booking.insertMany(bookingDocs);

    console.log(`Seeded ${created.length} hotels, ${docs.length} reviews, and ${bookingDocs.length} bookings.`);
  } catch (err) {
    console.error("Seeding failed:", err.message);
    console.error("Is MongoDB running? Check MONGO_URI in backend/.env");
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
