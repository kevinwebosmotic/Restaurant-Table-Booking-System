
import { Router } from "express";
import { createRestaurant, deleteRestaurant, getAvailability, getRestaurants, updateRestaurant } from "./restaurant.controller";
import { auth } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import { restaurantSchema } from "./restaurant.validator";
import { requireOwner } from "../middlewares/role.middleware";

const router = Router();

router.post("/", auth, requireOwner, validate(restaurantSchema), createRestaurant);
router.get("/", getRestaurants);
router.put("/:id", auth, requireOwner, validate(restaurantSchema), updateRestaurant);
router.delete("/:id", auth, requireOwner, deleteRestaurant);
router.get("/:restaurantId/availability", getAvailability);
export default router;
