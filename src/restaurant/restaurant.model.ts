import mongoose, { Schema } from "mongoose";
import { DaysOfWeek } from "../enums";

const SlotSchema = new Schema({
  start: { type: String, required: true },
  end: { type: String, required: true }
});

const OpeningDaySchema = new Schema({
  day: {
    type: String,
    enum: Object.values(DaysOfWeek),
    required: true
  },
  slots: [SlotSchema]
});

const RestaurantSchema = new Schema({
  name: { type: String, required: true },

  address: { type: String, required: true },

  contact: { type: String, required: true },

  description: { type: String },

  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },

  openingHours: [OpeningDaySchema]

});

export default mongoose.model("Restaurant", RestaurantSchema);