import { Response } from "express";
import { AuthenticatedRequest } from "../interfaces/express.interface";
import { successResponse, errorResponse } from "../utils/response";
import { AppError } from "../utils/AppError";
import {
    createRestaurantService,
    getRestaurantsService,
    updateRestaurantService,
    deleteRestaurantService,
    getAvailabilityService
} from "./restaurant.service";

export const createRestaurant = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const restaurant = await createRestaurantService({ ...req.body, owner: req.user?.id });
        return successResponse(res, restaurant, "Restaurant created successfully");
    } catch (error: any) {
        if (error instanceof AppError) return errorResponse(res, error.message, error.statusCode);
        return errorResponse(res, "Error creating restaurant", 500);
    }
};

export const getRestaurants = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const list = await getRestaurantsService();
        if (list.length === 0) return successResponse(res, [], "No restaurants found");
        return successResponse(res, list, "Restaurants retrieved successfully");
    } catch (error: any) {
        if (error instanceof AppError) return errorResponse(res, error.message, error.statusCode);
        return errorResponse(res, "Error retrieving restaurants", 500);
    }
};

export const updateRestaurant = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const restaurant = await updateRestaurantService(req.params.id, req.user?.id as string, req.body);
        return successResponse(res, restaurant, "Restaurant updated successfully");
    } catch (error: any) {
        if (error instanceof AppError) return errorResponse(res, error.message, error.statusCode);
        return errorResponse(res, "Error updating restaurant", 500);
    }
};

export const deleteRestaurant = async (req: AuthenticatedRequest, res: Response) => {
    try {
        await deleteRestaurantService(req.params.id, req.user?.id as string);
        return successResponse(res, null, "Restaurant deleted successfully");
    } catch (error: any) {
        if (error instanceof AppError) return errorResponse(res, error.message, error.statusCode);
        return errorResponse(res, "Error deleting restaurant", 500);
    }
};

export const getAvailability = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const result = await getAvailabilityService(req.params.restaurantId, req.query.date as string);
        return successResponse(res, result, "Availability fetched successfully");
    } catch (error: any) {
        if (error instanceof AppError) return errorResponse(res, error.message, error.statusCode);
        return errorResponse(res, "Error fetching availability", 500);
    }
};
