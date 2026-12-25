import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

import {
  HiOutlinePlus,
  HiOutlineLogin,
  HiOutlineLogout,
  HiOutlineX,
  HiOutlinePencil,
  HiOutlineTrash,
  HiOutlineCheck,
} from "react-icons/hi";

import { useToast } from "../../components/common/Toast";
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
import { API_BASE_URL } from "../../config/api.js";

const API_URL =
  `${API_BASE_URL}/api/reservations`;

const GUESTS_API =
  `${API_BASE_URL}/api/guests`;

const ROOMS_API =
  `${API_BASE_URL}/api/rooms`;

const initialForm = {
  guest: "",
  room: "",
  checkIn: "",
  checkOut: "",
  status: "Pending",
};

export default function Reservations() {
  const navigate = useNavigate();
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
  // TOKEN
  // =====================================================

  const getToken = () => {
    return localStorage.getItem("token");
  };

  // =====================================================
  // AXIOS CONFIG
  // =====================================================

  const getAxiosConfig = () => {
    const token = getToken();

    return {
      headers: {
        "Content-Type": "application/json",
        ...(token && {
          Authorization: `Bearer ${token}`,
        }),
      },
    };
  };

  // =====================================================
  // AUTH ERROR
  // =====================================================

  const handleAuthError = (error) => {
    if (error?.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      toast.error("Session Expired", "Please login again.");

      navigate("/login", {
        replace: true,
      });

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
  // GET ARRAY FROM RESPONSE
  // =====================================================

  const getArrayFromResponse = (
    data,
    keys = []
  ) => {
    if (Array.isArray(data)) {
      return data;
    }

    for (const key of keys) {
      if (Array.isArray(data?.[key])) {
        return data[key];
      }
    }

    return [];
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
        `${found?.firstName || ""} ${
          found?.lastName || ""
        }`.trim() ||
        "Unknown Guest"
      );
    }

    return (
      guest.name ||
      guest.fullName ||
      `${guest.firstName || ""} ${
        guest.lastName || ""
      }`.trim() ||
      guest.user?.name ||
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
  // FETCH RESERVATIONS
  // =====================================================

  const fetchReservations = async () => {
    try {
      const response = await axios.get(
        API_URL,
        getAxiosConfig()
      );

      console.log(
        "RESERVATIONS RESPONSE:",
        response.data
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

      if (handleAuthError(error)) {
        return;
      }

      setReservations([]);

      toast.error("Error", error?.response?.data?.message || "Unable to load reservations.");
    }
  };

  // =====================================================
  // FETCH GUESTS
  // =====================================================

  const fetchGuests = async () => {
    try {
      const response = await axios.get(
        `${GUESTS_API}/available-users`,
        getAxiosConfig()
      );

      console.log(
        "AVAILABLE GUEST USERS:",
        response.data
      );

      const data = getArrayFromResponse(
        response.data,
        [
          "users",
          "guests",
          "data",
        ]
      );

      setGuests(data);
    } catch (error) {
      console.error(
        "FETCH GUESTS ERROR:",
        error?.response?.data || error
      );

      if (handleAuthError(error)) {
        return;
      }

      setGuests([]);
    }
  };

  // =====================================================
  // FETCH ROOMS
  // =====================================================

  const fetchRooms = async () => {
    try {
      const response = await axios.get(
        ROOMS_API,
        getAxiosConfig()
      );

      console.log(
        "ROOM API RESPONSE:",
        response.data
      );

      const data = getArrayFromResponse(
        response.data,
        [
          "rooms",
          "data",
        ]
      );

      setRooms(data);
    } catch (error) {
      console.error(
        "FETCH ROOMS ERROR:",
        error?.response?.data || error
      );

      if (handleAuthError(error)) {
        return;
      }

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

        const token = getToken();

        if (!token) {
          navigate("/login", {
            replace: true,
          });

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
  }, [navigate]);

  // =====================================================
  // OPEN NEW RESERVATION
  // =====================================================

  const handleOpenAdd = async () => {
    setEditingReservation(null);

    setFormData({
      ...initialForm,
    });

    // Modal open hone se pehle latest guests/rooms
    // load karenge
    await Promise.all([
      fetchGuests(),
      fetchRooms(),
    ]);

    setShowModal(true);
  };

  // =====================================================
  // EDIT
  // =====================================================

  const handleEdit = async (reservation) => {
    const id = getId(reservation);

    if (!id) {
      toast.error("Error", "Reservation ID not found.");
      return;
    }

    // In statuses ko edit nahi karna
    if (
      reservation.status === "Checked In" ||
      reservation.status === "Checked Out" ||
      reservation.status === "Cancelled"
    ) {
      toast.warning("Warning", "This reservation cannot be edited.");

      return;
    }

    setEditingReservation(reservation);

    setFormData({
      guest:
        getId(reservation.guest) || "",

      room:
        getId(reservation.room) || "",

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

      status:
        reservation.status || "Pending",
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
    const {
      name,
      value,
    } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // =====================================================
  // CLOSE MODAL
  // =====================================================

  const handleCloseModal = () => {
    if (saving) {
      return;
    }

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

    // Required validation
    if (
      !formData.guest ||
      !formData.room ||
      !formData.checkIn ||
      !formData.checkOut
    ) {
      toast.warning("Warning", "Please fill all required fields.");

      return;
    }

    // Date validation
    if (
      new Date(formData.checkOut) <=
      new Date(formData.checkIn)
    ) {
      toast.warning("Warning", "Check-out must be after check-in.");

      return;
    }

    try {
      setSaving(true);

      // New reservation ALWAYS Pending
      const payload = {
        guest: formData.guest,
        room: formData.room,
        checkIn: formData.checkIn,
        checkOut: formData.checkOut,

        status: editingReservation
          ? formData.status
          : "Pending",
      };

      console.log(
        "RESERVATION PAYLOAD:",
        payload
      );

      // =================================================
      // UPDATE
      // =================================================

      if (editingReservation) {
        const id =
          getId(editingReservation);

        if (!id) {
          toast.error("Error", "Reservation ID not found.");

          return;
        }

        const response =
          await axios.put(
            `${API_URL}/${id}`,
            payload,
            getAxiosConfig()
          );

        console.log(
          "UPDATE RESERVATION:",
          response.data
        );

        await fetchReservations();

        toast.success("Success", "Reservation updated successfully!");
      }

      // =================================================
      // CREATE
      // =================================================

      else {
        const response =
          await axios.post(
            API_URL,
            payload,
            getAxiosConfig()
          );

        console.log(
          "CREATE RESERVATION:",
          response.data
        );

        await fetchReservations();

        toast.success("Success", "Reservation created successfully!");
      }

      handleCloseModal();
    } catch (error) {
      console.error(
        "SAVE RESERVATION ERROR:",
        error?.response?.data || error
      );

      if (handleAuthError(error)) {
        return;
      }

      toast.error("Error", error?.response?.data?.message || "Unable to save reservation.");
    } finally {
      setSaving(false);
    }
  };

  // =====================================================
  // CONFIRM
  // Pending → Confirmed
  // =====================================================

  const handleConfirm = async (
    reservation
  ) => {
    const id = getId(reservation);

    if (!id) {
      toast.error("Error", "Reservation ID not found.");

      return;
    }

    const confirmed =
      await toast.confirm("Confirm Reservation", `Confirm reservation for ${getGuestName(reservation.guest)}?`, { confirmText: "Confirm", cancelText: "Cancel", danger: false });

    if (!confirmed) {
      return;
    }

    try {
      setActionId(id);

      await axios.put(
        `${API_URL}/${id}/confirm`,
        {},
        getAxiosConfig()
      );

      await fetchReservations();

      toast.success("Success", "Reservation confirmed successfully!");
    } catch (error) {
      console.error(
        "CONFIRM ERROR:",
        error?.response?.data || error
      );

      if (handleAuthError(error)) {
        return;
      }

      toast.error("Error", error?.response?.data?.message || "Unable to confirm reservation.");
    } finally {
      setActionId(null);
    }
  };

  // =====================================================
  // CHECK IN
  // Confirmed → Checked In
  // Room → Occupied
  // =====================================================

  const handleCheckIn = async (
    reservation
  ) => {
    const id = getId(reservation);

    if (!id) {
      toast.error("Error", "Reservation ID not found.");

      return;
    }

    const confirmed =
      await toast.confirm("Check In Guest", `Check in ${getGuestName(reservation.guest)}?`, { confirmText: "Check In", cancelText: "Cancel", danger: false });

    if (!confirmed) {
      return;
    }

    try {
      setActionId(id);

      await axios.put(
        `${API_URL}/${id}/checkin`,
        {},
        getAxiosConfig()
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

      if (handleAuthError(error)) {
        return;
      }

      toast.error("Error", error?.response?.data?.message || "Unable to check in guest.");
    } finally {
      setActionId(null);
    }
  };

  // =====================================================
  // CHECK OUT
  // Checked In → Checked Out
  // Room → Cleaning
  // =====================================================

  const handleCheckOut = async (
    reservation
  ) => {
    const id = getId(reservation);

    if (!id) {
      toast.error("Error", "Reservation ID not found.");

      return;
    }

    const confirmed =
      await toast.confirm("Check Out Guest", `Check out ${getGuestName(reservation.guest)}?`, { confirmText: "Check Out", cancelText: "Cancel", danger: false });

    if (!confirmed) {
      return;
    }

    try {
      setActionId(id);

      await axios.put(
        `${API_URL}/${id}/checkout`,
        {},
        getAxiosConfig()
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

      if (handleAuthError(error)) {
        return;
      }

      toast.error("Error", error?.response?.data?.message || "Unable to check out guest.");
    } finally {
      setActionId(null);
    }
  };

  // =====================================================
  // CANCEL
  // =====================================================

  const handleDelete = async (
    reservation
  ) => {
    const id = getId(reservation);

    if (!id) {
      toast.error("Error", "Reservation ID not found.");

      return;
    }

    const confirmed =
      await toast.confirm("Cancel Reservation", `Are you sure you want to cancel this reservation for ${getGuestName(reservation.guest)}?`, { confirmText: "Cancel Reservation", cancelText: "No", danger: true });

    if (!confirmed) {
      return;
    }

    try {
      setActionId(id);

      await axios.delete(
        `${API_URL}/${id}`,
        getAxiosConfig()
      );

      await Promise.all([
        fetchReservations(),
        fetchRooms(),
      ]);

      toast.success("Success", "Reservation cancelled successfully!");
    } catch (error) {
      console.error(
        "CANCEL RESERVATION ERROR:",
        error?.response?.data || error
      );

      if (handleAuthError(error)) {
        return;
      }

      toast.error("Error", error?.response?.data?.message || "Unable to cancel reservation.");
    } finally {
      setActionId(null);
    }
  };

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <div>
        <PageHeader
          title="Reservations"
          subtitle="View bookings and manage check-in & check-out"
        />

        <div className="flex min-h-[300px] items-center justify-center text-sm text-stone">
          Loading reservations...
        </div>
      </div>
    );
  }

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
            onClick={handleOpenAdd}
          >
            <HiOutlinePlus />
            New Reservation
          </Button>
        }
      />

      {/* =================================================
          RESERVATION TABLE
      ================================================= */}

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
              {reservations.length === 0 ? (
                <tr>
                  <td
                    colSpan="6"
                    className="py-10 text-center text-sm text-stone"
                  >
                    No reservations found.
                  </td>
                </tr>
              ) : (
                reservations.map(
                  (reservation) => {
                    const id =
                      getId(reservation);

                    const status =
                      reservation.status ||
                      "Pending";

                    const busy =
                      actionId === id;

                    return (
                      <Tr key={id}>
                        {/* GUEST */}

                        <Td className="font-medium">
                          {getGuestName(
                            reservation.guest
                          )}
                        </Td>

                        {/* ROOM */}

                        <Td className="text-stone">
                          Room{" "}
                          {getRoomName(
                            reservation.room
                          )}
                        </Td>

                        {/* ARRIVAL */}

                        <Td className="text-stone">
                          {reservation.checkIn
                            ? new Date(
                                reservation.checkIn
                              ).toLocaleDateString()
                            : "-"}
                        </Td>

                        {/* DEPARTURE */}

                        <Td className="text-stone">
                          {reservation.checkOut
                            ? new Date(
                                reservation.checkOut
                              ).toLocaleDateString()
                            : "-"}
                        </Td>

                        {/* STATUS */}

                        <Td>
                          <Badge>
                            {status}
                          </Badge>
                        </Td>

                        {/* ACTIONS */}

                        <Td>
                          <div className="flex items-center gap-2">

                            {/* CONFIRM */}

                            {status ===
                              "Pending" && (
                              <RowAction
                                icon={
                                  HiOutlineCheck
                                }
                                title="Confirm"
                                tone="emerald"
                                onClick={() =>
                                  handleConfirm(
                                    reservation
                                  )
                                }
                                disabled={
                                  busy
                                }
                              />
                            )}

                            {/* EDIT */}

                            {status !==
                              "Checked In" &&
                              status !==
                                "Checked Out" &&
                              status !==
                                "Cancelled" && (
                                <RowAction
                                  icon={
                                    HiOutlinePencil
                                  }
                                  title="Edit"
                                  tone="sky"
                                  onClick={() =>
                                    handleEdit(
                                      reservation
                                    )
                                  }
                                  disabled={
                                    busy
                                  }
                                />
                              )}

                            {/* CHECK IN */}

                            {status ===
                              "Confirmed" && (
                              <RowAction
                                icon={
                                  HiOutlineLogin
                                }
                                title="Check In"
                                tone="emerald"
                                onClick={() =>
                                  handleCheckIn(
                                    reservation
                                  )
                                }
                                disabled={
                                  busy
                                }
                              />
                            )}

                            {/* CHECK OUT */}

                            {status ===
                              "Checked In" && (
                              <RowAction
                                icon={
                                  HiOutlineLogout
                                }
                                title="Check Out"
                                tone="sky"
                                onClick={() =>
                                  handleCheckOut(
                                    reservation
                                  )
                                }
                                disabled={
                                  busy
                                }
                              />
                            )}

                            {/* CANCEL */}

                            {status !==
                              "Checked In" &&
                              status !==
                                "Checked Out" &&
                              status !==
                                "Cancelled" && (
                                <RowAction
                                  icon={
                                    HiOutlineTrash
                                  }
                                  title="Cancel"
                                  tone="danger"
                                  onClick={() =>
                                    handleDelete(
                                      reservation
                                    )
                                  }
                                  disabled={
                                    busy
                                  }
                                />
                              )}
                          </div>
                        </Td>
                      </Tr>
                    );
                  }
                )
              )}
            </tbody>
          </table>
        </TableWrap>
      </Card>

      {/* =================================================
          NEW / EDIT RESERVATION MODAL
      ================================================= */}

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
                    required
                    disabled={saving}
                    className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold disabled:opacity-50"
                  >
                    <option value="">
                      {guests.length === 0
                        ? "No guest accounts available"
                        : "Select Guest"}
                    </option>

                    {guests.map(
                      (guest) => {
                        const id =
                          getId(guest);

                        return (
                          <option
                            key={id}
                            value={id}
                          >
                            {guest.name ||
                              guest.fullName ||
                              `${guest.firstName || ""} ${
                                guest.lastName || ""
                              }`.trim() ||
                              "Unnamed Guest"}
                          </option>
                        );
                      }
                    )}
                  </select>

                  {guests.length === 0 && (
                    <p className="mt-2 text-[11px] text-red-500">
                      No registered guest
                      accounts available.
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
                    required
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
                          room.status ===
                            "Available" ||
                          getId(room) ===
                            formData.room
                      )
                      .map(
                        (room) => {
                          const id =
                            getId(room);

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
                        }
                      )}
                  </select>

                  {formData.room && (
                    <p className="mt-2 text-[11px] text-stone">
                      Selected:{" "}
                      {getRoomName(
                        formData.room
                      )}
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
                    required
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
                    required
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
                      New reservations start as
                      Pending. Confirm them from
                      the Actions column.
                    </p>
                  )}
                </div>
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
