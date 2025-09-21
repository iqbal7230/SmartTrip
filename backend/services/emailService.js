import { gmail, oAuth2Client } from "../config/gmail.js";
import { Buffer } from "buffer";
import { parseBookingEmail, parseDriverReply } from "../utils/parser.js";
import { createBookingFromParsed } from "./bookingService.js";
import { processDriverReplyEmail } from "./driverService.js";
import { agentRequestTemplate, customerConfirmationTemplate } from "../utils/mailTemplates.js";
import Booking from "../models/Booking.js";
import Agent from "../models/Agent.js";
import nodemailer from "nodemailer";
import { google } from "googleapis";

const SCAN_QUERY = `is:unread`; // you can refine: 'subject:booking OR subject:driver' etc.

/**
 * Helper: get plain text from a message payload (naive but practical)
 */
function getMessageBody(message) {
  if (!message || !message.payload) return message?.snippet || "";
  const parts = message.payload.parts || [];
  // if multipart, choose first text/plain
  function extractFromParts(partsArr) {
    for (const p of partsArr) {
      if (p.mimeType === "text/plain" && p.body?.data) {
        return Buffer.from(p.body.data, "base64").toString("utf-8");
      }
      if (p.parts) {
        const r = extractFromParts(p.parts);
        if (r) return r;
      }
    }
    return null;
  }
  const body = extractFromParts(parts) || (message.payload.body?.data ? Buffer.from(message.payload.body.data, "base64").toString("utf-8") : null);
  return body || message.snippet || "";
}

/**
 * Send email via Gmail SMTP using OAuth2 token + nodemailer
 */
async function createTransport() {
  const accessToken = (await oAuth2Client.getAccessToken()).token;
  if (!accessToken) {
    throw new Error("Could not get access token for Gmail OAuth2");
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      type: "OAuth2",
      user: process.env.EMAIL_FROM, // e.g. your@gmail.com
      clientId: process.env.CLIENT_ID,
      clientSecret: process.env.CLIENT_SECRET,
      refreshToken: process.env.REFRESH_TOKEN,
      accessToken,
    },
  });

  return transporter;
}

/**
 * Send confirmation email to customer
 */
export async function sendConfirmationToCustomer(booking) {
  if (!booking || !booking.assignedDriver) {
    throw new Error("Booking or driver info missing");
  }

  const driver = booking.assignedDriver;
  const body = customerConfirmationTemplate(booking, driver);
  const transporter = await createTransport();
  const info = await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: booking.customerEmail || process.env.TEST_CUSTOMER_EMAIL || booking.customerName, // fallback
    subject: `Booking Confirmed - ${booking.reference}`,
    text: body,
  });
  return info;
}

/**
 * Send email to agent requesting driver details
 */
export async function sendAgentRequestEmail(agentId, booking) {
  const agent = await Agent.findById(agentId);
  if (!agent) throw new Error("Agent not found");

  const transporter = await createTransport();
  const info = await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: agent.email,
    subject: `Please provide driver for booking ${booking.reference}`,
    text: agentRequestTemplate(booking),
  });
  return info;
}

/**
 * Check Gmail for unread messages and process them.
 * - If message looks like a booking -> createBookingFromParsed
 * - If message looks like driver reply (contains "Driver:" or "Booking reference:") -> processDriverReplyEmail
 */
export async function checkEmailsAndProcess() {
  try {
    const res = await gmail.users.messages.list({ userId: "me", q: SCAN_QUERY, maxResults: 50 });
    if (!res.data.messages || res.data.messages.length === 0) return;

    for (const m of res.data.messages) {
      try {
        const msg = await gmail.users.messages.get({ userId: "me", id: m.id, format: "full" });
        const bodyText = getMessageBody(msg.data);
        // Try booking parse
        const parsedBooking = parseBookingEmail(bodyText);
        if (parsedBooking) {
          const booking = await createBookingFromParsed(parsedBooking);
          console.log("📩 Booking created:", booking.reference);
        } else if (/Driver[:\-]/i.test(bodyText) || /Booking reference[:\s]*[A-Z0-9\-]+/i.test(bodyText)) {
          const result = await processDriverReplyEmail(bodyText);
          if (result) {
            console.log("🚘 Driver assigned for booking:", result.booking.reference);
          } else {
            console.log("ℹ️ driver-like email found but no match:", msg.data.id);
          }
        } else {
          console.log("ℹ️ Unrecognized email (skipping):", m.id);
        }

        // Mark message as read (remove UNREAD label)
        await gmail.users.messages.modify({
          userId: "me",
          id: m.id,
          requestBody: { removeLabelIds: ["UNREAD"] },
        });
      } catch (innerErr) {
        console.error("Error processing message", m.id, innerErr.message);
      }
    }
  } catch (err) {
    console.error("Error checking Gmail:", err.message);
  }
}
