import mongoose from "mongoose";

const driverSchema = new mongoose.Schema({
  driverName: String,
  car: String,
  phone: String,
  agent: { type: mongoose.Schema.Types.ObjectId, ref: "Agent" },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("Driver", driverSchema);
