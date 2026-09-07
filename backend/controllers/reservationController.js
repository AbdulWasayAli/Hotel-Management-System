import Reservation from "../models/Reservation.js";
import Room from "../models/Room.js";
import User from "../models/User.js";
import Billing from "../models/Billing.js";
import Notification from "../models/Notification.js";

// =====================================================
// CREATE RESERVATION
// New reservation = Pending
// =====================================================

const createReservation = async (req, res) => {
  try {
    let {
      guest,
      room,
      checkIn,
      checkOut,
    } = req.body;

    // Guest apni reservation khud create kare
    if (req.user && req.user.role === "guest") {
      guest = req.user._id;
    }

    // Required fields
    if (!guest || !room || !checkIn || !checkOut) {
      return res.status(400).json({
        status: "error",
        message:
          "Guest, Room, Check-in and Check-out are required",
      });
    }

    // =================================================
    // DATE VALIDATION
    // =================================================

    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);

    if (
      Number.isNaN(checkInDate.getTime()) ||
      Number.isNaN(checkOutDate.getTime())
    ) {
      return res.status(400).json({
        status: "error",
        message: "Invalid check-in or check-out date",
      });
    }

    if (checkOutDate <= checkInDate) {
      return res.status(400).json({
        status: "error",
        message:
          "Check-out date must be after check-in date",
      });
    }

    // =================================================
    // CHECK GUEST
    // =================================================

    const guestUser = await User.findById(guest);

    if (!guestUser) {
      return res.status(404).json({
        status: "error",
        message: "Guest not found",
      });
    }

    if (guestUser.role !== "guest") {
      return res.status(400).json({
        status: "error",
        message:
          "Only guest users can make reservations.",
      });
    }

    // =================================================
    // CHECK ROOM
    // =================================================

    const roomExists = await Room.findById(room);

    if (!roomExists) {
      return res.status(404).json({
        status: "error",
        message: "Room not found",
      });
    }

    // Occupied / Maintenance room cannot be booked
    if (
      roomExists.status === "Occupied" ||
      roomExists.status === "Maintenance"
    ) {
      return res.status(400).json({
        status: "error",
        message:
          `Room is currently ${roomExists.status} and cannot be reserved.`,
      });
    }

    // =================================================
    // CHECK OVERLAPPING RESERVATION
    // =================================================

    const overlappingReservation =
      await Reservation.findOne({
        room,

        status: {
          $in: [
            "Pending",
            "Confirmed",
            "Checked In",
          ],
        },

        checkIn: {
          $lt: checkOutDate,
        },

        checkOut: {
          $gt: checkInDate,
        },
      });

    if (overlappingReservation) {
      return res.status(400).json({
        status: "error",
        message:
          "Room is already reserved for the selected dates.",
      });
    }

    // =================================================
    // CREATE RESERVATION
    // =================================================

    const reservation =
      await Reservation.create({
        guest,
        room,
        checkIn: checkInDate,
        checkOut: checkOutDate,
        status: "Pending",
      });

    // Notify all admins
    const admins = await User.find({ role: { $in: ["admin", "manager", "receptionist"] } });
    for (const admin of admins) {
      await Notification.create({
        user: admin._id,
        title: "New Booking",
        message: `New reservation request for Room ${roomExists?.roomNumber || ""}`,
        type: "booking",
        link: "/receptionist/reservations",
      });
    }

    // Notify guest
    await Notification.create({
      user: guest,
      title: "Booking Confirmed",
      message: `Your reservation has been created. Check-in: ${checkInDate.toLocaleDateString()}`,
      type: "booking",
      link: "/guest/my-bookings",
    });

    return res.status(201).json({
      status: "success",
      message:
        "Reservation Created Successfully!",
      reservation,
    });
  } catch (error) {
    console.log(
      "CREATE RESERVATION ERROR:",
      error
    );

    return res.status(500).json({
      status: "error",
      message: "Reservation Create Failed",
    });
  }
};

// =====================================================
// GET ALL RESERVATIONS
// =====================================================

const getReservations = async (req, res) => {
  try {
    const reservations =
      await Reservation.find()
        .populate("guest", "-password")
        .populate("room")
        .sort({ createdAt: -1 });

    return res.status(200).json({
      status: "success",
      reservations,
    });
  } catch (error) {
    console.log(
      "GET RESERVATIONS ERROR:",
      error
    );

    return res.status(500).json({
      status: "error",
      message: "Reservations Fetch Failed",
    });
  }
};

// =====================================================
// GET SINGLE RESERVATION
// =====================================================

const getReservation = async (req, res) => {
  try {
    const reservation =
      await Reservation.findById(
        req.params.id
      )
        .populate("guest", "-password")
        .populate("room");

    if (!reservation) {
      return res.status(404).json({
        status: "error",
        message: "Reservation not found",
      });
    }

    return res.status(200).json({
      status: "success",
      reservation,
    });
  } catch (error) {
    console.log(
      "GET RESERVATION ERROR:",
      error
    );

    return res.status(500).json({
      status: "error",
      message: "Reservation Fetch Failed",
    });
  }
};

// =====================================================
// CONFIRM RESERVATION
// Pending → Confirmed
// =====================================================

const confirmReservation = async (req, res) => {
  try {
    const reservation =
      await Reservation.findById(
        req.params.id
      );

    if (!reservation) {
      return res.status(404).json({
        status: "error",
        message: "Reservation not found",
      });
    }

    // Sirf Pending reservation confirm hogi
    if (reservation.status !== "Pending") {
      return res.status(400).json({
        status: "error",
        message:
          "Only pending reservation can be confirmed.",
      });
    }

    const room =
      await Room.findById(
        reservation.room
      );

    if (!room) {
      return res.status(404).json({
        status: "error",
        message: "Room not found",
      });
    }

    // Maintenance / Occupied room confirm nahi hoga
    if (
      room.status === "Occupied" ||
      room.status === "Maintenance"
    ) {
      return res.status(400).json({
        status: "error",
        message:
          `Room is currently ${room.status} and cannot be confirmed.`,
      });
    }

    // Confirm
    reservation.status = "Confirmed";

    await reservation.save();

    return res.status(200).json({
      status: "success",
      message:
        "Reservation Confirmed Successfully!",
      reservation,
    });
  } catch (error) {
    console.log(
      "CONFIRM RESERVATION ERROR:",
      error
    );

    return res.status(500).json({
      status: "error",
      message:
        "Reservation Confirmation Failed",
    });
  }
};

// =====================================================
// CHECK-IN
// Confirmed → Checked In
// Room → Occupied
// =====================================================

const checkInReservation = async (req, res) => {
  try {
    const reservation =
      await Reservation.findById(
        req.params.id
      );

    if (!reservation) {
      return res.status(404).json({
        status: "error",
        message: "Reservation not found",
      });
    }

    // Only Confirmed reservation can check-in
    if (reservation.status !== "Confirmed") {
      return res.status(400).json({
        status: "error",
        message:
          "Only confirmed reservation can be checked in.",
      });
    }

    const room =
      await Room.findById(
        reservation.room
      );

    if (!room) {
      return res.status(404).json({
        status: "error",
        message: "Room not found",
      });
    }

    // Room Available hona chahiye
    if (room.status !== "Available") {
      return res.status(400).json({
        status: "error",
        message:
          `Room is currently ${room.status}. Room must be Available for check-in.`,
      });
    }

    // Room occupied
    room.status = "Occupied";
    await room.save();

    // Reservation checked in
    reservation.status = "Checked In";
    await reservation.save();

    return res.status(200).json({
      status: "success",
      message:
        "Guest Checked In Successfully!",
      reservation,
      room,
    });
  } catch (error) {
    console.log(
      "CHECK-IN ERROR:",
      error
    );

    return res.status(500).json({
      status: "error",
      message: "Check-In Failed",
    });
  }
};

// =====================================================
// CHECK-OUT
// Checked In → Checked Out
// Room → Cleaning
// Billing → Automatically Generated
// =====================================================

const checkOutReservation = async (req, res) => {
  try {
    // =================================================
    // FIND RESERVATION
    // =================================================

    const reservation =
      await Reservation.findById(
        req.params.id
      );

    if (!reservation) {
      return res.status(404).json({
        status: "error",
        message: "Reservation not found",
      });
    }

    // =================================================
    // ONLY CHECKED-IN CAN CHECK-OUT
    // =================================================

    if (reservation.status !== "Checked In") {
      return res.status(400).json({
        status: "error",
        message:
          "Guest is not checked in.",
      });
    }

    // =================================================
    // FIND ROOM
    // =================================================

    const room =
      await Room.findById(
        reservation.room
      );

    if (!room) {
      return res.status(404).json({
        status: "error",
        message: "Room not found",
      });
    }

    // =================================================
    // CALCULATE STAY
    // =================================================

    const checkInDate =
      new Date(reservation.checkIn);

    const checkOutDate =
      new Date(reservation.checkOut);

    const durationOfStay = Math.ceil(
      (checkOutDate - checkInDate) /
        (1000 * 60 * 60 * 24)
    );

    if (durationOfStay <= 0) {
      return res.status(400).json({
        status: "error",
        message:
          "Invalid stay duration.",
      });
    }

    // =================================================
    // ROOM RATE
    // =================================================

    const roomRate =
      Number(room.pricePerNight);

    if (
      Number.isNaN(roomRate) ||
      roomRate < 0
    ) {
      return res.status(400).json({
        status: "error",
        message:
          "Invalid room price.",
      });
    }

    // =================================================
    // ROOM CHARGES
    // =================================================

    const roomCharges =
      roomRate * durationOfStay;

    // =================================================
    // CHECK EXISTING BILL
    // Prevent duplicate billing
    // =================================================

    let billing =
      await Billing.findOne({
        reservation: reservation._id,
      });

    // =================================================
    // CREATE BILL AUTOMATICALLY
    // =================================================

    if (!billing) {
      billing = await Billing.create({
        reservation: reservation._id,

        roomRate,

        durationOfStay,

        roomCharges,

        additionalServices: [],

        additionalServicesTotal: 0,

        totalAmount: roomCharges,

        paymentStatus: "Pending",
      });
    }

    // =================================================
    // GUEST CHECKED OUT
    // =================================================

    reservation.status = "Checked Out";

    await reservation.save();

    // =================================================
    // ROOM → CLEANING
    // =================================================

    room.status = "Cleaning";

    await room.save();

    // =================================================
    // RESPONSE
    // =================================================

    return res.status(200).json({
      status: "success",

      message:
        "Guest Checked Out Successfully! Bill Generated Automatically. Room is now Cleaning.",

      reservation,

      room,

      billing,
    });
  } catch (error) {
    console.log(
      "CHECK-OUT ERROR:",
      error
    );

    return res.status(500).json({
      status: "error",
      message:
        "Check-Out Failed",
    });
  }
};

// =====================================================
// UPDATE RESERVATION
// =====================================================

const updateReservation = async (req, res) => {
  try {
    const reservation =
      await Reservation.findById(
        req.params.id
      );

    if (!reservation) {
      return res.status(404).json({
        status: "error",
        message: "Reservation not found",
      });
    }

    // Checked Out ko Pending/Confirmed wapas
    // nahi banana.
    if (
      reservation.status === "Checked Out" &&
      req.body.status &&
      req.body.status !== "Checked Out"
    ) {
      return res.status(400).json({
        status: "error",
        message:
          "Checked Out reservation cannot be reopened.",
      });
    }

    // Checked In ka status manually change nahi hoga
    if (
      reservation.status === "Checked In" &&
      req.body.status &&
      req.body.status !== "Checked In"
    ) {
      return res.status(400).json({
        status: "error",
        message:
          "Checked In reservation must be checked out using Check-Out.",
      });
    }

    const updatedReservation =
      await Reservation.findByIdAndUpdate(
        req.params.id,
        req.body,
        {
          new: true,
          runValidators: true,
        }
      )
        .populate("guest", "-password")
        .populate("room");

    return res.status(200).json({
      status: "success",
      message:
        "Reservation Updated Successfully!",
      reservation: updatedReservation,
    });
  } catch (error) {
    console.log(
      "UPDATE RESERVATION ERROR:",
      error
    );

    return res.status(500).json({
      status: "error",
      message:
        "Reservation Update Failed",
    });
  }
};

// =====================================================
// DELETE RESERVATION
// =====================================================

const deleteReservation = async (req, res) => {
  try {
    const reservation =
      await Reservation.findById(
        req.params.id
      );

    if (!reservation) {
      return res.status(404).json({
        status: "error",
        message: "Reservation not found",
      });
    }

    // Checked In reservation delete nahi hogi
    if (reservation.status === "Checked In") {
      return res.status(400).json({
        status: "error",
        message:
          "Guest is currently checked in. Check-out first.",
      });
    }

    await Reservation.findByIdAndDelete(
      req.params.id
    );

    return res.status(200).json({
      status: "success",
      message:
        "Reservation Deleted Successfully!",
    });
  } catch (error) {
    console.log(
      "DELETE RESERVATION ERROR:",
      error
    );

    return res.status(500).json({
      status: "error",
      message:
        "Reservation Delete Failed",
    });
  }
};

// =====================================================
// EXPORT
// =====================================================

export default {
  createReservation,
  getReservations,
  getReservation,
  confirmReservation,
  checkInReservation,
  checkOutReservation,
  updateReservation,
  deleteReservation,
};
