import { Response } from "express";
import { AuthenticatedRequest } from "../interfaces/express.interface";
import { successResponse, errorResponse } from "../utils/response";
import {
  createRestaurantService,
  getRestaurantsService,
  updateRestaurantService,
  deleteRestaurantService,
  getAvailabilityService
} from "./restaurant.service";

export const createRestaurant = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const restaurant = await createRestaurantService({
      ...req.body,
      owner: req.user?.id
    });
    return successResponse(res, restaurant, "Restaurant created successfully");
  } catch (error: any) {
    return errorResponse(res, "Error creating restaurant", 500);
  }
};

export const getRestaurants = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const list = await getRestaurantsService();
    if (list.length === 0) {
      return successResponse(res, [], "No restaurants found");
    }
    return successResponse(res, list, "Restaurants retrieved successfully");
  } catch (error) {
    return errorResponse(res, "Error retrieving restaurants", 500);
  }
};

export const updateRestaurant = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const restaurant = await updateRestaurantService(req.params.id, req.user?.id as string, req.body);
    return successResponse(res, restaurant, "Restaurant updated successfully");
  } catch (error: any) {
    if (error.message === "Restaurant not found") {
      return errorResponse(res, "Restaurant not found", 404);
    }
    if (error.message === "Forbidden") {
      return errorResponse(res, "Forbidden: You do not own this restaurant", 403);
    }
    return errorResponse(res, "Error updating restaurant", 500);
  }
};

export const deleteRestaurant = async (req: AuthenticatedRequest, res: Response) => {
  try {
    await deleteRestaurantService(req.params.id, req.user?.id as string);
    return successResponse(res, null, "Restaurant deleted successfully");
  } catch (error: any) {
    if (error.message === "Restaurant not found") {
      return errorResponse(res, "Restaurant not found", 404);
    }
    if (error.message === "Forbidden") {
      return errorResponse(res, "Forbidden: You do not own this restaurant", 403);
    }
    return errorResponse(res, "Error deleting restaurant", 500);
  }
};

export const getAvailability = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { restaurantId } = req.params;
    const { date } = req.query;

    if (!date) {
      return errorResponse(res, "date query parameter is required. Format: YYYY-MM-DD", 400);
    }

    // Validate date format
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(date as string)) {
      return errorResponse(res, "Invalid date format. Use YYYY-MM-DD (e.g. 2025-03-15)", 400);
    }

    const result = await getAvailabilityService(restaurantId, date as string);

    if ((result as any).message === "Restaurant closed on this day") {
      return successResponse(res, result, "Restaurant is closed on this day");
    }

    return successResponse(res, result, "Availability fetched successfully");
  } catch (error: any) {
    if (error.message === "Restaurant not found") {
      return errorResponse(res, "Restaurant not found", 404);
    }
    return errorResponse(res, "Error fetching availability", 500);
  }
};
