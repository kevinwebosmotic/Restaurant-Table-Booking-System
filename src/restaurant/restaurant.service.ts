import {
    createRestaurantDao,
    getRestaurantsDao,
    updateRestaurantDao,
    deleteRestaurantDao,
    getRestaurantByIdDao,
    getTablesByRestaurantDao,
    getBookingsByRestaurantAndDateDao
} from "./restaurant.dao";
import { generateSlots } from "../utils/slotGenerator";

export const createRestaurantService = async (data: any) => {
    return await createRestaurantDao(data);
};

export const getRestaurantsService = async () => {
    return await getRestaurantsDao();
};

export const updateRestaurantService = async (id: string, ownerId: string, data: any) => {
    const restaurant: any = await getRestaurantByIdDao(id);
    if (!restaurant) {
        throw new Error("Restaurant not found");
    }
    if (restaurant.owner.toString() !== ownerId) {
        throw new Error("Forbidden");
    }
    return await updateRestaurantDao(id, data);
};

export const deleteRestaurantService = async (id: string, ownerId: string) => {
    const restaurant: any = await getRestaurantByIdDao(id);
    if (!restaurant) {
        throw new Error("Restaurant not found");
    }
    if (restaurant.owner.toString() !== ownerId) {
        throw new Error("Forbidden");
    }
    return await deleteRestaurantDao(id);
};

export const getAvailabilityService = async (restaurantId: string, date: string) => {
    const restaurant: any = await getRestaurantByIdDao(restaurantId);

    if (!restaurant) {
        throw new Error("Restaurant not found");
    }

    // Parse date as UTC to avoid timezone-shifting the day
    const [year, month, day] = date.split("-").map(Number);
    const utcDate = new Date(Date.UTC(year, month - 1, day));
    const dayAbbr = utcDate.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" }).toUpperCase().substring(0, 3);

    const daySchedule = restaurant.openingHours.find((d: any) => d.day === dayAbbr);

    if (!daySchedule) {
        return { message: "Restaurant closed on this day" };
    }

    const allSlots: any[] = [];
    for (const slot of daySchedule.slots) {
        const slots = generateSlots(slot.start, slot.end);
        allSlots.push(...slots);
    }

    const tables = await getTablesByRestaurantDao(restaurantId);
    const bookings = await getBookingsByRestaurantAndDateDao(restaurantId, date);

    const availability: any = {};

    for (const slot of allSlots) {
        const bookedTables = bookings
            .filter((b: any) => b.startTime === slot.start)
            .map((b: any) => b.table.toString());

        const freeTables = tables.filter((t: any) => !bookedTables.includes(t._id.toString()));
        availability[slot.start + "-" + slot.end] = freeTables;
    }

    return { date, availability };
};
