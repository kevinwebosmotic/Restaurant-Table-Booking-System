import {
    createBookingDao,
    findBookingExistsDao,
    getBookingsByUserDao,
    getBookingByIdDao,
    updateBookingDao,
    getBookingsByRestaurantDao
} from "./booking.dao";
import { getRestaurantByIdDao } from "../restaurant/restaurant.dao";
import { generateAllSlots } from "../utils/slotGenerator";
import { AppError } from "../utils/AppError";

const validateDateFormat = (date: string) => {
    if (!date) throw new AppError("date is required. Format: YYYY-MM-DD", 400);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new AppError("Invalid date format. Use YYYY-MM-DD (e.g. 2026-03-15)", 400);
};

const getDayAbbr = (date: string): string => {
    const [year, month, day] = date.split("-").map(Number);
    return new Date(Date.UTC(year, month - 1, day))
        .toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" })
        .toUpperCase()
        .substring(0, 3);
};

const validateSlot = async (restaurantId: string, date: string, startTime: string, endTime: string) => {
    const restaurant: any = await getRestaurantByIdDao(restaurantId);
    if (!restaurant) throw new AppError("Restaurant not found", 404);

    const daySchedule = restaurant.openingHours.find((d: any) => d.day === getDayAbbr(date));
    if (!daySchedule) throw new AppError("Restaurant is closed on this day", 400);

    const allSlots = generateAllSlots(daySchedule.slots);
    const validSlot = allSlots.find((s: any) => s.start === startTime && s.end === endTime);
    if (!validSlot) {
        const validTimes = allSlots.map((s: any) => `${s.start}-${s.end}`).join(", ");
        throw new AppError(`Invalid slot. Valid slots for this day are: ${validTimes}`, 400);
    }
};

export const createBookingService = async (data: any) => {
    await validateSlot(data.restaurant, data.bookingDate, data.startTime, data.endTime);
    const exists = await findBookingExistsDao(data);
    if (exists) throw new AppError("This slot is already booked. Please choose a different time or table.", 400);
    return await createBookingDao(data);
};

export const getMyBookingsService = async (userId: string) => {
    return await getBookingsByUserDao(userId);
};

export const updateBookingService = async (id: string, userId: string, data: any) => {
    if (!data || Object.keys(data).length === 0) throw new AppError("No fields provided to update", 400);

    const booking: any = await getBookingByIdDao(id);
    if (!booking) throw new AppError("Booking not found", 404);
    if (booking.user.toString() !== userId) throw new AppError("Forbidden: You can only update your own bookings", 403);

    if (data.startTime || data.endTime || data.bookingDate) {
        await validateSlot(
            booking.restaurant.toString(),
            data.bookingDate || booking.bookingDate,
            data.startTime || booking.startTime,
            data.endTime || booking.endTime
        );
    }

    return await updateBookingDao(id, data);
};

export const cancelBookingService = async (id: string, userId: string) => {
    const booking: any = await getBookingByIdDao(id);
    if (!booking) throw new AppError("Booking not found", 404);
    if (booking.user.toString() !== userId) throw new AppError("Forbidden: You can only cancel your own bookings", 403);
    if (booking.status === "CANCELLED") throw new AppError("This booking is already cancelled", 400);
    return await updateBookingDao(id, { status: "CANCELLED" });
};

export const getRestaurantBookingsService = async (
    restaurantId: string,
    ownerId: string,
    date?: string,
    status?: string
) => {
    if (date) validateDateFormat(date);
    if (status && !["BOOKED", "CANCELLED"].includes(status)) {
        throw new AppError("Invalid status. Use BOOKED or CANCELLED", 400);
    }

    const restaurant: any = await getRestaurantByIdDao(restaurantId);
    if (!restaurant) throw new AppError("Restaurant not found", 404);
    if (restaurant.owner.toString() !== ownerId) throw new AppError("Forbidden: You do not own this restaurant", 403);

    const bookings = await getBookingsByRestaurantDao(restaurantId, date, status);

    const grouped: any = {};
    for (const booking of bookings as any[]) {
        const d = booking.bookingDate;
        const tableLabel = `Table ${booking.table?.tableNumber} (capacity: ${booking.table?.capacity})`;
        if (!grouped[d]) grouped[d] = {};
        if (!grouped[d][tableLabel]) grouped[d][tableLabel] = [];
        grouped[d][tableLabel].push({
            bookingId: booking._id,
            slot: `${booking.startTime}-${booking.endTime}`,
            status: booking.status,
            user: booking.user,
            contact: booking.contact
        });
    }

    return { restaurantId, total: bookings.length, bookings: grouped };
};
