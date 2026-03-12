import Table from "./table.model";

export const createTableDao = async (data: any) => {
    return await Table.create(data);
};

export const getTablesByRestaurantDao = async (restaurantId: string) => {
    return await Table.find({ restaurant: restaurantId });
};

export const findTableByNumberDao = async (restaurantId: string, tableNumber: number, excludeId?: string) => {
    const query: any = { restaurant: restaurantId, tableNumber };
    if (excludeId) query._id = { $ne: excludeId }; // exclude current table on update
    return await Table.findOne(query);
};

export const updateTableDao = async (id: string, data: any) => {
    return await Table.findByIdAndUpdate(id, data, { new: true });
};

export const getTableByIdDao = async (id: string) => {
    return await Table.findById(id);
};

export const deleteTableDao = async (id: string) => {
    return await Table.findByIdAndDelete(id);
};
