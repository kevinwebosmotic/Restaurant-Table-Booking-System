import { Document } from "mongoose";

export interface IBooking extends Document {
  user: string;
  restaurant: string;
  table: string;
  bookingDate: string;  // stored as String in the model
  startTime: string;
  endTime: string;
  status: "BOOKED" | "CANCELLED";
}
