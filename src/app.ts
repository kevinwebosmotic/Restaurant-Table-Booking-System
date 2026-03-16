import express from "express";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config();

import authRoutes from "./user/user.routes";
import restaurantRoutes from "./restaurant/restaurant.routes";
import tableRoutes from "./table/table.routes";
import bookingRoutes from "./booking/booking.routes";

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/restaurants", restaurantRoutes);
app.use("/api/tables", tableRoutes);
app.use("/api/bookings", bookingRoutes);

export default app;
