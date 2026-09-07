import SystemSetting from "../models/SystemSetting.js";

// =====================================================
// GET SETTINGS
// =====================================================

const getSettings = async (req, res) => {
  try {
    let settings = await SystemSetting.findOne();

    // Agar settings database mein nahi hain
    // to default settings create hongi
    if (!settings) {
      settings = await SystemSetting.create({
        hotelName: "LuxuryStay Hospitality",
        taxRate: 10,
        currency: "USD",
        checkInTime: "14:00",
        checkOutTime: "12:00",
      });
    }

    return res.status(200).json({
      status: "success",
      settings,
    });
  } catch (error) {
    console.error("GET SETTINGS ERROR:", error);

    return res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

// =====================================================
// UPDATE SETTINGS
// =====================================================

const updateSettings = async (req, res) => {
  try {
    console.log("================================");
    console.log("UPDATE SETTINGS REQUEST");
    console.log("USER:", req.user);
    console.log("BODY:", req.body);
    console.log("================================");

    const {
      hotelName,
      taxRate,
      currency,
      checkInTime,
      checkOutTime,
    } = req.body;

    // =================================================
    // VALIDATION
    // =================================================

    if (!hotelName || !hotelName.trim()) {
      return res.status(400).json({
        status: "error",
        message: "Hotel name is required",
      });
    }

    if (
      taxRate === undefined ||
      taxRate === null ||
      taxRate === "" ||
      Number.isNaN(Number(taxRate))
    ) {
      return res.status(400).json({
        status: "error",
        message: "Valid tax rate is required",
      });
    }

    if (Number(taxRate) < 0 || Number(taxRate) > 100) {
      return res.status(400).json({
        status: "error",
        message: "Tax rate must be between 0 and 100",
      });
    }

    if (!currency || !currency.trim()) {
      return res.status(400).json({
        status: "error",
        message: "Currency is required",
      });
    }

    if (!checkInTime) {
      return res.status(400).json({
        status: "error",
        message: "Check-in time is required",
      });
    }

    if (!checkOutTime) {
      return res.status(400).json({
        status: "error",
        message: "Check-out time is required",
      });
    }

    // =================================================
    // FIND EXISTING SETTINGS
    // =================================================

    let settings = await SystemSetting.findOne();

    // =================================================
    // CREATE IF NOT EXISTS
    // =================================================

    if (!settings) {
      settings = new SystemSetting({
        hotelName: hotelName.trim(),
        taxRate: Number(taxRate),
        currency: currency.trim(),
        checkInTime,
        checkOutTime,
      });
    }

    // =================================================
    // UPDATE EXISTING
    // =================================================

    else {
      settings.hotelName = hotelName.trim();
      settings.taxRate = Number(taxRate);
      settings.currency = currency.trim();
      settings.checkInTime = checkInTime;
      settings.checkOutTime = checkOutTime;
    }

    // =================================================
    // SAVE
    // =================================================

    await settings.save();

    console.log("SETTINGS UPDATED:", settings);

    return res.status(200).json({
      status: "success",
      message: "System Settings Updated Successfully!",
      settings,
    });
  } catch (error) {
    console.error("UPDATE SETTINGS ERROR:", error);

    return res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

export default {
  getSettings,
  updateSettings,
};
