import mongoose from "mongoose";

const systemSettingSchema = new mongoose.Schema(
  {
    hotelName: {
      type: String,
      required: true,
      default: "LuxuryStay Hospitality",
    },
    taxRate: {
      type: Number,
      required: true,
      default: 10,
    },
    currency: {
      type: String,
      default: "PKR",
    },
    checkInTime: {
      type: String,
      default: "14:00",
    },
    checkOutTime: {
      type: String,
      default: "12:00",
    },
    servicePrices: {
      roomService: { type: Number, default: 1000 },
      wakeUpCall: { type: Number, default: 0 },
      transportation: { type: Number, default: 1500 },
      laundry: { type: Number, default: 800 },
      other: { type: Number, default: 500 },
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("SystemSetting", systemSettingSchema);