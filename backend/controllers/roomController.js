import Room from "../models/Room.js";


const createRoom = async (req, res) => {
  try {
    const {
      roomNumber,
      roomType,
      pricePerNight,
      capacity,
      floor,
      status,
      description,
      image,
      bedType,
      amenities,
      size,
    } = req.body;

    if (!roomNumber || !roomType || !pricePerNight || !capacity || floor === undefined) {
      return res.status(400).json({
        status: "error",
        message: "All required fields are required",
      });
    }

    const room = await Room.findOne({ roomNumber });

    if (room) {
      return res.status(400).json({
        status: "error",
        message: "Room already exists",
      });
    }

    const newRoom = await Room.create({
      roomNumber,
      roomType,
      pricePerNight,
      capacity,
      floor,
      status,
      description,
      image,
      bedType,
      amenities,
      size,
    });

    res.status(201).json({
      status: "success",
      message: "Room Created Successfully!",
      room: newRoom,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      status: "error",
      message: "Server Error",
    });
  }
};

const getRooms = async (req, res) => {
  try {
    const rooms = await Room.find();

    res.status(200).json({
      status: "success",
      rooms,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      status: "error",
      message: "Server Error",
    });
  }
};


const getRoomById = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({
        status: "error",
        message: "Room not found",
      });
    }

    res.status(200).json({
      status: "success",
      room,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      status: "error",
      message: "Server Error",
    });
  }
};


const updateRoom = async (req, res) => {
  try {
    const room = await Room.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!room) {
      return res.status(404).json({
        status: "error",
        message: "Room not found",
      });
    }

    res.status(200).json({
      status: "success",
      message: "Room Updated Successfully!",
      room,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      status: "error",
      message: "Server Error",
    });
  }
};


const deleteRoom = async (req, res) => {
  try {
    const room = await Room.findByIdAndDelete(req.params.id);

    if (!room) {
      return res.status(404).json({
        status: "error",
        message: "Room not found",
      });
    }

    res.status(200).json({
      status: "success",
      message: "Room Deleted Successfully!",
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      status: "error",
      message: "Server Error",
    });
  }
};

export default {
  createRoom,
  getRooms,
  getRoomById,
  updateRoom,
  deleteRoom,
};