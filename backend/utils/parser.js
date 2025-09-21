// A small, pragmatic parser using regexes. Extend as needed.
export function parseBookingEmail(emailText = "") {
  if (!emailText) return null;
  const text = emailText.replace(/\r/g, " ").replace(/\n/g, " ");

  const customerName = text.match(/booking confirmation for\s+(.+?)\./i)?.[1]?.trim();
  const arrivalDate = text.match(/arriving on\s+(.+?)\s+on flight/i)?.[1]?.trim()
    || text.match(/arriving on\s+(.+?)\./i)?.[1]?.trim();
  const flight = text.match(/flight\s+([A-Z0-9-]+)/i)?.[1]?.trim();
  const pickup = text.match(/pickup from\s+(.+?)\s+at/i)?.[1]?.trim();
  const time = text.match(/at\s+(\d{1,2}:\d{2}\s?(?:AM|PM|am|pm))/i)?.[1]?.trim();
  const people = parseInt(text.match(/There will be\s+(\d+)/i)?.[1]) || null;
  const hotel = text.match(/staying at\s+(.+?)\./i)?.[1]?.trim();
  const reference = text.match(/Booking reference:\s*([A-Z0-9\-]+)/i)?.[1]?.trim();

  if (!customerName || !reference) return null; // minimal check

  return {
    customerName,
    arrivalDate,
    flight,
    pickup,
    time,
    people,
    hotel,
    reference,
    raw: emailText,
  };
}

export function parseDriverReply(emailText = "") {
  if (!emailText) return null;
  const text = emailText.replace(/\r/g, " ").replace(/\n/g, " ");

  const driverName = text.match(/Driver\s*[:\-]\s*(.+?)(?:,|;|with|Phone|phone|$)/i)?.[1]?.trim();
  const car = text.match(/Car\s*[:\-]\s*(.+?)(?:,|;|Phone|phone|$)/i)?.[1]?.trim();
  const phone = text.match(/Phone\s*[:\-]\s*([\+\d\-\s\(\)]+)/i)?.[1]?.trim()
    || text.match(/(\+\d{7,}|\d{7,})/i)?.[1]?.trim();

  if (!driverName && !phone) return null;

  return { driverName, car, phone, raw: emailText };
}
