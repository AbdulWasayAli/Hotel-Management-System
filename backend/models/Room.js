import mongoose from "mongoose";

const roomSchema = mongoose.Schema(
  {
    roomNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    roomType: {
      type: String,
      enum: [
        "Single",
        "Double",
        "Deluxe",
        "Suite",
      ],
      required: true,
    },

    pricePerNight: {
      type: Number,
      required: true,
    },

    capacity: {
      type: Number,
      required: true,
    },

    floor: {
      type: Number,
      required: true,
    },

    status: {
      type: String,
      enum: [
        "Available",
        "Reserved",
        "Occupied",
        "Cleaning",
        "Maintenance",
      ],
      default: "Available",
    },

    description: {
      type: String,
      trim: true,
    },

    image: {
      type: String,
      trim: true,
    },

    bedType: {
      type: String,
      trim: true,
    },

    amenities: [
      {
        type: String,
        trim: true,
      },
    ],

    size: {
      type: Number,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Room", roomSchema);