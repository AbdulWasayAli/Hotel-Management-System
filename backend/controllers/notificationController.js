import Notification from "../models/Notification.js";

const notificationController = {
  // Get notifications for logged-in user
  getNotifications: async (req, res) => {
    try {
      const notifications = await Notification.find({ user: req.user._id })
        .sort({ createdAt: -1 })
        .limit(50);
      res.json({ notifications });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },

  // Get unread count
  getUnreadCount: async (req, res) => {
    try {
      const count = await Notification.countDocuments({
        user: req.user._id,
        read: false,
      });
      res.json({ count });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },

  // Mark notification as read
  markAsRead: async (req, res) => {
    try {
      await Notification.findByIdAndUpdate(req.params.id, { read: true });
      res.json({ message: "Marked as read" });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },

  // Mark all as read
  markAllAsRead: async (req, res) => {
    try {
      await Notification.updateMany(
        { user: req.user._id, read: false },
        { read: true }
      );
      res.json({ message: "All marked as read" });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },

  // Delete a notification
  deleteNotification: async (req, res) => {
    try {
      await Notification.findByIdAndDelete(req.params.id);
      res.json({ message: "Notification deleted" });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },
};

export default notificationController;
