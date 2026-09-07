import fs from "fs";
import cloudinary from "../config/cloudinary.js";

const uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        status: "error",
        message: "Koi image file nahi mili",
      });
    }

    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: "hotel-management",
      resource_type: "image",
    });

    fs.unlinkSync(req.file.path);

    res.status(200).json({
      status: "success",
      url: result.secure_url,
      public_id: result.public_id,
    });
  } catch (error) {
    console.log("Upload Error:", error);

    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    res.status(500).json({
      status: "error",
      message: "Image upload failed",
    });
  }
};

const deleteImage = async (req, res) => {
  try {
    const { public_id } = req.params;

    if (!public_id) {
      return res.status(400).json({
        status: "error",
        message: "Public ID required hai",
      });
    }

    await cloudinary.uploader.destroy(public_id);

    res.status(200).json({
      status: "success",
      message: "Image delete ho gayi",
    });
  } catch (error) {
    console.log("Delete Error:", error);
    res.status(500).json({
      status: "error",
      message: "Image delete failed",
    });
  }
};

export default { uploadImage, deleteImage };
