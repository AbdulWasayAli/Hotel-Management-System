import { useEffect, useState } from "react";
import axios from "axios";
import {
  HiOutlinePlus,
  HiOutlinePencil,
  HiOutlineTrash,
  HiOutlineX,
} from "react-icons/hi";

import PageHeader from "../../components/dashboard/PageHeader";
import { useToast } from "../../components/common/Toast";

import Card, {
  Th,
  Td,
  Tr,
  TableWrap,
} from "../../components/dashboard/Card";

import Badge from "../../components/common/Badge";
import Button from "../../components/common/Button";
import PasswordInput from "../../components/common/PasswordInput";
import { API_BASE_URL } from "../../config/api.js";

const initialForm = {
  name: "",
  email: "",
  password: "",
  phone: "",
  role: "receptionist",
};

export default function StaffManagement() {
  const toast = useToast();
  const [staff, setStaff] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionId, setActionId] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);

  const [formData, setFormData] = useState({
    ...initialForm,
  });

  // =====================================================
  // CURRENT USER
  // =====================================================

  const getCurrentUser = () => {
    try {
      const user = localStorage.getItem("user");
      return user ? JSON.parse(user) : null;
    } catch (error) {
      console.error("User Parse Error:", error);
      return null;
    }
  };

  const user = getCurrentUser();

  const canManageStaff =
    user?.role === "admin" ||
    user?.role === "manager";

  // =====================================================
  // STAFF ID
  // =====================================================

  const getStaffId = (member) => {
    if (!member) return null;

    if (typeof member._id === "string") {
      return member._id;
    }

    if (
      member._id &&
      typeof member._id === "object" &&
      member._id.$oid
    ) {
      return member._id.$oid;
    }

    if (typeof member.id === "string") {
      return member.id;
    }

    if (
      member.id &&
      typeof member.id === "object" &&
      member.id.$oid
    ) {
      return member.id.$oid;
    }

    return null;
  };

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
  // ERROR MESSAGE
  // =====================================================

  const getErrorMessage = (error, fallback) => {
    return (
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      fallback
    );
  };

  // =====================================================
  // FETCH STAFF
  // =====================================================

  const fetchStaff = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      if (!token) {
        toast.error("Not Logged In", "Please login first.");
        window.location.href = "/login";
        return;
      }

      const response = await axios.get(`${API_BASE_URL}/api/staff`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const staffData = response.data?.staff || [];

      const normalizedStaff = staffData.map(
        (member) => ({
          ...member,
          _id: getStaffId(member),
        })
      );

      setStaff(normalizedStaff);
    } catch (error) {
      console.error("Fetch Staff Error:", error);

      if (handleAuthError(error)) return;

      toast.error("Error", getErrorMessage(error, "Unable to load staff."));
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // LOAD
  // =====================================================

  useEffect(() => {
    fetchStaff();
  }, []);

  // =====================================================
  // INPUT CHANGE
  // =====================================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // =====================================================
  // ADD
  // =====================================================

  const handleAddStaff = () => {
    setEditingStaff(null);
    setFormData({ ...initialForm });
    setShowModal(true);
  };

  // =====================================================
  // EDIT
  // =====================================================

  const handleEditStaff = (member) => {
    const staffId = getStaffId(member);

    if (!staffId) {
      toast.error("Not Found", "Staff ID not found.");
      return;
    }

    setEditingStaff({
      ...member,
      _id: staffId,
    });

    setFormData({
      name: member.name || "",
      email: member.email || "",
      password: "",
      phone: member.phone || "",
      role: member.role || "receptionist",
    });

    setShowModal(true);
  };

  // =====================================================
  // CLOSE MODAL
  // =====================================================

  const handleCloseModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingStaff(null);
    setFormData({ ...initialForm });
  };

  // =====================================================
  // CREATE / UPDATE
  // =====================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!canManageStaff) {
      toast.error("Permission Denied", "You do not have permission to manage staff.");
      return;
    }

    const name = formData.name.trim();
    const email = formData.email.trim();
    const phone = formData.phone.trim();
    const password = formData.password.trim();
    const role = formData.role;

    if (!name || !email || !phone || !role) {
      toast.warning("Missing Fields", "Please fill all required fields.");
      return;
    }

    if (!editingStaff && !password) {
      toast.warning("Password Required", "Password is required.");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      toast.error("Not Logged In", "Please login first.");
      window.location.href = "/login";
      return;
    }

    try {
      setSaving(true);

      // =================================================
      // UPDATE
      // =================================================

      if (editingStaff) {
        const staffId = getStaffId(editingStaff);

        if (!staffId) {
          toast.error("Not Found", "Staff ID not found.");
          return;
        }

        const response = await axios.put(
          `${API_BASE_URL}/api/staff/` + staffId,
          {
            name,
            email,
            phone,
            role,
          },
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        const updatedStaff = response.data?.staff;

        if (!updatedStaff) {
          throw new Error("Staff data was not returned.");
        }

        const normalizedStaff = {
          ...updatedStaff,
          _id: getStaffId(updatedStaff),
        };

        setStaff((prev) =>
          prev.map((member) =>
            getStaffId(member) === staffId
              ? normalizedStaff
              : member
          )
        );

        toast.success("Staff Updated", "Staff updated successfully.");

        handleCloseModal();

        return;
      }

      // =================================================
      // CREATE
      // =================================================

      const response = await axios.post(
        `${API_BASE_URL}/api/staff`,
        {
          name,
          email,
          password,
          phone,
          role,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const newStaff = response.data?.staff;

      if (!newStaff) {
        throw new Error("Staff data was not returned.");
      }

      const normalizedStaff = {
        ...newStaff,
        _id: getStaffId(newStaff),
      };

      setStaff((prev) => [
        ...prev,
        normalizedStaff,
      ]);

      toast.success("Staff Created", "Staff created successfully.");

      handleCloseModal();
    } catch (error) {
      console.error("Save Staff Error:", error);

      if (handleAuthError(error)) return;

      toast.error("Error", getErrorMessage(error, "Unable to save staff."));
    } finally {
      setSaving(false);
    }
  };

  // =====================================================
  // DEACTIVATE
  // DELETE /api/staff/:id
  // =====================================================

  const handleDeactivateStaff = async (member) => {
    if (!canManageStaff) {
      toast.error("Permission Denied", "You do not have permission to deactivate staff.");
      return;
    }

    const staffId = getStaffId(member);

    if (!staffId) {
      toast.error("Not Found", "Staff ID not found.");
      return;
    }

    if (!member.isActive) {
      return;
    }

    const confirmed = await toast.confirm("Deactivate Staff", `Are you sure you want to deactivate ${member.name}?`, { confirmText: "Deactivate", cancelText: "Cancel", danger: true });

    if (!confirmed) return;

    try {
      setActionId(staffId);

      const token = localStorage.getItem("token");

      const response = await axios.delete(
        `${API_BASE_URL}/api/staff/` + staffId,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const updatedStaff = response.data?.staff;

      if (updatedStaff) {
        const normalizedStaff = {
          ...updatedStaff,
          _id: getStaffId(updatedStaff),
        };

        setStaff((prev) =>
          prev.map((item) =>
            getStaffId(item) === staffId
              ? normalizedStaff
              : item
          )
        );
      } else {
        setStaff((prev) =>
          prev.map((item) =>
            getStaffId(item) === staffId
              ? {
                  ...item,
                  isActive: false,
                }
              : item
          )
        );
      }

      toast.success("Staff Deactivated", "Staff deactivated successfully.");
    } catch (error) {
      console.error("Deactivate Staff Error:", error);

      if (handleAuthError(error)) return;

      toast.error("Error", getErrorMessage(error, "Unable to deactivate staff."));
    } finally {
      setActionId(null);
    }
  };

  // =====================================================
  // ACTIVATE
  // PUT /api/staff/:id/activate
  // =====================================================

  const handleActivateStaff = async (member) => {
    if (!canManageStaff) {
      toast.error("Permission Denied", "You do not have permission to activate staff.");
      return;
    }

    const staffId = getStaffId(member);

    if (!staffId) {
      toast.error("Not Found", "Staff ID not found.");
      return;
    }

    if (member.isActive) {
      return;
    }

    const confirmed = await toast.confirm("Activate Staff", `Are you sure you want to activate ${member.name}?`, { confirmText: "Activate", cancelText: "Cancel", danger: false });

    if (!confirmed) return;

    try {
      setActionId(staffId);

      const token = localStorage.getItem("token");

      const response = await axios.put(
        `${API_BASE_URL}/api/staff/` + staffId + "/activate",
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const updatedStaff = response.data?.staff;

      if (updatedStaff) {
        const normalizedStaff = {
          ...updatedStaff,
          _id: getStaffId(updatedStaff),
        };

        setStaff((prev) =>
          prev.map((item) =>
            getStaffId(item) === staffId
              ? normalizedStaff
              : item
          )
        );
      } else {
        setStaff((prev) =>
          prev.map((item) =>
            getStaffId(item) === staffId
              ? {
                  ...item,
                  isActive: true,
                }
              : item
          )
        );
      }

      toast.success("Staff Activated", "Staff activated successfully.");
    } catch (error) {
      console.error("Activate Staff Error:", error);

      if (handleAuthError(error)) return;

      toast.error("Error", getErrorMessage(error, "Unable to activate staff."));
    } finally {
      setActionId(null);
    }
  };

  // =====================================================
  // UI
  // =====================================================

  return (
    <div>
      <PageHeader
        title="Staff"
        subtitle="Create, update and manage staff accounts & access levels"
        action={
          canManageStaff ? (
            <Button
              size="sm"
              onClick={handleAddStaff}
            >
              <HiOutlinePlus />
              Add Staff
            </Button>
          ) : null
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
                <Th>Role</Th>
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
                    Loading staff...
                  </td>
                </tr>
              ) : staff.length === 0 ? (
                <tr>
                  <td
                    colSpan="6"
                    className="py-10 text-center text-sm text-stone"
                  >
                    No staff found
                  </td>
                </tr>
              ) : (
                staff.map((member) => {
                  const staffId = getStaffId(member);

                  return (
                    <Tr
                      key={
                        staffId ||
                        member.email
                      }
                    >
                      <Td>
                        <div className="flex items-center gap-3">
                          <span className="flex h-8 w-8 items-center justify-center bg-onyx font-display text-[12px] text-gold">
                            {member.name
                              ?.charAt(0)
                              ?.toUpperCase()}
                          </span>

                          <span className="font-medium">
                            {member.name}
                          </span>
                        </div>
                      </Td>

                      <Td className="text-stone">
                        {member.email}
                      </Td>

                      <Td className="text-stone">
                        {member.phone}
                      </Td>

                      <Td>
                        <span className="text-[11px] uppercase tracking-[0.16em] text-gold-dark">
                          {member.role}
                        </span>
                      </Td>

                      <Td>
                        <Badge>
                          {member.isActive
                            ? "active"
                            : "inactive"}
                        </Badge>
                      </Td>

                      <Td>
                        {canManageStaff ? (
                          <div className="flex items-center gap-2">
                            {/* EDIT */}
                            <button
                              type="button"
                              title="Edit"
                              onClick={() =>
                                handleEditStaff(member)
                              }
                              disabled={
                                saving ||
                                actionId !== null
                              }
                              className="border border-line p-2 text-stone-light transition-colors hover:border-gold hover:text-gold-dark disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <HiOutlinePencil
                                size={13}
                              />
                            </button>

                            {/* DEACTIVATE */}
                            {member.isActive && (
                              <button
                                type="button"
                                title="Deactivate"
                                onClick={() =>
                                  handleDeactivateStaff(member)
                                }
                                disabled={
                                  actionId !== null
                                }
                                className="border border-line p-2 text-stone-light transition-colors hover:border-rose-400 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                <HiOutlineTrash
                                  size={13}
                                />
                              </button>
                            )}

                            {/* ACTIVATE */}
                            {!member.isActive && (
                              <button
                                type="button"
                                title="Activate"
                                onClick={() =>
                                  handleActivateStaff(member)
                                }
                                disabled={
                                  actionId !== null
                                }
                                className="border border-line px-3 py-2 text-[10px] uppercase tracking-[0.15em] text-green-600 transition-colors hover:border-green-500 hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                Activate
                              </button>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-stone">
                            View only
                          </span>
                        )}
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
            {/* HEADER */}
            <div className="flex items-center justify-between border-b border-line px-6 py-5">
              <div>
                <h2 className="font-display text-2xl font-light text-ink">
                  {editingStaff
                    ? "Edit Staff"
                    : "Add Staff"}
                </h2>

                <p className="mt-1 text-xs text-stone">
                  {editingStaff
                    ? "Update staff information"
                    : "Create a new staff account"}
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
                {/* NAME */}
                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">
                    Name
                  </label>

                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="John Doe"
                    disabled={saving}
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
                    placeholder="john@example.com"
                    disabled={saving}
                    className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold disabled:opacity-50"
                  />
                </div>

                {/* PASSWORD */}
                {!editingStaff && (
                  <div>
                    <PasswordInput
                      label="Password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="••••••••"
                      disabled={saving}
                      required
                    />
                  </div>
                )}

                {/* PHONE */}
                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">
                    Phone
                  </label>

                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+92 300 1234567"
                    disabled={saving}
                    className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold disabled:opacity-50"
                  />
                </div>

                {/* ROLE */}
                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">
                    Role
                  </label>

                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    disabled={saving}
                    className="mt-2 w-full border-b border-line bg-transparent px-1 py-3 text-sm outline-none focus:border-gold disabled:opacity-50"
                  >
                    <option value="manager">
                      Manager
                    </option>

                    <option value="receptionist">
                      Receptionist
                    </option>

                    <option value="housekeeping">
                      Housekeeping
                    </option>

                    <option value="maintenance">
                      Maintenance
                    </option>
                  </select>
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
                    actionId !== null
                  }
                >
                  {saving
                    ? "Saving..."
                    : editingStaff
                    ? "Update Staff"
                    : "Create Staff"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}