import { google } from "googleapis";
import dotenv from "dotenv";
dotenv.config();

const { CLIENT_ID, CLIENT_SECRET, REDIRECT_URI, REFRESH_TOKEN } = process.env;

if (!CLIENT_ID || !CLIENT_SECRET || !REDIRECT_URI || !REFRESH_TOKEN) {
  console.warn("⚠️ Gmail OAuth2 env vars missing. Gmail functions will fail without them.");
}

export const oAuth2Client = new google.auth.OAuth2(
  CLIENT_ID,
  CLIENT_SECRET,
  REDIRECT_URI
);

oAuth2Client.setCredentials({ refresh_token: REFRESH_TOKEN });

// Gmail API instance
export const gmail = google.gmail({ version: "v1", auth: oAuth2Client });
