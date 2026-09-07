import Feedback from "../models/Feedback.js";

// Public: Submit feedback
export const submitFeedback = async (req, res) => {
  try {
    const { name, role, text, rating } = req.body;

    const feedback = await Feedback.create({ name, role, text, rating });

    res.status(201).json({ message: "Feedback submitted successfully", feedback });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Public: Get active feedbacks (for home page testimonials)
export const getPublicFeedbacks = async (req, res) => {
  try {
    const feedbacks = await Feedback.find({ isActive: true }).sort({ createdAt: -1 });
    res.json(feedbacks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Admin: Get all feedbacks
export const getAllFeedbacks = async (req, res) => {
  try {
    const feedbacks = await Feedback.find().sort({ createdAt: -1 });
    res.json(feedbacks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Admin: Toggle feedback active status
export const toggleFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.findById(req.params.id);
    if (!feedback) {
      return res.status(404).json({ message: "Feedback not found" });
    }

    feedback.isActive = !feedback.isActive;
    await feedback.save();

    res.json({ message: `Feedback ${feedback.isActive ? "activated" : "deactivated"}`, feedback });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Admin: Delete feedback
export const deleteFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.findByIdAndDelete(req.params.id);
    if (!feedback) {
      return res.status(404).json({ message: "Feedback not found" });
    }

    res.json({ message: "Feedback deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
