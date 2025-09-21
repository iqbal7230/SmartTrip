import Booking from "../models/Booking.js";
import { parseDriverReply } from "../utils/parser.js";
import { setDriverForBooking } from "./bookingService.js";

/**
 * Try to match a driver reply email to a booking.
 * Strategy:
 *  - Search for booking reference in email text
 *  - If found, parse driver details and attach to that booking
 */
export async function processDriverReplyEmail(emailText) {
  if (!emailText) return null;
  // find booking reference pattern
  const refMatch = emailText.match(/Booking reference[:\s]*([A-Z0-9\-]+)/i);
  const reference = refMatch?.[1];

  // if no booking reference, return null (could match by customer name or flight in future)
  if (!reference) return null;

  // find booking
  const booking = await Booking.findOne({ reference });
  if (!booking) return null;

  const parsedDriver = parseDriverReply(emailText);
  if (!parsedDriver) return null;

  const { booking: updatedBooking, driver } = await setDriverForBooking(booking._id, parsedDriver, booking.assignedAgent);
  return { booking: updatedBooking, driver };
}
