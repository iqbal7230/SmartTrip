import Agent from "../models/Agent.js";

export const listAgents = async (req, res) => {
  const agents = await Agent.find().sort({ createdAt: -1 });
  res.json(agents);
};

export const createAgent = async (req, res) => {
  const { name, email, phone } = req.body;
  if (!name) return res.status(400).json({ message: "Name required" });
  const agent = new Agent({ name, email, phone });
  await agent.save();
  res.status(201).json(agent);
};
