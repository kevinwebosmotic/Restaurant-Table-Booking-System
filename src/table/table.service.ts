import {
    createTableDao,
    getTablesByRestaurantDao,
    updateTableDao,
    deleteTableDao
} from "./table.dao";
import { getRestaurantByIdDao } from "../restaurant/restaurant.dao";

export const createTableService = async (data: any, ownerId: string) => {
    // Verify the restaurant exists and belongs to this owner
    const restaurant: any = await getRestaurantByIdDao(data.restaurant);
    if (!restaurant) {
        throw new Error("Restaurant not found");
    }
    if (restaurant.owner.toString() !== ownerId) {
        throw new Error("Forbidden");
    }
    return await createTableDao(data);
};

export const getTablesService = async (restaurantId: string) => {
    return await getTablesByRestaurantDao(restaurantId);
};

export const updateTableService = async (id: string, data: any) => {
    const table = await updateTableDao(id, data);
    if (!table) {
        throw new Error("Table not found");
    }
    return table;
};

export const deleteTableService = async (id: string) => {
    const table = await deleteTableDao(id);
    if (!table) {
        throw new Error("Table not found");
    }
    return table;
};
