import { useEffect, useState } from "react";
import axios from "axios";
import {
  HiOutlinePlus,
  HiOutlineLogin,
  HiOutlineLogout,
  HiOutlineTrash,
  HiOutlineX,
  HiOutlinePencil,
  HiOutlineCheck,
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

const initialForm = {
  guest: "",
  room: "",
  checkIn: "",
  checkOut: "",
  status: "Pending",
};

export default function ReservationManagement() {
  const toast = useToast();
  const [reservations, setReservations] = useState([]);
  const [guests, setGuests] = useState([]);
  const [rooms, setRooms] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionId, setActionId] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [editingReservation, setEditingReservation] =
    useState(null);

  const [formData, setFormData] = useState({
    ...initialForm,
  });

  // =====================================================
  // AUTH ERROR
  // =====================================================

  const handleAuthError = (error) => {
    if (error?.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      toast.error("Session Expired", "Please login again.");

      window.location.href = "/login";

      return true;
    }

    return false;
  };

  // =====================================================
  // GET ID
  // =====================================================

  const getId = (item) => {
    if (!item) return null;

    if (typeof item === "string") {
      return item;
    }

    if (item._id) {
      if (typeof item._id === "string") {
        return item._id;
      }

      if (item._id.$oid) {
        return item._id.$oid;
      }

      if (typeof item._id.toString === "function") {
        const id = item._id.toString();

        if (id !== "[object Object]") {
          return id;
        }
      }
    }

    if (item.id) {
      if (typeof item.id === "string") {
        return item.id;
      }

      if (item.id.$oid) {
        return item.id.$oid;
      }

      if (typeof item.id.toString === "function") {
        const id = item.id.toString();

        if (id !== "[object Object]") {
          return id;
        }
      }
    }

    return null;
  };

  // =====================================================
  // GUEST NAME
  // =====================================================

  const getGuestName = (guest) => {
    if (!guest) {
      return "Unknown Guest";
    }

    if (typeof guest === "string") {
      const found = guests.find(
        (item) => getId(item) === guest
      );

      return (
        found?.name ||
        found?.fullName ||
        found?.username ||
        found?.email ||
        "Unknown Guest"
      );
    }

    return (
      guest.name ||
      guest.fullName ||
      guest.username ||
      guest.user?.name ||
      guest.email ||
      "Unknown Guest"
    );
  };

  // =====================================================
  // ROOM NAME
  // =====================================================

  const getRoomName = (room) => {
    if (!room) {
      return "Unknown Room";
    }

    if (typeof room === "string") {
      const found = rooms.find(
        (item) => getId(item) === room
      );

      return (
        found?.roomNumber ||
        found?.number ||
        found?.name ||
        room
      );
    }

    return (
      room.roomNumber ||
      room.number ||
      room.name ||
      "Unknown Room"
    );
  };

  // =====================================================
  // ARRAY HELPER
  // =====================================================

  const getArrayFromResponse = (
    data,
    possibleKeys = []
  ) => {
    if (Array.isArray(data)) {
      return data;
    }

    for (const key of possibleKeys) {
      if (Array.isArray(data?.[key])) {
        return data[key];
      }
    }

    return [];
  };

  // =====================================================
  // FETCH RESERVATIONS
  // =====================================================

  const fetchReservations = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        "http://localhost:5000/api/reservations",
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const data = getArrayFromResponse(
        response.data,
        ["reservations", "data"]
      );

      setReservations(data);
    } catch (error) {
      console.error(
        "FETCH RESERVATIONS ERROR:",
        error?.response?.data || error
      );

      if (handleAuthError(error)) return;

      toast.error(
        "Error",
        error?.response?.data?.message || "Unable to load reservations."
      );
    }
  };

  // =====================================================
  // FETCH GUESTS
  // =====================================================

  const fetchGuests = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        "http://localhost:5000/api/guests/available-users",
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const data = getArrayFromResponse(
        response.data,
        ["users", "guests", "data"]
      );

      setGuests(data);
    } catch (error) {
      console.error(
        "FETCH GUESTS ERROR:",
        error?.response?.data || error
      );

      if (handleAuthError(error)) return;

      setGuests([]);
    }
  };

  // =====================================================
  // FETCH ROOMS
  // =====================================================

  const fetchRooms = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        "http://localhost:5000/api/rooms",
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const data = getArrayFromResponse(
        response.data,
        ["rooms", "data"]
      );

      setRooms(data);
    } catch (error) {
      console.error(
        "FETCH ROOMS ERROR:",
        error?.response?.data || error
      );

      if (handleAuthError(error)) return;

      setRooms([]);
    }
  };

  // =====================================================
  // INITIAL LOAD
  // =====================================================

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);

        if (!localStorage.getItem("token")) {
          toast.error("Session Expired", "Please login again.");
          window.location.href = "/login";
          return;
        }

        await Promise.all([
          fetchReservations(),
          fetchGuests(),
          fetchRooms(),
        ]);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // =====================================================
  // NEW RESERVATION
  // =====================================================

  const handleAdd = async () => {
    setEditingReservation(null);

    setFormData({
      ...initialForm,
    });

    await Promise.all([
      fetchGuests(),
      fetchRooms(),
    ]);

    setShowModal(true);
  };

  // =====================================================
  // EDIT RESERVATION
  // =====================================================

  const handleEdit = async (reservation) => {
    const id = getId(reservation);

    if (!id) {
      toast.error("Error", "Reservation ID not found.");
      return;
    }

    setEditingReservation(reservation);

    setFormData({
      guest: getId(reservation.guest) || "",
      room: getId(reservation.room) || "",

      checkIn: reservation.checkIn
        ? new Date(reservation.checkIn)
            .toISOString()
            .slice(0, 16)
        : "",

      checkOut: reservation.checkOut
        ? new Date(reservation.checkOut)
            .toISOString()
            .slice(0, 16)
        : "",

      status: reservation.status || "Pending",
    });

    await Promise.all([
      fetchGuests(),
      fetchRooms(),
    ]);

    setShowModal(true);
  };

  // =====================================================
  // CHANGE
  // =====================================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // =====================================================
  // CLOSE MODAL
  // =====================================================

  const handleClose = () => {
    if (saving) return;

    setShowModal(false);
    setEditingReservation(null);

    setFormData({
      ...initialForm,
    });
  };

  // =====================================================
  // CREATE / UPDATE
  // =====================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.guest ||
      !formData.room ||
      !formData.checkIn ||
      !formData.checkOut
    ) {
      toast.warning("Warning", "Please fill all required fields.");
      return;
    }

    const checkIn = new Date(formData.checkIn);
    const checkOut = new Date(formData.checkOut);

    if (checkOut <= checkIn) {
      toast.warning("Warning", "Check-out must be after check-in.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        guest: formData.guest,
        room: formData.room,
        checkIn: checkIn.toISOString(),
        checkOut: checkOut.toISOString(),

        // New reservation always starts Pending
        status: editingReservation
          ? formData.status
          : "Pending",
      };

      console.log("RESERVATION PAYLOAD:", payload);

      // =================================================
      // UPDATE
      // =================================================

      if (editingReservation) {
        const id = getId(editingReservation);

        if (!id) {
          toast.error("Error", "Reservation ID not found.");
          return;
        }

        const token = localStorage.getItem("token");
        await axios.put(
          `http://localhost:5000/api/reservations/${id}`,
          payload,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        toast.success("Success", "Reservation updated successfully!");
      }

      // =================================================
      // CREATE
      // =================================================

      else {
        const token = localStorage.getItem("token");
        await axios.post(
          "http://localhost:5000/api/reservations",
          payload,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        toast.success("Success", "Reservation created successfully!");
      }

      await fetchReservations();

      handleClose();
    } catch (error) {
      console.error(
        "SAVE RESERVATION ERROR:",
        error?.response?.data || error
      );

      if (handleAuthError(error)) return;

      toast.error(
        "Error",
        error?.response?.data?.message || "Unable to save reservation."
      );
    } finally {
      setSaving(false);
    }
  };

  // =====================================================
  // CONFIRM
  // Pending → Confirmed
  // =====================================================

  const handleConfirm = async (reservation) => {
    const id = getId(reservation);

    if (!id) {
      toast.error("Error", "Reservation ID not found.");
      return;
    }

    const confirmed = await toast.confirm("Confirm Reservation", `Confirm reservation for ${getGuestName(reservation.guest)}?`, { confirmText: "Confirm", cancelText: "Cancel", danger: false });

    if (!confirmed) return;

    try {
      setActionId(id);

      const token = localStorage.getItem("token");
      await axios.put(
        `http://localhost:5000/api/reservations/${id}/confirm`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      await fetchReservations();

      toast.success("Success", "Reservation confirmed successfully!");
    } catch (error) {
      console.error(
        "CONFIRM ERROR:",
        error?.response?.data || error
      );

      if (handleAuthError(error)) return;

      toast.error(
        "Error",
        error?.response?.data?.message || "Unable to confirm reservation."
      );
    } finally {
      setActionId(null);
    }
  };

  // =====================================================
  // CANCEL
  // =====================================================

  const handleDelete = async (reservation) => {
    const id = getId(reservation);

    if (!id) {
      toast.error("Error", "Reservation ID not found.");
      return;
    }

    const confirmed = await toast.confirm("Cancel Reservation", `Are you sure you want to cancel this reservation for ${getGuestName(reservation.guest)}?`, { confirmText: "Cancel Reservation", cancelText: "No", danger: true });

    if (!confirmed) return;

    try {
      setActionId(id);

      const token = localStorage.getItem("token");
      await axios.delete(
        `http://localhost:5000/api/reservations/${id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      await fetchReservations();

      toast.success("Success", "Reservation cancelled successfully!");
    } catch (error) {
      console.error(
        "CANCEL ERROR:",
        error?.response?.data || error
      );

      if (handleAuthError(error)) return;

      toast.error(
        "Error",
        error?.response?.data?.message || "Unable to cancel reservation."
      );
    } finally {
      setActionId(null);
    }
  };

  // =====================================================
  // CHECK IN
  // Confirmed → Checked In
  // =====================================================

  const handleCheckIn = async (reservation) => {
    const id = getId(reservation);

    if (!id) {
      toast.error("Error", "Reservation ID not found.");
      return;
    }

    try {
      setActionId(id);

      const token = localStorage.getItem("token");
      await axios.put(
        `http://localhost:5000/api/reservations/${id}/checkin`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      await Promise.all([
        fetchReservations(),
        fetchRooms(),
      ]);

      toast.success("Success", "Guest checked in successfully!");
    } catch (error) {
      console.error(
        "CHECK IN ERROR:",
        error?.response?.data || error
      );

      if (handleAuthError(error)) return;

      toast.error(
        "Error",
        error?.response?.data?.message || "Unable to check in guest."
      );
    } finally {
      setActionId(null);
    }
  };

  // =====================================================
  // CHECK OUT
  // Checked In → Checked Out
  // =====================================================

  const handleCheckOut = async (reservation) => {
    const id = getId(reservation);

    if (!id) {
      toast.error("Error", "Reservation ID not found.");
      return;
    }

    try {
      setActionId(id);

      const token = localStorage.getItem("token");
      await axios.put(
        `http://localhost:5000/api/reservations/${id}/checkout`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      await Promise.all([
        fetchReservations(),
        fetchRooms(),
      ]);

      toast.success("Success", "Guest checked out successfully!");
    } catch (error) {
      console.error(
        "CHECK OUT ERROR:",
        error?.response?.data || error
      );

      if (handleAuthError(error)) return;

      toast.error(
        "Error",
        error?.response?.data?.message || "Unable to check out guest."
      );
    } finally {
      setActionId(null);
    }
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div>
      <PageHeader
        title="Reservations"
        subtitle="View bookings and manage check-in & check-out"
        action={
          <Button
            size="sm"
            onClick={handleAdd}
          >
            <HiOutlinePlus />
            New Reservation
          </Button>
        }
      />

      <Card>
        <TableWrap>
          <table className="w-full">
            <thead>
              <tr>
                <Th>Guest</Th>
                <Th>Room</Th>
                <Th>Arrival</Th>
                <Th>Departure</Th>
                <Th>Status</Th>
                <Th>Actions</Th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan="6"
                    className="py-10 text-center text-sm text-stone"
                  >
                    Loading reservations...
                  </td>
                </tr>
              ) : reservations.length === 0 ? (
                <tr>
                  <td
                    colSpan="6"
                    className="py-10 text-center text-sm text-stone"
                  >
                    No reservations found
                  </td>
                </tr>
              ) : (
                reservations.map((reservation) => {
                  const id = getId(reservation);
                  const status = reservation.status;
                  const busy = actionId === id;

                  return (
                    <Tr key={id}>
                      <Td className="font-medium">
                        {getGuestName(reservation.guest)}
                      </Td>

                      <Td className="text-stone">
                        {getRoomName(reservation.room)}
                      </Td>

                      <Td className="text-stone">
                        {reservation.checkIn
                          ? new Date(
                              reservation.checkIn
                            ).toLocaleDateString()
                          : "-"}
                      </Td>

                      <Td className="text-stone">
                        {reservation.checkOut
                          ? new Date(
                              reservation.checkOut
                            ).toLocaleDateString()
                          : "-"}
                      </Td>

                      <Td>
                        <Badge>{status}</Badge>
                      </Td>

                      <Td>
                        <div className="flex items-center gap-2">
                          {/* CONFIRM */}

                          {status === "Pending" && (
                            <RowAction
                              icon={HiOutlineCheck}
                              title="Confirm"
                              tone="emerald"
                              onClick={() =>
                                handleConfirm(reservation)
                              }
                              disabled={busy}
                            />
                          )}

                          {/* EDIT */}

                          {status !== "Checked In" &&
                            status !== "Checked Out" &&
                            status !== "Cancelled" && (
                              <RowAction
                                icon={HiOutlinePencil}
                                title="Edit"
                                tone="sky"
                                onClick={() =>
                                  handleEdit(reservation)
                                }
                                disabled={busy}
                              />
                            )}

                          {/* CHECK IN */}

                          {status === "Confirmed" && (
                            <RowAction
                              icon={HiOutlineLogin}
                              title="Check In"
                              tone="emerald"
                              onClick={() =>
                                handleCheckIn(reservation)
                              }
                              disabled={busy}
                            />
                          )}

                          {/* CHECK OUT */}

                          {status === "Checked In" && (
                            <RowAction
                              icon={HiOutlineLogout}
                              title="Check Out"
                              tone="sky"
                              onClick={() =>
                                handleCheckOut(reservation)
                              }
                              disabled={busy}
                            />
                          )}

                          {/* CANCEL */}

                          {status !== "Checked In" &&
                            status !== "Checked Out" &&
                            status !== "Cancelled" && (
                              <RowAction
                                icon={HiOutlineTrash}
                                title="Cancel"
                                tone="danger"
                                onClick={() =>
                                  handleDelete(reservation)
                                }
                                disabled={busy}
                              />
                            )}
                        </div>
                      </Td>
                    </Tr>
                  );
                })
              )}
            </tbody>
          </table>
        </TableWrap>
      </Card>

      {/* =====================================================
          NEW / EDIT RESERVATION MODAL
      ===================================================== */}

      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-2xl bg-white shadow-2xl">

            {/* HEADER */}

            <div className="flex items-center justify-between border-b border-line px-6 py-5">
              <div>
                <h2 className="font-display text-2xl font-light text-ink">
                  {editingReservation
                    ? "Edit Reservation"
                    : "New Reservation"}
                </h2>

                <p className="mt-1 text-xs text-stone">
                  {editingReservation
                    ? "Update reservation information"
                    : "Create a new reservation"}
                </p>
              </div>

              <button
                type="button"
                onClick={handleClose}
                disabled={saving}
                className="text-xl text-stone hover:text-ink disabled:opacity-50"
              >
                <HiOutlineX />
              </button>
            </div>

            {/* FORM */}

            <form
              onSubmit={handleSubmit}
              className="p-6"
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                {/* GUEST */}

                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">
                    Guest *
                  </label>

                  <select
                    name="guest"
                    value={formData.guest}
                    onChange={handleChange}
                    disabled={saving}
                    className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold disabled:opacity-50"
                  >
                    <option value="">
                      {guests.length === 0
                        ? "No guest accounts available"
                        : "Select Guest"}
                    </option>

                    {guests.map((guest) => {
                      const id = getId(guest);

                      return (
                        <option
                          key={id}
                          value={id}
                        >
                          {guest.name ||
                            guest.fullName ||
                            guest.username ||
                            guest.email ||
                            "Unnamed Guest"}
                        </option>
                      );
                    })}
                  </select>

                  {guests.length === 0 && (
                    <p className="mt-2 text-[11px] text-red-500">
                      No registered guest accounts available.
                    </p>
                  )}
                </div>

                {/* ROOM */}

                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">
                    Room *
                  </label>

                  <select
                    name="room"
                    value={formData.room}
                    onChange={handleChange}
                    disabled={saving}
                    className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold disabled:opacity-50"
                  >
                    <option value="">
                      {rooms.length === 0
                        ? "No rooms available"
                        : "Select Room"}
                    </option>

                    {rooms
                      .filter(
                        (room) =>
                          room.status === "Available" ||
                          getId(room) === formData.room
                      )
                      .map((room) => {
                        const id = getId(room);

                        return (
                          <option
                            key={id}
                            value={id}
                          >
                            {room.roomNumber ||
                              room.number ||
                              room.name ||
                              "Unnamed Room"}
                          </option>
                        );
                      })}
                  </select>

                  {formData.room && (
                    <p className="mt-2 text-[11px] text-stone">
                      Selected:{" "}
                      {getRoomName(formData.room)}
                    </p>
                  )}
                </div>

                {/* CHECK IN */}

                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">
                    Check-in *
                  </label>

                  <input
                    type="datetime-local"
                    name="checkIn"
                    value={formData.checkIn}
                    onChange={handleChange}
                    disabled={saving}
                    className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold disabled:opacity-50"
                  />
                </div>

                {/* CHECK OUT */}

                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">
                    Check-out *
                  </label>

                  <input
                    type="datetime-local"
                    name="checkOut"
                    value={formData.checkOut}
                    onChange={handleChange}
                    disabled={saving}
                    className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold disabled:opacity-50"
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
                    disabled={
                      saving ||
                      !editingReservation
                    }
                    className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold disabled:opacity-50"
                  >
                    <option value="Pending">
                      Pending
                    </option>

                    <option value="Confirmed">
                      Confirmed
                    </option>

                    <option value="Cancelled">
                      Cancelled
                    </option>
                  </select>

                  {!editingReservation && (
                    <p className="mt-2 text-[11px] text-stone">
                      New reservations start as Pending.
                      Confirm them from the Actions column.
                    </p>
                  )}
                </div>
              </div>

              {/* BUTTONS */}

              <div className="mt-7 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={handleClose}
                  disabled={saving}
                  className="border border-line px-6 py-3 text-[10px] uppercase tracking-[0.2em] text-stone hover:border-stone disabled:opacity-50"
                >
                  Cancel
                </button>

                <Button
                  type="submit"
                  disabled={
                    saving ||
                    guests.length === 0 ||
                    rooms.length === 0
                  }
                >
                  {saving
                    ? "Saving..."
                    : editingReservation
                    ? "Update Reservation"
                    : "Create Reservation"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
