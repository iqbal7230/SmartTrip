import { listBookings, assignAgentToBooking, confirmBookingAndNotify } from "../services/bookingService.js";
import Booking from "../models/Booking.js";
import { sendAgentRequestEmail, sendConfirmationToCustomer } from "../services/emailService.js";

/**
 * GET /bookings?status=
 */
export const getBookings = async (req, res) => {
  const { status } = req.query;
  const filter = status ? { status } : {};
  const bookings = await listBookings(filter);
  res.json(bookings);
};

/**
 * PUT /bookings/:id/assign-agent
 * body: { agentId }
 * -> assign agent, change status to WAITING_DRIVER_REPLY, send email to agent.
 */
export const assignAgent = async (req, res) => {
  try {
    const { id } = req.params;
    const { agentId } = req.body;
    if (!agentId) return res.status(400).json({ message: "agentId required" });

    const booking = await assignAgentToBooking(id, agentId);
    // send email to agent requesting driver details
    await sendAgentRequestEmail(agentId, booking);

    res.json({ message: "Agent assigned and agent notified", booking });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

/**
 * PUT /bookings/:id/confirm
 * -> mark booking CONFIRMED and send confirmation to customer
 */
export const confirmBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const booking = await confirmBookingAndNotify(id);
    // send confirmation email to customer
    await sendConfirmationToCustomer(booking);
    res.json({ message: "Booking confirmed and customer notified", booking });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};
