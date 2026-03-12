import {
    createTableDao,
    getTablesByRestaurantDao,
    findTableByNumberDao,
    getTableByIdDao,
    updateTableDao,
    deleteTableDao
} from "./table.dao";
import { getRestaurantByIdDao } from "../restaurant/restaurant.dao";
import { AppError } from "../utils/AppError";

export const createTableService = async (data: any, ownerId: string) => {
    const restaurant: any = await getRestaurantByIdDao(data.restaurant);
    if (!restaurant) throw new AppError("Restaurant not found", 404);
    if (restaurant.owner.toString() !== ownerId) throw new AppError("Forbidden: You can only add tables to your own restaurant", 403);

    const duplicate = await findTableByNumberDao(data.restaurant, data.tableNumber);
    if (duplicate) throw new AppError(`Table number ${data.tableNumber} already exists in this restaurant`, 409);

    return await createTableDao(data);
};

export const getTablesService = async (restaurantId: string) => {
    return await getTablesByRestaurantDao(restaurantId);
};

export const updateTableService = async (id: string, ownerId: string, data: any) => {
    if (!data || Object.keys(data).length === 0) throw new AppError("No fields provided to update", 400);

    const table: any = await getTableByIdDao(id);
    if (!table) throw new AppError("Table not found", 404);

    const restaurant: any = await getRestaurantByIdDao(table.restaurant.toString());
    if (!restaurant || restaurant.owner.toString() !== ownerId) throw new AppError("Forbidden: You can only update tables in your own restaurant", 403);

    if (data.tableNumber !== undefined) {
        const duplicate = await findTableByNumberDao(table.restaurant.toString(), data.tableNumber, id);
        if (duplicate) throw new AppError(`Table number ${data.tableNumber} already exists in this restaurant`, 409);
    }

    return await updateTableDao(id, data);
};

export const deleteTableService = async (id: string, ownerId: string) => {
    const table: any = await getTableByIdDao(id);
    if (!table) throw new AppError("Table not found", 404);

    const restaurant: any = await getRestaurantByIdDao(table.restaurant.toString());
    if (!restaurant || restaurant.owner.toString() !== ownerId) throw new AppError("Forbidden: You can only delete tables in your own restaurant", 403);

    return await deleteTableDao(id);
};
