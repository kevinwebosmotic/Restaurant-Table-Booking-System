import Table from "./table.model";

export const createTableDao = async (data: any) => {
    return await Table.create(data);
};

export const getTablesByRestaurantDao = async (restaurantId: string) => {
    return await Table.find({ restaurant: restaurantId });
};

export const updateTableDao = async (id: string, data: any) => {
    return await Table.findByIdAndUpdate(id, data, { new: true });
};

export const deleteTableDao = async (id: string) => {
    return await Table.findByIdAndDelete(id);
};
