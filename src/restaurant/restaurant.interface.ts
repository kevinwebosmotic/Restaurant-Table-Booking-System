import { Document } from "mongoose";

export interface IOpeningSlot {
  start: string;
  end: string;
}

export interface IOpeningDay {
  day: string;
  slots: IOpeningSlot[];
}

export interface IRestaurant extends Document {
  name: string;
  address: string;
  contact: string;
  description: string;
  owner: string;
  openingHours: IOpeningDay[];
}