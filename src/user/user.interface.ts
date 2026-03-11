import { Document } from "mongoose";
import { UserRole } from "../enums";

export interface IUser extends Document {
  name: string;
  email: string;
  password?: string;
  role: UserRole | string;
}

