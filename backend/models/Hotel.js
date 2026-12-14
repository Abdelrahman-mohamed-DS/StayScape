const mongoose = require("mongoose");

/* Main collection: the stays (hotels / villas / retreats) the website shows. */
const hotelSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "name is required"], trim: true, minlength: [2, "name must be at least 2 characters"], maxlength: [80, "name must be at most 80 characters"] },
    city: { type: String, required: [true, "city is required"], trim: true },
    country: { type: String, required: [true, "country is required"], trim: true },
    tag: { type: String, required: [true, "tag (category) is required"], trim: true }, // e.g. Beachfront, City, Nature
    pricePerNight: { type: Number, required: [true, "pricePerNight is required"], min: [1, "pricePerNight must be at least 1"] },
    avgRating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
    imageUrl: { type: String, required: [true, "imageUrl is required"], trim: true },
    gallery: { type: [String], default: [] },
    amenities: { type: [String], default: [] },
    description: { type: String, required: [true, "description is required"], trim: true, minlength: [10, "description must be at least 10 characters"] },
  },
  { timestamps: true },
);

// Expose Mongo's _id as "id" so the Phase 1 front-end (which already uses h.id) keeps working.
hotelSchema.set("toJSON", {
  virtuals: false,
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    return ret;
  },
});

module.exports = mongoose.model("Hotel", hotelSchema);
