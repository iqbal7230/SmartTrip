import Driver from "../models/Driver.js";

/**
 * GET /drivers
 */
export const listDrivers = async (req, res) => {
  const drivers = await Driver.find().populate("agent").sort({ createdAt: -1 });
  res.json(drivers);
};
