import { Document } from "mongoose";

export interface ITable extends Document {
  restaurant: string;
  tableNumber: number;
  capacity: number;
}