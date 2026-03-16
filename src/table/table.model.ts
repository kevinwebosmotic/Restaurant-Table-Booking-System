import mongoose from "mongoose";

const tableSchema = new mongoose.Schema({
  restaurant: { type: mongoose.Schema.Types.ObjectId, ref: "Restaurant", required: true },
  tableNumber: { type: Number, required: true },
  capacity: { type: Number, required: true }
}, { timestamps: true });

// Compound unique index: tableNumber must be unique PER restaurant
tableSchema.index({ restaurant: 1, tableNumber: 1 }, { unique: true });

export default mongoose.model("Table", tableSchema);
