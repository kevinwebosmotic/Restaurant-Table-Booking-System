
import { Router } from "express";
import { cancelBooking, createBooking, myBookings, updateBooking, getRestaurantBookings } from "./booking.controller";
import { auth } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import { bookingSchema } from "./booking.validator";
import { requireOwner } from "../middlewares/role.middleware";

const router = Router();

router.post("/", auth, validate(bookingSchema), createBooking);
router.get("/my", auth, myBookings);
router.get("/restaurant/:restaurantId", auth, requireOwner, getRestaurantBookings);
router.put("/:id", auth, updateBooking);
router.delete("/:id", auth, cancelBooking);

export default router;
