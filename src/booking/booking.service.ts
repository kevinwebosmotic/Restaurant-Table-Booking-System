import {
  createBookingDao,
  findBookingExistsDao,
  getBookingsByUserDao,
  getBookingByIdDao,
  updateBookingDao,
} from "./booking.dao";
import { getRestaurantByIdDao } from "../restaurant/restaurant.dao";
import { generateSlots } from "../utils/slotGenerator";

// Validate that the startTime/endTime is actually a valid generated slot for that restaurant+date
const validateSlot = async (restaurantId: string, date: string, startTime: string, endTime: string) => {
  const restaurant: any = await getRestaurantByIdDao(restaurantId);
  if (!restaurant) throw new Error("Restaurant not found");

  const [year, month, day] = date.split("-").map(Number);
  const utcDate = new Date(Date.UTC(year, month - 1, day));
  const dayAbbr = utcDate.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" }).toUpperCase().substring(0, 3);

  const daySchedule = restaurant.openingHours.find((d: any) => d.day === dayAbbr);
  if (!daySchedule) throw new Error("Restaurant is closed on this day");

  const allSlots: any[] = [];
  for (const slot of daySchedule.slots) {
    allSlots.push(...generateSlots(slot.start, slot.end));
  }

  const validSlot = allSlots.find((s: any) => s.start === startTime && s.end === endTime);
  if (!validSlot) {
    const validTimes = allSlots.map((s: any) => `${s.start}-${s.end}`).join(", ");
    throw new Error(`Invalid slot. Valid slots for this day are: ${validTimes}`);
  }
};

export const createBookingService = async (data: any) => {
  // Validate the slot is a real generated slot
  await validateSlot(data.restaurant, data.bookingDate, data.startTime, data.endTime);

  const exists = await findBookingExistsDao(data);
  if (exists) throw new Error("Slot already booked");

  return await createBookingDao(data);
};

export const getMyBookingsService = async (userId: string) => {
  return await getBookingsByUserDao(userId);
};

export const updateBookingService = async (id: string, userId: string, data: any) => {
  const booking: any = await getBookingByIdDao(id);
  if (!booking) throw new Error("Booking not found");
  if (booking.user.toString() !== userId) throw new Error("Forbidden");

  // If updating slot fields, validate the new slot too
  if (data.startTime || data.endTime || data.bookingDate) {
    const newDate = data.bookingDate || booking.bookingDate;
    const newStart = data.startTime || booking.startTime;
    const newEnd = data.endTime || booking.endTime;
    await validateSlot(booking.restaurant.toString(), newDate, newStart, newEnd);
  }

  return await updateBookingDao(id, data);
};

// Soft-cancel: set status to CANCELLED instead of deleting the record
export const cancelBookingService = async (id: string, userId: string) => {
  const booking: any = await getBookingByIdDao(id);
  if (!booking) throw new Error("Booking not found");
  if (booking.user.toString() !== userId) throw new Error("Forbidden");
  if (booking.status === "CANCELLED") throw new Error("Booking already cancelled");

  return await updateBookingDao(id, { status: "CANCELLED" });
};

export const getRestaurantBookingsService = async (restaurantId: string, ownerId: string, date?: string, status?: string) => {
  // Verify restaurant exists and belongs to this owner
  const restaurant: any = await getRestaurantByIdDao(restaurantId);
  if (!restaurant) throw new Error("Restaurant not found");
  if (restaurant.owner.toString() !== ownerId) throw new Error("Forbidden");

  const { getBookingsByRestaurantDao } = await import("./booking.dao");
  const bookings = await getBookingsByRestaurantDao(restaurantId, date, status);

  // Group bookings by date → table → slot for easy reading
  const grouped: any = {};
  for (const booking of bookings as any[]) {
    const d = booking.bookingDate;
    const tableLabel = `Table ${booking.table?.tableNumber} (capacity: ${booking.table?.capacity})`;
    const slot = `${booking.startTime}-${booking.endTime}`;

    if (!grouped[d]) grouped[d] = {};
    if (!grouped[d][tableLabel]) grouped[d][tableLabel] = [];

    grouped[d][tableLabel].push({
      bookingId: booking._id,
      slot,
      status: booking.status,
      user: booking.user,
      contact: booking.contact
    });
  }

  return { restaurantId, total: bookings.length, bookings: grouped };
};
