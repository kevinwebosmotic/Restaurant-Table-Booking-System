import Booking from "./booking.model";

export const createBookingDao = async (data: any) => {
    return await Booking.create(data);
};

// Only treat BOOKED (not CANCELLED) slots as occupied
export const findBookingExistsDao = async (data: any) => {
    return await Booking.findOne({
        table: data.table,
        bookingDate: data.bookingDate,
        startTime: data.startTime,
        status: "BOOKED"
    });
};

export const getBookingsByUserDao = async (userId: string) => {
    return await Booking.find({ user: userId });
};

export const getBookingByIdDao = async (id: string) => {
    return await Booking.findById(id);
};

export const updateBookingDao = async (id: string, data: any) => {
    return await Booking.findByIdAndUpdate(id, data, { new: true });
};

export const deleteBookingDao = async (id: string) => {
    return await Booking.findByIdAndDelete(id);
};

export const getBookingsByRestaurantDao = async (restaurantId: string, date?: string, status?: string) => {
    const query: any = { restaurant: restaurantId };
    if (date) query.bookingDate = date;
    if (status) query.status = status;
    return await Booking.find(query)
        .populate("user", "name email")       // show user name & email
        .populate("table", "tableNumber capacity")  // show table info
        .sort({ bookingDate: 1, startTime: 1 }); // sorted by date then time
};
