import Restaurant from "./restaurant.model";
import Table from "../table/table.model";
import Booking from "../booking/booking.model";

export const createRestaurantDao = async (data: any) => {
    return await Restaurant.create(data);
};

export const getRestaurantsDao = async () => {
    return await Restaurant.find();
};

export const getRestaurantByIdDao = async (id: string) => {
    return await Restaurant.findById(id);
};

export const updateRestaurantDao = async (id: string, data: any) => {
    return await Restaurant.findByIdAndUpdate(id, data, { new: true });
};

export const deleteRestaurantDao = async (id: string) => {
    return await Restaurant.findByIdAndDelete(id);
};

export const getTablesByRestaurantDao = async (restaurantId: string) => {
    return await Table.find({ restaurant: restaurantId });
};

export const getBookingsByRestaurantAndDateDao = async (restaurantId: string, date: string) => {
    return await Booking.find({
        restaurant: restaurantId,
        bookingDate: date,
        status: "BOOKED"
    });
};
