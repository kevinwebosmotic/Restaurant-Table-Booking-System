import {
    createRestaurantDao,
    getRestaurantsDao,
    updateRestaurantDao,
    deleteRestaurantDao,
    getRestaurantByIdDao,
    getTablesByRestaurantDao,
    getBookingsByRestaurantAndDateDao
} from "./restaurant.dao";
import { generateAllSlots } from "../utils/slotGenerator";
import { AppError } from "../utils/AppError";

const validateDateFormat = (date: string) => {
    if (!date) throw new AppError("date query parameter is required. Format: YYYY-MM-DD", 400);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new AppError("Invalid date format. Use YYYY-MM-DD (e.g. 2026-03-15)", 400);
};

const getDayAbbr = (date: string): string => {
    const [year, month, day] = date.split("-").map(Number);
    return new Date(Date.UTC(year, month - 1, day))
        .toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" })
        .toUpperCase()
        .substring(0, 3);
};

export const createRestaurantService = async (data: any) => {
    return await createRestaurantDao(data);
};

export const getRestaurantsService = async () => {
    return await getRestaurantsDao();
};

export const updateRestaurantService = async (id: string, ownerId: string, data: any) => {
    const restaurant: any = await getRestaurantByIdDao(id);
    if (!restaurant) throw new AppError("Restaurant not found", 404);
    if (restaurant.owner.toString() !== ownerId) throw new AppError("Forbidden: You do not own this restaurant", 403);
    return await updateRestaurantDao(id, data);
};

export const deleteRestaurantService = async (id: string, ownerId: string) => {
    const restaurant: any = await getRestaurantByIdDao(id);
    if (!restaurant) throw new AppError("Restaurant not found", 404);
    if (restaurant.owner.toString() !== ownerId) throw new AppError("Forbidden: You do not own this restaurant", 403);
    return await deleteRestaurantDao(id);
};

export const getAvailabilityService = async (restaurantId: string, date: string) => {
    validateDateFormat(date);

    const restaurant: any = await getRestaurantByIdDao(restaurantId);
    if (!restaurant) throw new AppError("Restaurant not found", 404);

    const dayAbbr = getDayAbbr(date);
    const daySchedule = restaurant.openingHours.find((d: any) => d.day === dayAbbr);
    if (!daySchedule) throw new AppError("Restaurant is closed on this day", 400);

    const allSlots = generateAllSlots(daySchedule.slots);
    const tables = await getTablesByRestaurantDao(restaurantId);
    const bookings = await getBookingsByRestaurantAndDateDao(restaurantId, date);

    const availability: any = {};
    for (const slot of allSlots) {
        const bookedTableIds = bookings
            .filter((b: any) => b.startTime === slot.start)
            .map((b: any) => b.table.toString());
        availability[`${slot.start}-${slot.end}`] = tables.filter(
            (t: any) => !bookedTableIds.includes(t._id.toString())
        );
    }

    return { date, availability };
};
