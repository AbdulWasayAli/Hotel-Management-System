import GalleryImage from "../models/GalleryImage.js";

const galleryController = {
  // Get all gallery images (public)
  getAllImages: async (req, res) => {
    try {
      const { category } = req.query;
      const filter = { isActive: true };
      if (category && category !== "All") {
        filter.category = category;
      }
      const images = await GalleryImage.find(filter).sort({ createdAt: -1 });
      res.json({ images });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },

  // Get all gallery images (admin - including inactive)
  getAdminImages: async (req, res) => {
    try {
      const images = await GalleryImage.find().sort({ createdAt: -1 });
      res.json({ images });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },

  // Upload gallery image
  uploadImage: async (req, res) => {
    try {
      const { imageUrl, category } = req.body;
      if (!imageUrl) {
        return res.status(400).json({ message: "Image URL is required" });
      }
      const image = await GalleryImage.create({
        imageUrl,
        category: category || "Other",
      });
      res.status(201).json({ message: "Image uploaded successfully", image });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },

  // Update gallery image
  updateImage: async (req, res) => {
    try {
      const { category, isActive } = req.body;
      const image = await GalleryImage.findByIdAndUpdate(
        req.params.id,
        { category, isActive },
        { new: true }
      );
      if (!image) {
        return res.status(404).json({ message: "Image not found" });
      }
      res.json({ message: "Image updated", image });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },

  // Delete gallery image
  deleteImage: async (req, res) => {
    try {
      await GalleryImage.findByIdAndDelete(req.params.id);
      res.json({ message: "Image deleted" });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },
};

export default galleryController;
