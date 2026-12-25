import { useEffect, useState } from "react";
import axios from "axios";
import { HiOutlinePlus, HiOutlineX } from "react-icons/hi";
import PageHeader from "../../components/dashboard/PageHeader";
import Card, {
  Th,
  Td,
  Tr,
  TableWrap,
} from "../../components/dashboard/Card";
import Badge from "../../components/common/Badge";
import Button from "../../components/common/Button";
import { useToast } from "../../components/common/Toast";
import { API_BASE_URL } from "../../config/api.js";

const initialForm = {
  roomNumber: "",
  issueType: "AC",
  description: "",
  assignedStaff: "",
  priority: "Medium",
  estimatedCost: 0,
};

export default function MaintenanceOverview() {
  const toast = useToast();
  const [maintenanceList, setMaintenanceList] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [staff, setStaff] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState(initialForm);

  // Get Logged-in User
  const getUser = () => {
    try {
      const user = localStorage.getItem("user");
      return user ? JSON.parse(user) : null;
    } catch {
      return null;
    }
  };

  const user = getUser();
  const canCreate =
    user?.role === "admin" ||
    user?.role === "manager" ||
    user?.role === "receptionist";

  // Fetch Maintenance Requests
  const fetchMaintenance = async () => {
    try {
      setLoading(true);
      setError("");
      const token = localStorage.getItem("token");

      const res = await axios.get(`${API_BASE_URL}/api/maintenance`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setMaintenanceList(res.data.data || []);
    } catch (err) {
      console.error("Maintenance fetch error:", err);
      setError(err.response?.data?.message || "Failed to load maintenance requests");
    } finally {
      setLoading(false);
    }
  };

  // Fetch Rooms
  const fetchRooms = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API_BASE_URL}/api/rooms`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setRooms(res.data.data || res.data.rooms || []);
    } catch (err) {
      console.error("Fetch rooms error:", err);
      setRooms([]);
    }
  };

  // Fetch Staff
  const fetchStaff = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API_BASE_URL}/api/staff`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const users = res.data.staff || res.data.data || res.data.users || [];
      setStaff(users);
    } catch (err) {
      console.error("Fetch staff error:", err);
      setStaff([]);
    }
  };

  useEffect(() => {
    fetchMaintenance();
  }, []);

  // Open Modal
  const handleAdd = async () => {
    setFormData(initialForm);
    await Promise.all([fetchRooms(), fetchStaff()]);
    setShowModal(true);
  };

  // Close Modal
  const handleClose = () => {
    if (saving) return;
    setShowModal(false);
    setFormData(initialForm);
  };

  // Handle Form Change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Submit New Maintenance
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (
      !formData.roomNumber ||
      !formData.issueType ||
      !formData.description ||
      !formData.assignedStaff
    ) {
      toast.warning("Warning", "Please fill in all required fields.");
      return;
    }

    try {
      setSaving(true);
      const token = localStorage.getItem("token");
      
      const reportedByName = user?.name || user?.username || "Admin";

      const payload = {
        ...formData,
        reportedBy: reportedByName,
        estimatedCost: Number(formData.estimatedCost) || 0,
      };

      await axios.post(`${API_BASE_URL}/api/maintenance`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      toast.success("Success", "Maintenance request created successfully!");
      handleClose();
      fetchMaintenance();
    } catch (err) {
      console.error("Create error:", err);
      toast.error("Error", err.message || "Failed to create maintenance request");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Maintenance"
        subtitle="Issues reported across the property and their resolution status"
        action={
          canCreate ? (
            <Button size="sm" onClick={handleAdd}>
              <HiOutlinePlus />
              Report Issue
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
                <Th>Issue</Th>
                <Th>Description</Th>
                <Th>Reported By</Th>
                <Th>Assigned To</Th>
                <Th>Priority</Th>
                <Th>Status</Th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <Tr>
                  <Td colSpan={7} className="text-center text-stone">
                    Loading maintenance requests...
                  </Td>
                </Tr>
              ) : error ? (
                <Tr>
                  <Td colSpan={7} className="text-center text-red-500">
                    {error}
                  </Td>
                </Tr>
              ) : maintenanceList.length === 0 ? (
                <Tr>
                  <Td colSpan={7} className="text-center text-stone">
                    No maintenance requests found.
                  </Td>
                </Tr>
              ) : (
                maintenanceList.map((m) => (
                  <Tr key={m._id}>
                    <Td className="font-medium">{m.roomNumber}</Td>
                    <Td className="text-stone">{m.issueType}</Td>
                    <Td className="max-w-xs whitespace-normal text-stone">
                      {m.description}
                    </Td>
                    <Td className="text-stone">{m.reportedBy}</Td>
                    <Td className="text-stone">{m.assignedStaff}</Td>
                    <Td>
                      <Badge>{m.priority}</Badge>
                    </Td>
                    <Td>
                      <Badge>{m.status}</Badge>
                    </Td>
                  </Tr>
                ))
              )}
            </tbody>
          </table>
        </TableWrap>
      </Card>

      {/* CREATE MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-line px-6 py-5">
              <div>
                <h2 className="font-display text-2xl font-light text-ink">
                  Report Maintenance Issue
                </h2>
                <p className="mt-1 text-xs text-stone">
                  Create a new maintenance task for a room
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                disabled={saving}
                className="text-xl text-stone hover:text-ink"
              >
                <HiOutlineX />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {/* Room Number */}
                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">
                    Room Number *
                  </label>
                  <select
                    name="roomNumber"
                    value={formData.roomNumber}
                    onChange={handleChange}
                    disabled={saving}
                    className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold"
                  >
                    <option value="">Select Room</option>
                    {rooms.map((room) => {
                      const rNum =
                        room.roomNumber || room.number || room.name;
                      return (
                        <option key={room._id} value={rNum}>
                          Room {rNum}
                        </option>
                      );
                    })}
                  </select>
                </div>

                {/* Issue Type */}
                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">
                    Issue Type *
                  </label>
                  <select
                    name="issueType"
                    value={formData.issueType}
                    onChange={handleChange}
                    disabled={saving}
                    className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold"
                  >
                    <option value="AC">AC</option>
                    <option value="Plumbing">Plumbing</option>
                    <option value="Electricity">Electricity</option>
                    <option value="Furniture">Furniture</option>
                    <option value="Internet">Internet</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                {/* Assigned Staff */}
                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">
                    Assign Staff *
                  </label>
                  <select
                    name="assignedStaff"
                    value={formData.assignedStaff}
                    onChange={handleChange}
                    disabled={saving}
                    className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold"
                  >
                    <option value="">Select Staff</option>
                    {staff.map((s) => {
                      const sName = s.name || s.fullName || s.username;
                      return (
                        <option key={s._id} value={sName}>
                          {sName} ({s.role})
                        </option>
                      );
                    })}
                  </select>
                </div>

                {/* Priority */}
                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">
                    Priority
                  </label>
                  <select
                    name="priority"
                    value={formData.priority}
                    onChange={handleChange}
                    disabled={saving}
                    className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>

                {/* Estimated Cost */}
                <div className="sm:col-span-2">
                  <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">
                    Estimated Cost ($)
                  </label>
                  <input
                    type="number"
                    name="estimatedCost"
                    value={formData.estimatedCost}
                    onChange={handleChange}
                    disabled={saving}
                    className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold"
                  />
                </div>
              </div>

              {/* Description */}
              <div className="mt-5">
                <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">
                  Description *
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  disabled={saving}
                  rows="3"
                  placeholder="Describe the issue in detail..."
                  className="mt-2 w-full resize-none border border-line bg-transparent p-3 text-sm outline-none focus:border-gold"
                />
              </div>

              {/* Actions */}
              <div className="mt-7 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={handleClose}
                  disabled={saving}
                  className="border border-line px-6 py-3 text-[10px] uppercase tracking-[0.2em] text-stone"
                >
                  Cancel
                </button>
                <Button type="submit" disabled={saving}>
                  {saving ? "Reporting..." : "Submit Issue"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}