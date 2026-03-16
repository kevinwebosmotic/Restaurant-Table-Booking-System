import { Response } from "express";
import { AuthenticatedRequest } from "../interfaces/express.interface";
import { successResponse, errorResponse } from "../utils/response";
import { AppError } from "../utils/AppError";
import {
    createBookingService,
    getMyBookingsService,
    updateBookingService,
    cancelBookingService,
    getRestaurantBookingsService
} from "./booking.service";

export const createBooking = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const booking = await createBookingService({ ...req.body, user: req.user?.id });
        return successResponse(res, booking, "Booking created successfully");
    } catch (error: any) {
        if (error instanceof AppError) return errorResponse(res, error.message, error.statusCode);
        return errorResponse(res, "Error creating booking", 500);
    }
};

export const myBookings = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const list = await getMyBookingsService(req.user?.id as string);
        if (list.length === 0) return successResponse(res, [], "You have no bookings yet");
        return successResponse(res, list, "Bookings retrieved successfully");
    } catch (error: any) {
        if (error instanceof AppError) return errorResponse(res, error.message, error.statusCode);
        return errorResponse(res, "Error fetching bookings", 500);
    }
};

export const updateBooking = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const booking = await updateBookingService(req.params.id, req.user?.id as string, req.body);
        return successResponse(res, booking, "Booking updated successfully");
    } catch (error: any) {
        if (error instanceof AppError) return errorResponse(res, error.message, error.statusCode);
        return errorResponse(res, "Error updating booking", 500);
    }
};

export const cancelBooking = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const booking = await cancelBookingService(req.params.id, req.user?.id as string);
        return successResponse(res, booking, "Booking cancelled successfully");
    } catch (error: any) {
        if (error instanceof AppError) return errorResponse(res, error.message, error.statusCode);
        return errorResponse(res, "Error cancelling booking", 500);
    }
};

export const getRestaurantBookings = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const result = await getRestaurantBookingsService(
            req.params.restaurantId,
            req.user?.id as string,
            req.query.date as string | undefined,
            req.query.status as string | undefined
        );
        if (result.total === 0) return successResponse(res, result, "No bookings found for this restaurant");
        return successResponse(res, result, "Restaurant bookings retrieved successfully");
    } catch (error: any) {
        if (error instanceof AppError) return errorResponse(res, error.message, error.statusCode);
        return errorResponse(res, "Error fetching restaurant bookings", 500);
    }
};
