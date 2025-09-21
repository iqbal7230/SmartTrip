import express from "express";
import { getBookings, assignAgent, confirmBooking } from "../controllers/bookingController.js";

const router = express.Router();

router.get("/", getBookings);
router.put("/:id/assign-agent", assignAgent);
router.put("/:id/confirm", confirmBooking);

export default router;
