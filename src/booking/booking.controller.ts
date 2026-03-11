import { Response } from "express";
import { AuthenticatedRequest } from "../interfaces/express.interface";
import {
  createBookingService,
  getMyBookingsService,
  updateBookingService,
  cancelBookingService,
  getRestaurantBookingsService
} from "./booking.service";
import { successResponse, errorResponse } from "../utils/response";

export const createBooking = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const booking = await createBookingService({
      ...req.body,
      user: req.user?.id
    });
    return successResponse(res, booking, "Booking created successfully");
  } catch (error: any) {
    if (error.message === "Slot already booked") {
      return errorResponse(res, "This slot is already booked. Please choose a different time or table.", 400);
    }
    if (error.message === "Restaurant not found") {
      return errorResponse(res, "Restaurant not found", 404);
    }
    if (error.message === "Restaurant is closed on this day") {
      return errorResponse(res, "Restaurant is closed on this day", 400);
    }
    if (error.message?.startsWith("Invalid slot")) {
      return errorResponse(res, error.message, 400);
    }
    return errorResponse(res, "Error creating booking", 500);
  }
};

export const myBookings = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const list = await getMyBookingsService(req.user?.id as string);
    if (list.length === 0) {
      return successResponse(res, [], "You have no bookings yet");
    }
    return successResponse(res, list, "Bookings retrieved successfully");
  } catch (error) {
    return errorResponse(res, "Error fetching bookings", 500);
  }
};

export const updateBooking = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.body || Object.keys(req.body).length === 0) {
      return errorResponse(res, "No fields provided to update", 400);
    }
    const booking = await updateBookingService(req.params.id, req.user?.id as string, req.body);
    return successResponse(res, booking, "Booking updated successfully");
  } catch (error: any) {
    if (error.message === "Booking not found") {
      return errorResponse(res, "Booking not found", 404);
    }
    if (error.message === "Forbidden") {
      return errorResponse(res, "Forbidden: You can only update your own bookings", 403);
    }
    if (error.message?.startsWith("Invalid slot")) {
      return errorResponse(res, error.message, 400);
    }
    return errorResponse(res, "Error updating booking", 500);
  }
};

export const cancelBooking = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const booking = await cancelBookingService(req.params.id, req.user?.id as string);
    return successResponse(res, booking, "Booking cancelled successfully");
  } catch (error: any) {
    if (error.message === "Booking not found") {
      return errorResponse(res, "Booking not found", 404);
    }
    if (error.message === "Forbidden") {
      return errorResponse(res, "Forbidden: You can only cancel your own bookings", 403);
    }
    if (error.message === "Booking already cancelled") {
      return errorResponse(res, "This booking is already cancelled", 400);
    }
    return errorResponse(res, "Error cancelling booking", 500);
  }
};

export const getRestaurantBookings = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { restaurantId } = req.params;
    const { date, status } = req.query;

    // Validate date format if provided
    if (date) {
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (!dateRegex.test(date as string)) {
        return errorResponse(res, "Invalid date format. Use YYYY-MM-DD (e.g. 2026-03-15)", 400);
      }
    }

    // Validate status filter if provided
    if (status && !["BOOKED", "CANCELLED"].includes(status as string)) {
      return errorResponse(res, "Invalid status. Use BOOKED or CANCELLED", 400);
    }

    const result = await getRestaurantBookingsService(
      restaurantId,
      req.user?.id as string,
      date as string | undefined,
      status as string | undefined
    );

    if (result.total === 0) {
      return successResponse(res, result, "No bookings found for this restaurant");
    }

    return successResponse(res, result, "Restaurant bookings retrieved successfully");
  } catch (error: any) {
    if (error.message === "Restaurant not found") {
      return errorResponse(res, "Restaurant not found", 404);
    }
    if (error.message === "Forbidden") {
      return errorResponse(res, "Forbidden: You do not own this restaurant", 403);
    }
    return errorResponse(res, "Error fetching restaurant bookings", 500);
  }
};
