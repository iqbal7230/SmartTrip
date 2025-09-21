import Booking from "../models/Booking.js";
import Agent from "../models/Agent.js";
import Driver from "../models/Driver.js";

export async function createBookingFromParsed(parsed) {
  if (!parsed) return null;
  // prevent duplicates by reference
  const exists = await Booking.findOne({ reference: parsed.reference });
  if (exists) return exists;

  const booking = new Booking({
    customerName: parsed.customerName,
    arrivalDate: parsed.arrivalDate,
    flight: parsed.flight,
    pickup: parsed.pickup,
    time: parsed.time,
    people: parsed.people,
    hotel: parsed.hotel,
    reference: parsed.reference,
    rawEmail: parsed.raw,
    status: "PENDING_AGENT",
  });

  await booking.save();
  return booking;
}

export async function assignAgentToBooking(bookingId, agentId) {
  const agent = await Agent.findById(agentId);
  if (!agent) throw new Error("Agent not found");
  const booking = await Booking.findByIdAndUpdate(
    bookingId,
    { assignedAgent: agent._id, status: "WAITING_DRIVER_REPLY" },
    { new: true }
  ).populate("assignedAgent");
  return booking;
}

export async function setDriverForBooking(bookingId, driverInfo, agentId) {
  // Create Driver entry
  const driver = new Driver({
    driverName: driverInfo.driverName,
    car: driverInfo.car,
    phone: driverInfo.phone,
    agent: agentId || null,
  });
  await driver.save();

  const booking = await Booking.findByIdAndUpdate(
    bookingId,
    { assignedDriver: driver._id, status: "DRIVER_ASSIGNED" },
    { new: true }
  ).populate("assignedAgent").populate("assignedDriver");

  return { booking, driver };
}

export async function confirmBookingAndNotify(bookingId) {
  const booking = await Booking.findById(bookingId).populate("assignedDriver").populate("assignedAgent");
  if (!booking) throw new Error("Booking not found");
  booking.status = "CONFIRMED";
  await booking.save();
  return booking;
}

export async function listBookings(filter = {}) {
  return Booking.find(filter).populate("assignedAgent").populate("assignedDriver").sort({ createdAt: -1 });
}
