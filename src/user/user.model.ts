import mongoose from "mongoose";
import { UserRole } from "../enums";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, unique: true, required: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: {
    type: String,
    enum: Object.values(UserRole),
    default: UserRole.USER
  },
  refreshToken: { type: String, default: null }
}, { timestamps: true });

export default mongoose.model("User", userSchema);
