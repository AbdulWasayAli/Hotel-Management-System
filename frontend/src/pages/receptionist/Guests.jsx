import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { HiOutlinePlus, HiOutlinePencil, HiOutlineX } from "react-icons/hi";
import { useToast } from "../../components/common/Toast";
import PageHeader from "../../components/dashboard/PageHeader";
import Card, { Th, Td, Tr, TableWrap, RowAction } from "../../components/dashboard/Card";
import Button from "../../components/common/Button";
import axios from "axios";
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
};

export default function Guests() {
  const toast = useToast();
  const [guests, setGuests] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [showModal, setShowModal] = useState(false);
  const [editingGuest, setEditingGuest] = useState(null);
  const [formData, setFormData] = useState({ ...initialForm });

  const navigate = useNavigate();

  // =====================================================
  // FETCH GUESTS
  // =====================================================
  const fetchGuests = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login", { replace: true });
        return;
      }

      const res = await axios.get(`${API_BASE_URL}/api/guests`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });

      const result = res.data;
      console.log("API GUESTS RESPONSE:", result);

      let data = [];
      if (Array.isArray(result)) {
        data = result;
      } else if (Array.isArray(result.guests)) {
        data = result.guests;
      } else if (Array.isArray(result.data)) {
        data = result.data;
      } else if (Array.isArray(result.users)) {
        data = result.users;
      }

      setGuests(data);
    } catch (error) {
      console.error("FETCH GUESTS ERROR:", error);
      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login", { replace: true });
        return;
      }
      setGuests([]);
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // FETCH AVAILABLE USERS (For Dropdown)
  // =====================================================
  const fetchAvailableUsers = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/guests/available-users`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      const result = res.data;
      setUsers(result.users || result.data || (Array.isArray(result) ? result : []));
    } catch (error) {
      console.error("FETCH AVAILABLE USERS ERROR:", error);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }
    fetchGuests();
  }, [navigate]);

  // =====================================================
  // MODAL HANDLERS
  // =====================================================
  const handleOpenAdd = async () => {
    setEditingGuest(null);
    setFormData({ ...initialForm });
    await fetchAvailableUsers();
    setShowModal(true);
  };

  const handleOpenEdit = (guest) => {
    setEditingGuest(guest);
    setFormData({
      user: guest.user?._id || guest.user || "",
      firstName: guest.firstName || "",
      lastName: guest.lastName || "",
      email: guest.email || "",
      phone: guest.phone || "",
      address: guest.address || "",
      nationality: guest.nationality || "",
      preferences: guest.preferences || "",
    });
    setShowModal(true);
  };

  const handleCloseModal = () => {
    if (saving) return;
    setShowModal(false);
    setEditingGuest(null);
    setFormData({ ...initialForm });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Auto-fill details if registered user is selected
    if (name === "user") {
      const selected = users.find((u) => (u._id || u.id) === value);
      if (selected) {
        const parts = (selected.name || "").trim().split(" ");
        const fName = parts.shift() || "";
        const lName = parts.join(" ");
        setFormData((prev) => ({
          ...prev,
          user: value,
          email: selected.email || prev.email,
          phone: selected.phone || prev.phone,
          firstName: prev.firstName || fName,
          lastName: prev.lastName || lName,
        }));
      }
    }
  };

  // =====================================================
  // SUBMIT FORM (CREATE / UPDATE)
  // =====================================================
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!editingGuest && !formData.user) {
      toast.warning("Select Guest", "Please select a registered guest user.");
      return;
    }

    try {
      setSaving(true);
      const guestId = editingGuest?._id || editingGuest?.id;

      if (editingGuest) {
        await axios.put(`${API_BASE_URL}/api/guests/` + guestId, formData, {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
      } else {
        await axios.post(`${API_BASE_URL}/api/guests`, formData, {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
      }

      toast.success("Success", editingGuest ? "Guest updated successfully!" : "Guest profile created successfully!");
      handleCloseModal();
      fetchGuests();
    } catch (error) {
      console.error("SAVE GUEST ERROR:", error);
      toast.error("Error", error.message || "An error occurred while saving.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div>
        <PageHeader title="Guest Profiles" subtitle="Register and manage guest information" />
        <div className="flex min-h-[300px] items-center justify-center text-sm text-stone">
          Loading guest profiles...
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Guest Profiles"
        subtitle="Register and manage guest information"
        action={
          <Button size="sm" onClick={handleOpenAdd}>
            <HiOutlinePlus /> Add Guest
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
                <Th>Actions</Th>
              </tr>
            </thead>
            <tbody>
              {guests.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-10 text-center text-sm text-stone">
                    No guests found.
                  </td>
                </tr>
              ) : (
                guests.map((g) => {
                  const guestId = g._id || g.id || Math.random();
                  const fullName = g.name || `${g.firstName || ""} ${g.lastName || ""}`.trim() || g.email || "Guest";
                  const firstLetter = fullName.charAt(0).toUpperCase();

                  return (
                    <Tr key={guestId}>
                      <Td>
                        <div className="flex items-center gap-3">
                          <span className="flex h-8 w-8 items-center justify-center bg-onyx font-display text-[12px] text-gold">
                            {firstLetter}
                          </span>
                          <span className="font-medium">{fullName}</span>
                        </div>
                      </Td>
                      <Td className="text-stone">{g.email || g.user?.email || "-"}</Td>
                      <Td className="text-stone">{g.phone || g.user?.phone || "-"}</Td>
                      <Td className="text-stone">{g.nationality || "-"}</Td>
                      <Td>
                        <RowAction icon={HiOutlinePencil} title="Edit" onClick={() => handleOpenEdit(g)} />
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
          ADD / EDIT MODAL
      ===================================================== */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-line px-6 py-5">
              <div>
                <h2 className="font-display text-2xl font-light text-ink">
                  {editingGuest ? "Edit Guest" : "Add Guest"}
                </h2>
                <p className="mt-1 text-xs text-stone">
                  {editingGuest ? "Update guest profile details" : "Create profile for a registered guest"}
                </p>
              </div>
              <button type="button" onClick={handleCloseModal} disabled={saving} className="text-xl text-stone hover:text-ink">
                <HiOutlineX />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {!editingGuest && (
                  <div className="sm:col-span-2">
                    <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">Registered Guest</label>
                    <select
                      name="user"
                      value={formData.user}
                      onChange={handleChange}
                      disabled={saving}
                      className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold"
                    >
                      <option value="">Select registered guest user</option>
                      {users.map((u) => (
                        <option key={u._id || u.id} value={u._id || u.id}>
                          {u.name} ({u.email})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">First Name</label>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    required
                    placeholder="First name"
                    className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">Last Name</label>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    required
                    placeholder="Last name"
                    className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    placeholder="Email address"
                    className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">Phone</label>
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    placeholder="Phone number"
                    className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">Nationality</label>
                  <input
                    type="text"
                    name="nationality"
                    value={formData.nationality}
                    onChange={handleChange}
                    placeholder="Nationality"
                    className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">Address</label>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    required
                    placeholder="Address"
                    className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">Preferences</label>
                  <textarea
                    name="preferences"
                    value={formData.preferences}
                    onChange={handleChange}
                    rows="3"
                    placeholder="Optional preferences"
                    className="mt-2 w-full resize-none border border-line bg-transparent px-3 py-3 text-sm outline-none focus:border-gold"
                  />
                </div>
              </div>

              <div className="mt-7 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  disabled={saving}
                  className="border border-line px-6 py-3 text-[10px] uppercase tracking-[0.2em] text-stone hover:border-stone"
                >
                  Cancel
                </button>
                <Button type="submit" disabled={saving}>
                  {saving ? "Saving..." : editingGuest ? "Update Guest" : "Create Guest"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
