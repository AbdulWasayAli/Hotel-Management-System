import { useEffect, useState, useMemo } from "react";
import axios from "axios";
import {
  HiOutlinePlus,
  HiOutlineCheck,
  HiOutlineX,
} from "react-icons/hi";
import { HiOutlineWrench } from "react-icons/hi2";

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
  room: "",
  assignedStaff: "",
  maintenanceStaff: "",
  cleaningDate: "",
  cleaningTime: "",
  priority: "Medium",
  isMaintenanceIssue: false,
  maintenanceDescription: "",
  issueType: "AC",
  estimatedCost: 0,
};

export default function Tasks() {
  const toast = useToast();
  const [tasks, setTasks] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [staffList, setStaffList] = useState([]);

  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);

  const [showModal, setShowModal] = useState(false);

  const [formData, setFormData] = useState(initialForm);

  // =====================================================
  // USER
  // =====================================================

  const getUser = () => {
    try {
      const user = localStorage.getItem("user");
      return user ? JSON.parse(user) : null;
    } catch (error) {
      console.error("USER PARSE ERROR:", error);
      return null;
    }
  };

  const user = getUser();

  const currentUserRole = (user?.role || localStorage.getItem("role") || "").trim().toLowerCase();
  const isHousekeeping = currentUserRole === "housekeeping";
  const canAssignCleaningTasks = ["admin", "manager", "receptionist"].includes(currentUserRole);

  // =====================================================
  // FETCH TASKS, ROOMS & STAFF
  // =====================================================

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const authHeaders = { headers: { Authorization: `Bearer ${token}` } };

      const [tasksRes, roomsRes, staffRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/api/housekeeping`, authHeaders).catch(() => null),
        axios.get(`${API_BASE_URL}/api/rooms`, authHeaders).catch(() => null),
        axios.get(`${API_BASE_URL}/api/staff`, authHeaders).catch(() => null),
      ]);

      if (tasksRes && tasksRes.data) {
        setTasks(tasksRes.data.data || tasksRes.data || []);
      }

      if (roomsRes && roomsRes.data) {
        const fetchedRooms = roomsRes.data.data || roomsRes.data.rooms || roomsRes.data || [];
        setRooms(Array.isArray(fetchedRooms) ? fetchedRooms : []);
      }

      if (staffRes && staffRes.data) {
        const fetchedStaff = staffRes.data.data || staffRes.data.staff || staffRes.data || [];
        setStaffList(Array.isArray(fetchedStaff) ? fetchedStaff : []);
      }
    } catch (error) {
      console.error("FETCH DATA ERROR:", error);
      toast.error("Load Failed", error.response?.data?.message || error.message || "Unable to load data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // =====================================================
  // INPUT CHANGE
  // =====================================================

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // =====================================================
  // OPEN ADD MODAL
  // =====================================================

  const handleAddTask = (isMaintenanceOnly = false) => {
    setFormData({
      ...initialForm,
      cleaningDate: new Date().toISOString().split("T")[0],
      cleaningTime: "12:00",
      isMaintenanceIssue: isMaintenanceOnly || isHousekeeping,
    });
    setShowModal(true);
  };

  // =====================================================
  // CLOSE MODAL
  // =====================================================

  const handleCloseModal = () => {
    if (updating) return;
    setShowModal(false);
    setFormData(initialForm);
  };

  // =====================================================
  // CREATE TASK
  // =====================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    const targetStaffId = isHousekeeping 
      ? formData.maintenanceStaff 
      : (formData.isMaintenanceIssue ? formData.maintenanceStaff : formData.assignedStaff);

    if (!formData.room) {
      toast.warning("Missing Fields", "Please select a room.");
      return;
    }

    try {
      setUpdating("form");

      const payload = {
        room: formData.room,
        assignedStaff: targetStaffId,
        cleaningDate: formData.cleaningDate,
        cleaningTime: formData.cleaningTime,
        priority: formData.priority,
        isMaintenanceIssue: isHousekeeping ? true : formData.isMaintenanceIssue,
        issueType: (isHousekeeping || formData.isMaintenanceIssue) ? formData.issueType : undefined,
        maintenanceDescription: (isHousekeeping || formData.isMaintenanceIssue) ? formData.maintenanceDescription : undefined,
        estimatedCost: (isHousekeeping || formData.isMaintenanceIssue) ? (Number(formData.estimatedCost) || 0) : undefined,
      };

      const authHeaders = { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } };
      let res = await axios.post(`${API_BASE_URL}/api/housekeeping`, payload, authHeaders);

      const result = res.data;
      setTasks((previous) => [result.data, ...previous]);
      toast.success("Task Created", "Task created successfully!");

      handleCloseModal();
      fetchData();
    } catch (error) {
      console.error("SAVE HOUSEKEEPING ERROR:", error);
      toast.error("Save Failed", error.response?.data?.message || error.message || "Unable to save task.");
    } finally {
      setUpdating(null);
    }
  };

  // =====================================================
  // UPDATE STATUS
  // =====================================================

  const handleStatusChange = async (id, status) => {
    try {
      setUpdating(id);
      const res = await axios.put(
        `${API_BASE_URL}/api/housekeeping/${id}`,
        { status },
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      );

      const result = res.data;
      setTasks((previous) =>
        previous.map((task) => (task._id === id ? result.data : task))
      );
      toast.success("Status Updated", `Task marked as ${status}`);
    } catch (error) {
      console.error("STATUS UPDATE ERROR:", error);
      toast.error("Update Failed", error.response?.data?.message || error.message || "Unable to update task.");
    } finally {
      setUpdating(null);
    }
  };

  const handleComplete = async (id) => {
    await handleStatusChange(id, "Completed");
  };

  // =====================================================
  // FORMATTERS & HELPERS
  // =====================================================

  const formatDate = (date) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getRoomNumber = (task) => {
    if (!task.room) return "-";
    if (typeof task.room === "object") {
      return task.room.roomNumber || task.room.number || "-";
    }
    const foundRoom = rooms.find((r) => r._id === task.room);
    return foundRoom ? foundRoom.roomNumber || foundRoom.number : task.room;
  };

  const getStaffName = (task) => {
    if (!task.assignedStaff) return "-";
    if (typeof task.assignedStaff === "object") {
      return task.assignedStaff.name || task.assignedStaff.fullName || "-";
    }
    const foundStaff = staffList.find((s) => s._id === task.assignedStaff);
    return foundStaff ? foundStaff.name : task.assignedStaff;
  };

  const housekeepingStaff = useMemo(() => {
    return staffList.filter((s) => (s.role || "").toLowerCase() === "housekeeping");
  }, [staffList]);

  const maintenanceStaffList = useMemo(() => {
    return staffList.filter((s) => {
      const r = (s.role || "").toLowerCase();
      return r.includes("maint") || r.includes("repair") || r.includes("technician");
    });
  }, [staffList]);

  // =====================================================
  // UI
  // =====================================================

  return (
    <div>
      <PageHeader
        title="Cleaning & Maintenance Tasks"
        subtitle={
          isHousekeeping
            ? "Your assigned cleaning and maintenance tasks"
            : "Manage cleaning schedules, room readiness, and maintenance reports"
        }
        action={
          <div className="flex items-center gap-3">
            {canAssignCleaningTasks && !isHousekeeping && (
              <button
                type="button"
                onClick={() => handleAddTask(true)}
                className="inline-flex items-center gap-1.5 rounded bg-red-600 px-4 py-2 text-xs font-medium uppercase tracking-wider text-white shadow hover:bg-red-700"
              >
                <HiOutlineWrench className="text-base" />
                Report Maintenance
              </button>
            )}
            <Button size="sm" onClick={() => handleAddTask(false)}>
              <HiOutlinePlus />
              {isHousekeeping ? "Report Maintenance Issue" : "New Task"}
            </Button>
          </div>
        }
      />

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
                <Th>Maintenance</Th>
                <Th>Status</Th>
                <Th>Actions</Th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="py-10 text-center text-sm text-stone">
                    Loading cleaning tasks...
                  </td>
                </tr>
              ) : tasks.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-10 text-center text-sm text-stone">
                    No cleaning tasks found.
                  </td>
                </tr>
              ) : (
                tasks.map((task) => {
                  const hasMaintenance = Boolean(task.isMaintenanceIssue || task.maintenanceReference);

                  return (
                    <Tr key={task._id}>
                      <Td className="font-medium">{getRoomNumber(task)}</Td>
                      <Td className="text-stone">{getStaffName(task)}</Td>
                      <Td className="text-stone">{formatDate(task.cleaningDate)}</Td>
                      <Td className="text-stone">{task.cleaningTime || "-"}</Td>
                      <Td>
                        <Badge>{task.priority || "Medium"}</Badge>
                      </Td>
                      <Td>
                        {hasMaintenance ? (
                          <span className="inline-flex items-center gap-1 rounded bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-600">
                            <HiOutlineWrench /> {task.maintenanceReference?.issueType || task.issueType || "Issue"}
                          </span>
                        ) : (
                          <span className="text-stone">-</span>
                        )}
                      </Td>
                      <Td>
                        <Badge>{task.status || "Pending"}</Badge>
                      </Td>
                      <Td>
                        <div className="flex items-center gap-2">
                          {isHousekeeping && (
                            <>
                              {task.status !== "Completed" && (
                                <RowAction
                                  icon={HiOutlineCheck}
                                  title={updating === task._id ? "Updating..." : "Mark Completed"}
                                  tone="emerald"
                                  onClick={() => handleComplete(task._id)}
                                />
                              )}
                              {task.status === "Pending" && (
                                <button
                                  type="button"
                                  disabled={updating === task._id}
                                  onClick={() => handleStatusChange(task._id, "In Progress")}
                                  className="border border-line px-3 py-2 text-[9px] uppercase tracking-[0.15em] text-stone hover:border-gold hover:text-gold-dark disabled:opacity-50"
                                >
                                  {updating === task._id ? "Updating..." : "Start"}
                                </button>
                              )}
                            </>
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

      {/* =================================================
          ADD MODAL
      ================================================. */}

      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-2xl bg-white shadow-2xl">
            {/* HEADER */}
            <div className="flex items-center justify-between border-b border-line px-6 py-5">
              <div>
                <h2 className="font-display text-2xl font-light text-ink">
                  {isHousekeeping ? "Report Maintenance Issue" : "New Cleaning Task"}
                </h2>
                <p className="mt-1 text-xs text-stone">
                  Assign task or report a room issue
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseModal}
                disabled={updating === "form"}
                className="text-xl text-stone hover:text-ink disabled:opacity-50"
              >
                <HiOutlineX />
              </button>
            </div>

            {/* FORM */}
            <form onSubmit={handleSubmit} className="max-h-[75vh] overflow-y-auto p-6">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {/* ROOM */}
                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">Room</label>
                  <select
                    name="room"
                    required
                    value={formData.room}
                    onChange={handleChange}
                    className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold"
                  >
                    <option value="">Select Room...</option>
                    {rooms
                      .filter((r) => {
                        const status = (r.status || "").trim().toLowerCase();
                        return status.includes("clean") || status.includes("dirty") || status.includes("maintenance");
                      })
                      .map((r) => (
                        <option key={r._id || r.id} value={r._id || r.id}>
                          Room #{r.roomNumber || r.number} ({r.status || "Available"})
                        </option>
                      ))}
                  </select>
                </div>

                {/* STAFF (Housekeeping vs Maintenance) */}
                {!isHousekeeping && !formData.isMaintenanceIssue ? (
                  <div>
                    <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">Assigned Staff</label>
                    <select
                      name="assignedStaff"
                      required
                      value={formData.assignedStaff}
                      onChange={handleChange}
                      className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold"
                    >
                      <option value="">Select Housekeeping Staff...</option>
                      {housekeepingStaff.map((s) => (
                        <option key={s._id || s.id} value={s._id || s.id}>
                          {s.name} ({s.role})
                        </option>
                      ))}
                    </select>
                  </div>
                ) : null}

                {/* DATE */}
                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">Cleaning Date</label>
                  <input
                    type="date"
                    name="cleaningDate"
                    required
                    value={formData.cleaningDate}
                    onChange={handleChange}
                    className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold"
                  />
                </div>

                {/* TIME */}
                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">Cleaning Time</label>
                  <input
                    type="time"
                    name="cleaningTime"
                    required
                    value={formData.cleaningTime}
                    onChange={handleChange}
                    className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold"
                  />
                </div>

                {/* PRIORITY */}
                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">Priority</label>
                  <select
                    name="priority"
                    value={formData.priority}
                    onChange={handleChange}
                    className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              {/* MAINTENANCE CHECKBOX (For Admins/Managers) */}
              {!isHousekeeping && (
                <div className="mt-5 flex items-center gap-2 border-t border-line pt-4">
                  <input
                    type="checkbox"
                    id="isMaintenanceIssue"
                    name="isMaintenanceIssue"
                    checked={formData.isMaintenanceIssue}
                    onChange={handleChange}
                    className="h-4 w-4 rounded border-line text-gold focus:ring-gold"
                  />
                  <label htmlFor="isMaintenanceIssue" className="text-xs font-medium text-ink cursor-pointer">
                    Report a maintenance issue alongside this task
                  </label>
                </div>
              )}

              {/* MAINTENANCE SECTION */}
              {(isHousekeeping || formData.isMaintenanceIssue) && (
                <div className="mt-4 space-y-4 rounded bg-stone/5 p-4 border border-line">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-red-600">Maintenance Details</h4>
                  
                  <div>
                    <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">Assign Maintenance Staff</label>
                    <select
                      name="maintenanceStaff"
                      required
                      value={formData.maintenanceStaff}
                      onChange={handleChange}
                      className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold"
                    >
                      <option value="">Select Maintenance Staff...</option>
                      {(maintenanceStaffList.length > 0 ? maintenanceStaffList : staffList).map((s) => (
                        <option key={s._id || s.id} value={s._id || s.id}>
                          {s.name} ({s.role || "Staff"})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">Issue Type</label>
                      <select
                        name="issueType"
                        value={formData.issueType}
                        onChange={handleChange}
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

                    <div>
                      <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">Estimated Cost ($)</label>
                      <input
                        type="number"
                        name="estimatedCost"
                        value={formData.estimatedCost}
                        onChange={handleChange}
                        className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">Maintenance Description</label>
                    <textarea
                      name="maintenanceDescription"
                      required
                      value={formData.maintenanceDescription}
                      onChange={handleChange}
                      placeholder="Describe the issue (e.g. AC not cooling)..."
                      rows="2"
                      className="mt-2 w-full resize-none border border-line bg-transparent p-3 text-sm outline-none focus:border-gold"
                    />
                  </div>
                </div>
              )}

              {/* BUTTONS */}
              <div className="mt-7 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  disabled={updating === "form"}
                  className="border border-line px-6 py-3 text-[10px] uppercase tracking-[0.2em] text-stone hover:border-stone disabled:opacity-50"
                >
                  Cancel
                </button>

                <Button type="submit" disabled={updating === "form"}>
                  {updating === "form" ? "Saving..." : "Create Task"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}