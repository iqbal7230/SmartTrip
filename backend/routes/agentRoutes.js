import express from "express";
import { listAgents, createAgent } from "../controllers/agentController.js";

const router = express.Router();

router.get("/", listAgents);
router.post("/", createAgent);

export default router;
