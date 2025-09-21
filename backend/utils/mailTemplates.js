export function agentRequestTemplate(booking) {
  return `
Hello,

Please provide driver details for this booking.

Booking reference: ${booking.reference}
Customer: ${booking.customerName}
Arrival: ${booking.arrivalDate} - Flight: ${booking.flight}
Pickup: ${booking.pickup} at ${booking.time}
People: ${booking.people}
Hotel: ${booking.hotel}

Reply with driver details in this format:
Driver: <Name>, Car: <Car Model>, Phone: <Phone number>

Thanks.
`;
}

export function customerConfirmationTemplate(booking, driver) {
  return `
Hello ${booking.customerName},

Your booking (reference: ${booking.reference}) is confirmed.

Driver Details:
- Name: ${driver.driverName}
- Car: ${driver.car || "N/A"}
- Phone: ${driver.phone || "N/A"}

Pickup:
- Location: ${booking.pickup}
- Time: ${booking.time}

Hotel: ${booking.hotel}

Safe travels,
Car Booking Agency
`;
}
