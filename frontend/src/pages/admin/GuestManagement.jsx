import { useEffect, useState } from "react";
import axios from "axios";
import { useToast } from "../../components/common/Toast";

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

import Button from "../../components/common/Button";
import PasswordInput from "../../components/common/PasswordInput";
import { API_BASE_URL } from "../../config/api.js";

const initialForm = {
  user: "",
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  address: "",
  nationality: "",
  preferences: "",
  password: "", // Agar password bhi isi form mein hai
};

export default function GuestManagement() {
  const toast = useToast();
  const [guests, setGuests] = useState([]);
  const [users, setUsers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [editingGuest, setEditingGuest] = useState(null);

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

    const fullName =
      `${guest.firstName || ""} ${guest.lastName || ""}`.trim();

    return (
      fullName ||
      guest.user?.name ||
      guest.user?.email ||
      guest.email ||
      "Unknown Guest"
    );
  };

  // =====================================================
  // FETCH GUESTS
  // =====================================================

  const fetchGuests = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      if (!token) {
        toast.error("Not Logged In", "Please login first.");
        window.location.href = "/login";
        return;
      }

      const response = await axios.get(`${API_BASE_URL}/api/guests`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      console.log("GUESTS:", response.data);

      setGuests(response.data?.guests || []);
    } catch (error) {
      console.error(
        "FETCH GUESTS ERROR:",
        error?.response?.data || error
      );

      if (handleAuthError(error)) {
        return;
      }

      toast.error("Error", error?.response?.data?.message || "Unable to load guests.");
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // FETCH AVAILABLE GUEST USERS
  // =====================================================

  const fetchAvailableUsers = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.get(
        `${API_BASE_URL}/api/guests/available-users`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      console.log(
        "AVAILABLE GUEST USERS:",
        response.data
      );

      setUsers(response.data?.users || []);
    } catch (error) {
      console.error(
        "FETCH AVAILABLE USERS ERROR:",
        error?.response?.data || error
      );

      if (handleAuthError(error)) {
        return;
      }

      toast.error("Error", error?.response?.data?.message || "Unable to load registered guest users.");
    }
  };

  // =====================================================
  // INITIAL LOAD
  // =====================================================

  useEffect(() => {
    fetchGuests();
    fetchAvailableUsers();
  }, []);

  // =====================================================
  // ADD
  // =====================================================

  const handleAdd = async () => {
    setEditingGuest(null);

    setFormData({
      ...initialForm,
    });

    await fetchAvailableUsers();

    setShowModal(true);
  };

  // =====================================================
  // EDIT
  // =====================================================

  const handleEdit = (guest) => {
    const id = getId(guest);

    if (!id) {
      toast.error("Not Found", "Guest ID not found.");
      return;
    }

    setEditingGuest(guest);

    setFormData({
      user: getId(guest.user) || "",
      firstName: guest.firstName || "",
      lastName: guest.lastName || "",
      email: guest.email || "",
      phone: guest.phone || "",
      address: guest.address || "",
      nationality: guest.nationality || "",
      preferences:
        typeof guest.preferences === "string"
          ? guest.preferences
          : "",
      password: "", // Edit ke waqt password blank rakhein ge jab tak change na karna ho
    });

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

    if (name === "user") {
      const selectedUser = users.find(
        (user) => getId(user) === value
      );

      if (selectedUser) {
        const nameParts = (
          selectedUser.name || ""
        )
          .trim()
          .split(" ");

        const firstName =
          nameParts.shift() || "";

        const lastName =
          nameParts.join(" ");

        setFormData((prev) => ({
          ...prev,
          user: value,
          email:
            selectedUser.email ||
            prev.email ||
            "",
          phone:
            selectedUser.phone ||
            prev.phone ||
            "",
          firstName:
            prev.firstName ||
            firstName,
          lastName:
            prev.lastName ||
            lastName,
        }));
      }
    }
  };

  // =====================================================
  // CLOSE
  // =====================================================

  const handleClose = () => {
    if (saving) return;

    setShowModal(false);
    setEditingGuest(null);

    setFormData({
      ...initialForm,
    });
  };

  // =====================================================
  // SUBMIT
  // =====================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!editingGuest && !formData.user) {
      toast.warning("Select Guest", "Please select a registered guest user.");
      return;
    }

    if (
      !formData.firstName.trim() ||
      !formData.lastName.trim() ||
      !formData.email.trim() ||
      !formData.phone.trim() ||
      !formData.address.trim()
    ) {
      toast.warning("Missing Fields", "Please fill all required fields.");
      return;
    }

    // =====================================================
    // VALIDATIONS: Phone (11 digits) & Password (min 8 chars)
    // =====================================================

    const phoneRegex = /^\d{11}$/;
    if (!phoneRegex.test(formData.phone.trim())) {
      toast.warning("Invalid Phone", "Phone number must be exactly 11 digits (e.g., 03XXXXXXXXX).");
      return;
    }

    // Agar naya user create ho raha hai ya password field bhari gayi hai
    if (!editingGuest || formData.password.trim()) {
      if (formData.password.trim().length < 8) {
        toast.warning("Weak Password", "Password must be at least 8 characters long.");
        return;
      }
    }

    try {
      setSaving(true);

      const payload = {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        address: formData.address.trim(),
        nationality: formData.nationality.trim(),
        preferences: formData.preferences.trim(),
      };

      // Agar password bhi bhejna ho backend par
      if (formData.password.trim()) {
        payload.password = formData.password.trim();
      }

      console.log("GUEST PAYLOAD:", payload);

      if (editingGuest) {
        const id = getId(editingGuest);

        if (!id) {
          toast.error("Not Found", "Guest ID not found.");
          return;
        }

        const response = await axios.put(
          `${API_BASE_URL}/api/guests/` + id,
          payload,
          {
            headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
          }
        );

        const updatedGuest = response.data?.guest;

        if (updatedGuest) {
          setGuests((prev) =>
            prev.map((item) =>
              getId(item) === id
                ? updatedGuest
                : item
            )
          );
        }

        toast.success("Guest Updated", "Guest updated successfully!");
      } else {
        const createPayload = {
          ...payload,
          user: formData.user,
        };

        const response = await axios.post(
          `${API_BASE_URL}/api/guests`,
          createPayload,
          {
            headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
          }
        );

        const createdGuest = response.data?.guest;

        if (createdGuest) {
          setGuests((prev) => [
            ...prev,
            createdGuest,
          ]);
        }

        await fetchAvailableUsers();

        toast.success("Guest Created", "Guest profile created successfully!");
      }

      handleClose();
    } catch (error) {
      console.error(
        "SAVE GUEST ERROR:",
        error?.response?.data || error
      );

      if (handleAuthError(error)) {
        return;
      }

      toast.error("Error", error?.response?.data?.message || "Unable to save guest.");
    } finally {
      setSaving(false);
    }
  };

  // =====================================================
  // DELETE
  // =====================================================

  const handleDelete = async (guest) => {
    const id = getId(guest);

    if (!id) {
      toast.error("Not Found", "Guest ID not found.");
      return;
    }

    const confirmed = await toast.confirm("Delete Guest", `Are you sure you want to delete ${getGuestName(guest)}?`, { confirmText: "Delete", cancelText: "Cancel", danger: true });

    if (!confirmed) return;

    try {
      setDeletingId(id);

      await axios.delete(
        `${API_BASE_URL}/api/guests/` + id,
        {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        }
      );

      setGuests((prev) =>
        prev.filter(
          (item) => getId(item) !== id
        )
      );

      await fetchAvailableUsers();

      toast.success("Guest Deleted", "Guest deleted successfully!");
    } catch (error) {
      console.error(
        "DELETE GUEST ERROR:",
        error?.response?.data || error
      );

      if (handleAuthError(error)) {
        return;
      }

      toast.error("Error", error?.response?.data?.message || "Unable to delete guest.");
    } finally {
      setDeletingId(null);
    }
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div>
      <PageHeader
        title="Guests"
        subtitle="View and manage guest profiles"
        action={
          <Button
            size="sm"
            onClick={handleAdd}
          >
            <HiOutlinePlus />
            Add Guest
          </Button>
        }
      />

      <Card>
        <TableWrap>
          <table className="w-full">
            <thead>
              <tr>
                <Th>Name</Th>
                <Th>Email</Th>
                <Th>Phone</Th>
                <Th>Nationality</Th>
                <Th>Address</Th>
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
                    Loading guests...
                  </td>
                </tr>
              ) : guests.length === 0 ? (
                <tr>
                  <td
                    colSpan="6"
                    className="py-10 text-center text-sm text-stone"
                  >
                    No guests found
                  </td>
                </tr>
              ) : (
                guests.map((guest) => {
                  const id = getId(guest);

                  const name =
                    getGuestName(guest);

                  const firstLetter = (
                    guest.firstName ||
                    guest.user?.name ||
                    guest.email ||
                    "G"
                  )
                    .charAt(0)
                    .toUpperCase();

                  const deleting =
                    deletingId === id;

                  return (
                    <Tr key={id}>
                      <Td>
                        <div className="flex items-center gap-3">
                          <span className="flex h-8 w-8 items-center justify-center bg-onyx font-display text-[12px] text-gold">
                            {firstLetter}
                          </span>

                          <span className="font-medium">
                            {name}
                          </span>
                        </div>
                      </Td>

                      <Td className="text-stone">
                        {guest.email ||
                          guest.user?.email ||
                          "-"}
                      </Td>

                      <Td className="text-stone">
                        {guest.phone ||
                          guest.user?.phone ||
                          "-"}
                      </Td>

                      <Td className="text-stone">
                        {guest.nationality ||
                          "-"}
                      </Td>

                      <Td className="text-stone">
                        {guest.address || "-"}
                      </Td>

                      <Td>
                        <div className="flex items-center gap-2">
                          <RowAction
                            icon={
                              HiOutlinePencil
                            }
                            title="Edit"
                            onClick={() =>
                              handleEdit(
                                guest
                              )
                            }
                          />

                          <RowAction
                            icon={
                              HiOutlineTrash
                            }
                            title="Delete"
                            tone="danger"
                            onClick={() =>
                              handleDelete(
                                guest
                              )
                            }
                            disabled={
                              deleting
                            }
                          />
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

      {/* =================================================
          ADD / EDIT MODAL
      ================================================= */}

      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white shadow-2xl">

            {/* HEADER */}

            <div className="flex items-center justify-between border-b border-line px-6 py-5">
              <div>
                <h2 className="font-display text-2xl font-light text-ink">
                  {editingGuest
                    ? "Edit Guest"
                    : "Add Guest"}
                </h2>

                <p className="mt-1 text-xs text-stone">
                  {editingGuest
                    ? "Update guest profile"
                    : "Create profile for a registered guest"}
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

                {/* REGISTERED GUEST */}

                {!editingGuest && (
                  <div className="sm:col-span-2">
                    <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">
                      Registered Guest
                    </label>

                    <select
                      name="user"
                      value={formData.user}
                      onChange={handleChange}
                      disabled={
                        saving ||
                        users.length === 0
                      }
                      className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold disabled:opacity-50"
                    >
                      <option value="">
                        Select registered guest
                      </option>

                      {users.map((user) => (
                        <option
                          key={getId(user)}
                          value={getId(user)}
                        >
                          {user.name || "Guest"}
                        </option>
                      ))}
                    </select>

                    {users.length === 0 && (
                      <p className="mt-2 text-[11px] text-red-500">
                        No registered guest users
                        are available.
                      </p>
                    )}

                    <p className="mt-2 text-[11px] text-stone">
                      Guest must register first.
                      Only users with the{" "}
                      <b>guest</b> role are shown
                      here.
                    </p>
                  </div>
                )}

                {/* FIRST NAME */}

                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">
                    First Name
                  </label>

                  <input
                    type="text"
                    name="firstName"
                    value={
                      formData.firstName
                    }
                    onChange={handleChange}
                    disabled={saving}
                    placeholder="First name"
                    className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold disabled:opacity-50"
                  />
                </div>

                {/* LAST NAME */}

                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">
                    Last Name
                  </label>

                  <input
                    type="text"
                    name="lastName"
                    value={
                      formData.lastName
                    }
                    onChange={handleChange}
                    disabled={saving}
                    placeholder="Last name"
                    className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold disabled:opacity-50"
                  />
                </div>

                {/* EMAIL */}

                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">
                    Email
                  </label>

                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={saving}
                    placeholder="guest@email.com"
                    className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold disabled:opacity-50"
                  />
                </div>

                {/* PHONE */}

                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">
                    Phone (11 Digits)
                  </label>

                  <input
                    type="text"
                    name="phone"
                    maxLength={11}
                    value={formData.phone}
                    onChange={handleChange}
                    disabled={saving}
                    placeholder="03XXXXXXXXX"
                    className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold disabled:opacity-50"
                  />
                </div>

                {/* PASSWORD (Optional/Required check) */}
                {!editingGuest && (
                  <div className="sm:col-span-2">
                    <PasswordInput
                      label="Password (Min 8 Characters)"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      disabled={saving}
                      placeholder="Enter password (min 8 chars)"
                      required
                      minLength={8}
                    />
                  </div>
                )}

                {/* NATIONALITY */}

                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">
                    Nationality
                  </label>

                  <input
                    type="text"
                    name="nationality"
                    value={
                      formData.nationality
                    }
                    onChange={handleChange}
                    disabled={saving}
                    placeholder="Pakistani"
                    className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold disabled:opacity-50"
                  />
                </div>

                {/* ADDRESS */}

                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">
                    Address
                  </label>

                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    disabled={saving}
                    placeholder="Guest address"
                    className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold disabled:opacity-50"
                  />
                </div>

                {/* PREFERENCES */}

                <div className="sm:col-span-2">
                  <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">
                    Preferences
                  </label>

                  <textarea
                    name="preferences"
                    value={
                      formData.preferences
                    }
                    onChange={handleChange}
                    disabled={saving}
                    rows="3"
                    placeholder="Optional guest preferences"
                    className="mt-2 w-full resize-none border border-line bg-transparent px-3 py-3 text-sm outline-none focus:border-gold disabled:opacity-50"
                  />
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
                    (!editingGuest &&
                      !formData.user)
                  }
                >
                  {saving
                    ? "Saving..."
                    : editingGuest
                    ? "Update Guest"
                    : "Create Guest"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}