import express from "express";
import { listDrivers } from "../controllers/driverController.js";

const router = express.Router();

router.get("/", listDrivers);

export default router;
