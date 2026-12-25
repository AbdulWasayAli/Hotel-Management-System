import { useEffect, useState } from "react";
import axios from "axios";
import {
  HiOutlinePlus,
  HiOutlinePencil,
  HiOutlineTrash,
  HiOutlineX,
} from "react-icons/hi";

import PageHeader from "../../components/dashboard/PageHeader";
import Card, {
  Th,
  Td,
  Tr,
  TableWrap,
  RowAction,
} from "../../components/dashboard/Card";
import Badge from "../../components/common/Badge";
import Button from "../../components/common/Button";
import { useToast } from "../../components/common/Toast";
import { API_BASE_URL } from "../../config/api.js";

const initialForm = {
  roomNumber: "",
  roomType: "",
  pricePerNight: "",
  capacity: "",
  floor: "",
  status: "Available",
  description: "",
};

export default function RoomManagement() {
  const toast = useToast();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);

  const [formData, setFormData] = useState(initialForm);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  // =========================
  // USER
  // =========================

  const getUser = () => {
    try {
      const user = localStorage.getItem("user");

      return user ? JSON.parse(user) : null;
    } catch (error) {
      console.error("User Parse Error:", error);
      return null;
    }
  };

  const user = getUser();

  const canManageRooms =
    user?.role === "admin" || user?.role === "manager";

  // =========================
  // FETCH ROOMS
  // =========================

  const fetchRooms = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      if (!token) {
        toast.error("Session Expired", "Please login again.");
        window.location.href = "/login";
        return;
      }

      const response = await axios.get(`${API_BASE_URL}/api/rooms`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = response.data;

      setRooms(data.rooms || []);
    } catch (error) {
      console.error("Fetch Rooms Error:", error);

      if (error?.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        toast.error("Session Expired", "Please login again.");
        window.location.href = "/login";
        return;
      }

      toast.error("Error", error?.response?.data?.message || error.message || "Unable to load rooms");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  // =========================
  // INPUT CHANGE
  // =========================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // =========================
  // ADD ROOM
  // =========================

  const handleAddRoom = () => {
    setEditingRoom(null);
    setFormData({ ...initialForm });
    setImageFile(null);
    setImagePreview(null);
    setShowModal(true);
  };

  // =========================
  // EDIT ROOM
  // =========================

  const handleEditRoom = (room) => {
    setEditingRoom(room);

    setFormData({
      roomNumber: room.roomNumber || "",
      roomType: room.roomType || "",
      pricePerNight: room.pricePerNight ?? "",
      capacity: room.capacity ?? "",
      floor: room.floor ?? "",
      status: room.status || "Available",
      description: room.description || "",
    });

    setImageFile(null);
    setImagePreview(room.image || null);

    setShowModal(true);
  };

  // =========================
  // CLOSE MODAL
  // =========================

  const handleCloseModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingRoom(null);
    setFormData({ ...initialForm });
    setImageFile(null);
    setImagePreview(null);
  };

  // =========================
  // CREATE / UPDATE
  // =========================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!canManageRooms) {
      toast.error("Access Denied", "You do not have permission to manage rooms.");
      return;
    }

    if (
      !formData.roomNumber.trim() ||
      !formData.roomType ||
      !formData.pricePerNight ||
      !formData.capacity ||
      formData.floor === ""
    ) {
      toast.warning("Warning", "Please fill all required fields.");
      return;
    }

    if (Number(formData.pricePerNight) > 1000) {
      toast.warning("Warning", "Price per night cannot exceed 1000.");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      toast.error("Session Expired", "Please login again.");
      window.location.href = "/login";
      return;
    }

    try {
      setSaving(true);

      let imageURL = editingRoom?.image || "";

      if (imageFile) {
        setUploadingImage(true);
        const imageForm = new FormData();
        imageForm.append("image", imageFile);

        const uploadRes = await axios.post(`${API_BASE_URL}/api/upload`, imageForm, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const uploadData = uploadRes.data;
        imageURL = uploadData.url;
        setUploadingImage(false);
      }

      const roomPayload = {
        roomNumber: formData.roomNumber.trim(),
        roomType: formData.roomType,
        pricePerNight: Number(formData.pricePerNight),
        capacity: Number(formData.capacity),
        floor: Number(formData.floor),
        status: formData.status,
        description: formData.description.trim(),
        image: imageURL,
      };

      // =========================
      // EDIT
      // =========================

      if (editingRoom) {
        const response = await axios.put(
          `${API_BASE_URL}/api/rooms/` + editingRoom._id,
          roomPayload,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        const data = response.data;

        // Update UI immediately
        setRooms((prevRooms) =>
          prevRooms.map((room) =>
            room._id === editingRoom._id
              ? data.room
              : room
          )
        );

        toast.success("Success", "Room updated successfully!");

        handleCloseModal();

        return;
      }

      // =========================
      // CREATE
      // =========================

      const response = await axios.post(`${API_BASE_URL}/api/rooms`, roomPayload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = response.data;

      setRooms((prevRooms) => [
        ...prevRooms,
        data.room,
      ]);

      toast.success("Success", "Room created successfully!");

      handleCloseModal();
    } catch (error) {
      console.error("Save Room Error:", error);

      if (error?.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        toast.error("Session Expired", "Please login again.");
        window.location.href = "/login";
        return;
      }

      if (error?.response?.status === 403) {
        toast.error("Access Denied", "You do not have permission to manage rooms.");
        return;
      }

      toast.error("Error", error?.response?.data?.message || "Unable to connect to server.");
    } finally {
      setSaving(false);
    }
  };

  // =========================
  // DELETE ROOM
  // =========================

  const handleDeleteRoom = async (id) => {
    if (!canManageRooms) {
      toast.error("Access Denied", "You do not have permission to delete rooms.");
      return;
    }

    const confirmDelete = await toast.confirm("Delete Room", "Are you sure you want to delete this room?", { confirmText: "Delete", cancelText: "Cancel", danger: true });

    if (!confirmDelete) return;

    const token = localStorage.getItem("token");

    if (!token) {
      toast.error("Session Expired", "Please login again.");
      window.location.href = "/login";
      return;
    }

    try {
      setDeleting(true);

      const response = await axios.delete(
        `${API_BASE_URL}/api/rooms/` + id,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      // Remove from UI immediately
      setRooms((prevRooms) =>
        prevRooms.filter(
          (room) => room._id !== id
        )
      );

      toast.success("Success", "Room deleted successfully!");
    } catch (error) {
      console.error("Delete Room Error:", error);

      if (error?.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        toast.error("Session Expired", "Please login again.");
        window.location.href = "/login";
        return;
      }

      if (error?.response?.status === 403) {
        toast.error("Access Denied", "You do not have permission to delete rooms.");
        return;
      }

      if (error?.response?.status === 404) {
        toast.error("Error", "Room not found.");
        return;
      }

      toast.error("Error", error?.response?.data?.message || "Unable to connect to server.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Rooms"
        subtitle="Manage room inventory, pricing and availability"
        action={
          canManageRooms ? (
            <Button
              size="sm"
              onClick={handleAddRoom}
            >
              <HiOutlinePlus />
              Add Room
            </Button>
          ) : null
        }
      />

      <Card>
        <TableWrap>
          <table className="w-full">
            <thead>
              <tr>
                <Th>Room</Th>
                <Th>Type</Th>
                <Th>Floor</Th>
                <Th>Capacity</Th>
                <Th>Rate</Th>
                <Th>Status</Th>
                <Th>Actions</Th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan="7"
                    className="py-10 text-center text-sm text-stone"
                  >
                    Loading rooms...
                  </td>
                </tr>
              ) : rooms.length === 0 ? (
                <tr>
                  <td
                    colSpan="7"
                    className="py-10 text-center text-sm text-stone"
                  >
                    No rooms found
                  </td>
                </tr>
              ) : (
                rooms.map((room) => (
                  <Tr key={room._id}>
                    <Td>
                      <div className="flex items-center gap-3.5">
                        {room.image ? (
                          <img
                            src={room.image}
                            alt={`Room ${room.roomNumber}`}
                            className="h-10 w-14 object-cover"
                          />
                        ) : (
                          <div className="flex h-10 w-14 items-center justify-center bg-stone-100 text-xs text-stone">
                            Room
                          </div>
                        )}

                        <span className="font-medium">
                          {room.roomNumber}
                        </span>
                      </div>
                    </Td>

                    <Td className="text-stone">
                      {room.roomType}
                    </Td>

                    <Td className="text-stone">
                      {room.floor}
                    </Td>

                    <Td className="text-stone">
                      {room.capacity} Guests
                    </Td>

                    <Td className="font-display text-base text-gold-dark">
                      Rs. {room.pricePerNight}
                    </Td>

                    <Td>
                      <Badge>
                        {room.status}
                      </Badge>
                    </Td>

                    <Td>
                      {canManageRooms ? (
                        <div className="flex items-center gap-2">

                          {/* EDIT */}
                          <RowAction
                            icon={HiOutlinePencil}
                            title="Edit"
                            onClick={() =>
                              handleEditRoom(room)
                            }
                          />

                          {/* DELETE */}
                          <RowAction
                            icon={HiOutlineTrash}
                            title="Delete"
                            tone="danger"
                            onClick={() =>
                              handleDeleteRoom(
                                room._id
                              )
                            }
                          />

                      </div>
                      ) : (
                        <span className="text-xs text-stone">
                          View only
                        </span>
                      )}
                    </Td>
                  </Tr>
                ))
              )}
            </tbody>
          </table>
        </TableWrap>
      </Card>

      {/* =========================
          ADD / EDIT MODAL
      ========================= */}

      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 px-4">

          <div className="w-full max-w-2xl bg-white shadow-2xl">

            {/* HEADER */}

            <div className="flex items-center justify-between border-b border-line px-6 py-5">

              <div>
                <h2 className="font-display text-2xl font-light text-ink">
                  {editingRoom
                    ? "Edit Room"
                    : "Add Room"}
                </h2>

                <p className="mt-1 text-xs text-stone">
                  {editingRoom
                    ? "Update room information"
                    : "Add a new room to your hotel"}
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseModal}
                disabled={saving}
                className="text-xl text-stone hover:text-ink disabled:opacity-50"
              >
                <HiOutlineX />
              </button>
            </div>

            {/* FORM */}

            <form
              onSubmit={handleSubmit}
              className="max-h-[75vh] overflow-y-auto p-6"
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                {/* ROOM NUMBER */}

                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">
                    Room Number
                  </label>

                  <input
                    name="roomNumber"
                    value={formData.roomNumber}
                    onChange={handleChange}
                    placeholder="101"
                    className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold"
                  />
                </div>

                {/* ROOM TYPE */}

                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">
                    Room Type
                  </label>

                  <select
                    name="roomType"
                    value={formData.roomType}
                    onChange={handleChange}
                    className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold"
                  >
                    <option value="">
                      Select Type
                    </option>

                    <option value="Single">
                      Single
                    </option>

                    <option value="Double">
                      Double
                    </option>

                    <option value="Deluxe">
                      Deluxe
                    </option>

                    <option value="Suite">
                      Suite
                    </option>

                    <option value="Family">
                      Family
                    </option>
                  </select>
                </div>

                {/* PRICE */}

                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">
                    Price Per Night
                  </label>

                  <input
                    type="number"
                    name="pricePerNight"
                    value={formData.pricePerNight}
                    onChange={handleChange}
                    placeholder="150"
                    min="0"
                    max="1000"
                    className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold"
                  />
                </div>

                {/* CAPACITY */}

                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">
                    Capacity
                  </label>

                  <input
                    type="number"
                    name="capacity"
                    value={formData.capacity}
                    onChange={handleChange}
                    placeholder="2"
                    min="1"
                    className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold"
                  />
                </div>

                {/* FLOOR */}

                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">
                    Floor
                  </label>

                  <input
                    type="number"
                    name="floor"
                    value={formData.floor}
                    onChange={handleChange}
                    placeholder="1"
                    min="0"
                    className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold"
                  />
                </div>

                {/* STATUS */}

                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">
                    Status
                  </label>

                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold"
                  >
                    <option value="Available">
                      Available
                    </option>

                    <option value="Occupied">
                      Occupied
                    </option>

                    <option value="Reserved">
                      Reserved
                    </option>

                    <option value="Maintenance">
                      Maintenance
                    </option>
                  </select>
                </div>

                {/* ROOM IMAGE */}
              </div>

              <div className="mt-5">
                <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">
                  Room Image
                </label>

                {imagePreview && (
                  <div className="mt-3">
                    <img
                      src={imagePreview}
                      alt="Room preview"
                      className="h-40 w-full object-cover border border-line"
                    />
                  </div>
                )}

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      setImageFile(file);
                      setImagePreview(URL.createObjectURL(file));
                    }
                  }}
                  className="mt-3 w-full text-sm text-stone file:mr-4 file:py-2 file:px-4 file:border file:border-line file:text-xs file:uppercase file:tracking-wider file:text-stone hover:file:bg-surface"
                />
              </div>

              {/* DESCRIPTION */}

              <div className="mt-5">
                <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">
                  Description
                </label>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Room description..."
                  rows="4"
                  className="mt-2 w-full resize-none border border-line bg-transparent p-3 text-sm outline-none focus:border-gold"
                />
              </div>

              {/* BUTTONS */}

              <div className="mt-7 flex justify-end gap-3">

                <button
                  type="button"
                  onClick={handleCloseModal}
                  disabled={saving}
                  className="border border-line px-6 py-3 text-[10px] uppercase tracking-[0.2em] text-stone hover:border-stone disabled:opacity-50"
                >
                  Cancel
                </button>

                <Button
                  type="submit"
                  disabled={saving || deleting}
                >
                  {uploadingImage
                    ? "Uploading Image..."
                    : saving
                    ? "Saving..."
                    : editingRoom
                    ? "Update Room"
                    : "Create Room"}
                </Button>

              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}