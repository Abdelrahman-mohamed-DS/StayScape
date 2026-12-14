const mongoose = require("mongoose");

/* Second collection: reviews written by visitors through the form on the details page. */
const reviewSchema = new mongoose.Schema(
  {
    hotelId: { type: mongoose.Schema.Types.ObjectId, ref: "Hotel", required: [true, "hotelId is required"], index: true },
    username: { type: String, required: [true, "username is required"], trim: true, minlength: [2, "username must be at least 2 characters"], maxlength: [40, "username must be at most 40 characters"] },
    email: {
      type: String,
      required: [true, "email is required"],
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, "email is not valid"],
    },
    rating: { type: Number, required: [true, "rating is required"], min: [1, "rating must be 1-5"], max: [5, "rating must be 1-5"] },
    comment: { type: String, required: [true, "comment is required"], trim: true, minlength: [5, "comment must be at least 5 characters"], maxlength: [500, "comment must be at most 500 characters"] },
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false },
);

reviewSchema.set("toJSON", {
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    ret.hotelId = ret.hotelId.toString();
    delete ret._id;
    delete ret.email; // visitors' emails are stored but never exposed publicly
    return ret;
  },
});

module.exports = mongoose.model("Review", reviewSchema);
