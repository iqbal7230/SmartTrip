import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({
  customerName: String,
  arrivalDate: String,
  flight: String,
  pickup: String,
  time: String,
  people: Number,
  hotel: String,
  reference: String,

  assignedAgent: { type: mongoose.Schema.Types.ObjectId, ref: "Agent" },
  assignedDriver: { type: mongoose.Schema.Types.ObjectId, ref: "Driver" },

  // store raw parsed email text for trace/debug
  rawEmail: String,

  status: {
    type: String,
    enum: ["PENDING_AGENT", "WAITING_DRIVER_REPLY", "DRIVER_ASSIGNED", "CONFIRMED"],
    default: "PENDING_AGENT",
  },

  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

bookingSchema.pre("save", function (next) {
  this.updatedAt = new Date();
  next();
});

export default mongoose.model("Booking", bookingSchema);
