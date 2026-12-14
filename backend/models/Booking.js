const mongoose = require("mongoose");

/* Visitor-created bookings saved from the Checkout page (booking.html). */
const bookingSchema = new mongoose.Schema(
  {
    hotelId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Hotel",
      required: [true, "hotelId is required"],
      index: true,
    },
    customerName: {
      type: String,
      required: [true, "customerName is required"],
      trim: true,
      minlength: [2, "customerName must be at least 2 characters"],
      maxlength: [80, "customerName must be at most 80 characters"],
    },
    email: {
      type: String,
      required: [true, "email is required"],
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, "email is not valid"],
    },
    phone: {
      type: String,
      required: [true, "phone is required"],
      trim: true,
      match: [/^\+?\d{9,14}$/, "phone must be 9-14 digits"],
    },
    checkIn: { type: Date, required: [true, "checkIn is required"] },
    checkOut: { type: Date, required: [true, "checkOut is required"] },
    guests: {
      type: Number,
      required: [true, "guests is required"],
      min: [1, "guests must be between 1 and 6"],
      max: [6, "guests must be between 1 and 6"],
    },
    subtotal: { type: Number, required: true, min: 0 },
    taxes: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 },
    reference: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["confirmed", "cancelled", "completed"],
      default: "confirmed",
    },
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false },
);

bookingSchema.set("toJSON", {
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    if (ret.hotelId && typeof ret.hotelId === "object" && (ret.hotelId._id || ret.hotelId.id)) {
      const hid = (ret.hotelId._id || ret.hotelId.id).toString();
      ret.hotel = {
        id: hid,
        name: ret.hotelId.name,
        city: ret.hotelId.city,
        country: ret.hotelId.country,
        imageUrl: ret.hotelId.imageUrl,
      };
      ret.hotelId = hid;
    } else if (ret.hotelId) {
      ret.hotelId = ret.hotelId.toString();
    }
    if (ret.checkIn instanceof Date) ret.checkIn = ret.checkIn.toISOString().slice(0, 10);
    if (ret.checkOut instanceof Date) ret.checkOut = ret.checkOut.toISOString().slice(0, 10);
    delete ret._id;
    delete ret.email; // visitor email is stored but never exposed publicly
    return ret;
  },
});

module.exports = mongoose.model("Booking", bookingSchema);
