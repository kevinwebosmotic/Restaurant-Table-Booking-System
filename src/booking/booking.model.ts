import mongoose, { Schema } from "mongoose";
import { BookingStatus } from "../enums";

const BookingSchema = new Schema({

  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  restaurant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Restaurant",
    required: true
  },

  table: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Table",
    required: true
  },

  bookingDate: {
    type: String,
    required: true
  },

  contact: {
    phone: { type: String, required: true },
    email: { type: String, required: true }
  },

  startTime: { type: String, required: true },

  endTime: { type: String, required: true },

  status: {
    type: String,
    enum: Object.values(BookingStatus),
    default: BookingStatus.BOOKED
  }

}, { timestamps: true });

export default mongoose.model("Booking", BookingSchema);