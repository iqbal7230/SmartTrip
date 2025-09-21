import express from "express";
import bodyParser from "body-parser";
import connectDB from "./config/db.js";
import dotenv from "dotenv";
import bookingRoutes from "./routes/bookingRoutes.js";
import agentRoutes from "./routes/agentRoutes.js";
import driverRoutes from "./routes/driverRoutes.js";
import { checkEmailsAndProcess } from "./services/emailService.js";
import cron from "node-cron";
import cors from "cors";

dotenv.config();

const app = express();
app.use(bodyParser.json());

// Connect DB
await connectDB();
app.use(cors({
  origin: "http://localhost:5173", // frontend vite dev server
  credentials: true,
}));
// Routes
app.use("/bookings", bookingRoutes);
app.use("/agents", agentRoutes);
app.use("/drivers", driverRoutes);

app.get("/", (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚗 Car booking backend listening on http://localhost:${PORT}`);

  // Start cron job: check emails every 1 minute
  cron.schedule("*/1 * * * *", async () => {
    console.log("🔎 Checking Gmail for new booking/driver emails...");
    try {
      await checkEmailsAndProcess();
    } catch (err) {
      // Only log error if it's not a credential issue (to avoid spam)
      if (!err.message.includes("credentials not configured") && !err.message.includes("Authentication Required")) {
        console.error("Error during email check:", err.message);
      }
    }
  });
});
