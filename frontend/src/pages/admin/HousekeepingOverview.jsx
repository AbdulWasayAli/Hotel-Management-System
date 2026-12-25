import { useEffect, useState } from "react";
import axios from "axios";
import {
  HiOutlinePlus,
  HiOutlineX,
} from "react-icons/hi";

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
  room: "",
  assignedStaff: "",
  cleaningDate: "",
  cleaningTime: "",
  priority: "Medium",
  notes: "",
};

export default function HousekeepingOverview() {
  const toast = useToast();

  const [tasks, setTasks] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [staff, setStaff] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  const [showModal, setShowModal] =
    useState(false);

  const [formData, setFormData] =
    useState(initialForm);

  // =====================================================
  // USER
  // =====================================================

  const getUser = () => {
    try {
      const user =
        localStorage.getItem("user");

      return user
        ? JSON.parse(user)
        : null;
    } catch {
      return null;
    }
  };

  const user = getUser();

  const canCreate =
    user?.role === "admin" ||
    user?.role === "manager";

  // =====================================================
  // FETCH TASKS
  // =====================================================

  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");
      const response = await axios.get(
        `${API_BASE_URL}/api/housekeeping`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setTasks(response.data?.data || []);
    } catch (error) {
      console.error(
        "FETCH HOUSEKEEPING ERROR:",
        error?.response?.data || error
      );

      setError(
        error?.response?.data?.message ||
          "Failed to load housekeeping tasks"
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // FETCH ROOMS (Filtered by status "Cleaning")
  // =====================================================

  const fetchRooms = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `${API_BASE_URL}/api/rooms`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const data =
        response.data?.data ||
        response.data?.rooms ||
        [];

      // Sirf woh rooms filter karo jinka status "Cleaning" ho
      const cleaningRooms = data.filter(
        (room) => room.status === "Cleaning"
      );

      setRooms(cleaningRooms);
    } catch (error) {
      console.error(
        "FETCH ROOMS ERROR:",
        error?.response?.data || error
      );

      setRooms([]);
    }
  };

  // =====================================================
  // FETCH HOUSEKEEPING STAFF
  // =====================================================

  const fetchStaff = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `${API_BASE_URL}/api/staff`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const users =
        response.data?.staff ||
        response.data?.data ||
        response.data?.users ||
        response.data ||
        [];

      const housekeepingStaff =
        users.filter(
          (item) =>
            item.role === "housekeeping" &&
            item.isActive !== false
        );

      setStaff(housekeepingStaff);
    } catch (error) {
      console.error(
        "FETCH HOUSEKEEPING STAFF ERROR:",
        error?.response?.data || error
      );

      setStaff([]);
    }
  };

  // =====================================================
  // INITIAL LOAD
  // =====================================================

  useEffect(() => {
    fetchTasks();
  }, []);

  // =====================================================
  // OPEN CREATE MODAL
  // =====================================================

  const handleAdd = async () => {
    if (!canCreate) {
      toast.error("Access Denied", "Only Admin or Manager can create housekeeping tasks.");
      return;
    }

    setFormData({
      ...initialForm,
    });

    await Promise.all([
      fetchRooms(),
      fetchStaff(),
    ]);

    setShowModal(true);
  };

  // =====================================================
  // CLOSE MODAL
  // =====================================================

  const handleClose = () => {
    if (saving) return;

    setShowModal(false);

    setFormData({
      ...initialForm,
    });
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
  // CREATE TASK
  // =====================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.room ||
      !formData.assignedStaff ||
      !formData.cleaningDate ||
      !formData.cleaningTime
    ) {
      toast.warning("Missing Fields", "Please select room, staff, date and time.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        room: formData.room,
        assignedStaff:
          formData.assignedStaff,
        cleaningDate:
          formData.cleaningDate,
        cleaningTime:
          formData.cleaningTime,
        priority:
          formData.priority,
        notes:
          formData.notes.trim(),
      };

      const token = localStorage.getItem("token");
      const response =
        await axios.post(
          `${API_BASE_URL}/api/housekeeping`,
          payload,
          { headers: { Authorization: `Bearer ${token}` } }
        );

      await fetchTasks();

      toast.success("Created", "Housekeeping task created successfully!");

      handleClose();
    } catch (error) {
      console.error(
        "CREATE HOUSEKEEPING ERROR:",
        error?.response?.data || error
      );

      toast.error("Error", error?.response?.data?.message || "Unable to create housekeeping task.");
    } finally {
      setSaving(false);
    }
  };

  // =====================================================
  // ROOM NAME
  // =====================================================

  const getRoomName = (room) => {
    if (!room) return "N/A";

    return (
      room.roomNumber ||
      room.number ||
      room.name ||
      "N/A"
    );
  };

  // =====================================================
  // STAFF NAME
  // =====================================================

  const getStaffName = (staff) => {
    if (!staff) return "N/A";

    return (
      staff.name ||
      staff.fullName ||
      staff.username ||
      staff.email ||
      "N/A"
    );
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div>
      <PageHeader
        title="Housekeeping"
        subtitle="Cleaning tasks assigned across the property"
        action={
          canCreate ? (
            <Button
              size="sm"
              onClick={handleAdd}
            >
              <HiOutlinePlus />
              New Task
            </Button>
          ) : null
        }
      />

      {/* =================================================
          TABLE
      ================================================. */}

      <Card>
        <TableWrap>
          <table className="w-full">
            <thead>
              <tr>
                <Th>Room</Th>
                <Th>Assigned To</Th>
                <Th>Date</Th>
                <Th>Time</Th>
                <Th>Priority</Th>
                <Th>Status</Th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <Tr>
                  <Td
                    colSpan={6}
                    className="text-center text-stone"
                  >
                    Loading housekeeping tasks...
                  </Td>
                </Tr>
              ) : error ? (
                <Tr>
                  <Td
                    colSpan={6}
                    className="text-center text-red-500"
                  >
                    {error}
                  </Td>
                </Tr>
              ) : tasks.length === 0 ? (
                <Tr>
                  <Td
                    colSpan={6}
                    className="text-center text-stone"
                  >
                    No housekeeping tasks found.
                  </Td>
                </Tr>
              ) : (
                tasks.map((task) => (
                  <Tr key={task._id}>
                    <Td className="font-medium">
                      {getRoomName(task.room)}
                    </Td>

                    <Td className="text-stone">
                      {getStaffName(
                        task.assignedStaff
                      )}
                    </Td>

                    <Td className="text-stone">
                      {task.cleaningDate
                        ? new Date(
                            task.cleaningDate
                          ).toLocaleDateString()
                        : "N/A"}
                    </Td>

                    <Td className="text-stone">
                      {task.cleaningTime ||
                        "N/A"}
                    </Td>

                    <Td>
                      <Badge>
                        {task.priority ||
                          "Medium"}
                      </Badge>
                    </Td>

                    <Td>
                      <Badge>
                        {task.status ||
                          "Pending"}
                      </Badge>
                    </Td>
                  </Tr>
                ))
              )}
            </tbody>
          </table>
        </TableWrap>
      </Card>

      {/* =================================================
          CREATE MODAL
      ================================================. */}

      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-2xl bg-white shadow-2xl">

            {/* HEADER */}

            <div className="flex items-center justify-between border-b border-line px-6 py-5">
              <div>
                <h2 className="font-display text-2xl font-light text-ink">
                  New Cleaning Task
                </h2>

                <p className="mt-1 text-xs text-stone">
                  Assign a cleaning task to housekeeping staff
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

            {/* FORM */}

            <form
              onSubmit={handleSubmit}
              className="p-6"
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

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
                    className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold"
                  >
                    <option value="">
                      Select Room
                    </option>

                    {rooms.map((room) => (
                      <option
                        key={room._id}
                        value={room._id}
                      >
                        {getRoomName(room)}
                      </option>
                    ))}
                  </select>
                </div>

                {/* STAFF */}

                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">
                    Housekeeping Staff *
                  </label>

                  <select
                    name="assignedStaff"
                    value={
                      formData.assignedStaff
                    }
                    onChange={handleChange}
                    disabled={saving}
                    className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold"
                  >
                    <option value="">
                      Select Staff
                    </option>

                    {staff.map((person) => (
                      <option
                        key={person._id}
                        value={person._id}
                      >
                        {getStaffName(person)}
                      </option>
                    ))}
                  </select>
                </div>

                {/* DATE */}

                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">
                    Cleaning Date *
                  </label>

                  <input
                    type="date"
                    name="cleaningDate"
                    value={
                      formData.cleaningDate
                    }
                    onChange={handleChange}
                    disabled={saving}
                    className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold"
                  />
                </div>

                {/* TIME */}

                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">
                    Cleaning Time *
                  </label>

                  <input
                    type="time"
                    name="cleaningTime"
                    value={
                      formData.cleaningTime
                    }
                    onChange={handleChange}
                    disabled={saving}
                    className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold"
                  />
                </div>

                {/* PRIORITY */}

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
                    <option value="Low">
                      Low
                    </option>

                    <option value="Medium">
                      Medium
                    </option>

                    <option value="High">
                      High
                    </option>
                  </select>
                </div>
              </div>

              {/* NOTES */}

              <div className="mt-5">
                <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">
                  Notes
                </label>

                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  disabled={saving}
                  rows="4"
                  placeholder="Cleaning instructions..."
                  className="mt-2 w-full resize-none border border-line bg-transparent p-3 text-sm outline-none focus:border-gold"
                />
              </div>

              {/* BUTTONS */}

              <div className="mt-7 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={handleClose}
                  disabled={saving}
                  className="border border-line px-6 py-3 text-[10px] uppercase tracking-[0.2em] text-stone"
                >
                  Cancel
                </button>

                <Button
                  type="submit"
                  disabled={
                    saving ||
                    rooms.length === 0 ||
                    staff.length === 0
                  }
                >
                  {saving
                    ? "Creating..."
                    : "Create Task"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}