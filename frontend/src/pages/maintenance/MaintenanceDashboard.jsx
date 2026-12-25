import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { HiOutlineClock, HiOutlineExclamation, HiOutlineCheckCircle } from "react-icons/hi";
import PageHeader from "../../components/dashboard/PageHeader";
import StatCard from "../../components/dashboard/StatCard";
import Card, { Th, Td, Tr, TableWrap } from "../../components/dashboard/Card";
import Badge from "../../components/common/Badge";
import Button from "../../components/common/Button";
import { useToast } from "../../components/common/Toast";
import { API_BASE_URL } from "../../config/api.js";

export default function MaintenanceDashboard() {
  const toast = useToast();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // =====================================================
  // FETCH MAINTENANCE REQUESTS FROM API
  // =====================================================
  const fetchRequests = async () => {
    try {
      setLoading(true);

      const res = await axios.get(`${API_BASE_URL}/api/maintenance`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });

      const result = res.data;

      let data = [];
      if (Array.isArray(result)) {
        data = result;
      } else if (Array.isArray(result.requests)) {
        data = result.requests;
      } else if (Array.isArray(result.data)) {
        data = result.data;
      }

      setRequests(data);
    } catch (error) {
      console.error("FETCH MAINTENANCE ERROR:", error);
      setRequests([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }
    fetchRequests();
  }, [navigate]);

  // =====================================================
  // UPDATE STATUS HANDLER
  // =====================================================
  const handleStatusChange = async (id, status) => {
    try {
      const res = await axios.put(
        `${API_BASE_URL}/api/maintenance/` + id + "/status",
        { status },
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      );

      const data = res.data;

      fetchRequests(); // Refresh list after update
    } catch (err) {
      console.error("Status update error:", err);
      toast.error("Update Failed", err.response?.data?.message || err.message || "Failed to update maintenance status");
    }
  };

  // =====================================================
  // ACTION BUTTON RENDERER
  // =====================================================
  const renderStatusAction = (req) => {
    const currentStatus = req.status?.toLowerCase();

    if (currentStatus === "pending") {
      return (
        <Button size="sm" onClick={() => handleStatusChange(req._id || req.id, "In Progress")}>
          Start
        </Button>
      );
    }

    if (currentStatus === "in progress") {
      return (
        <Button size="sm" onClick={() => handleStatusChange(req._id || req.id, "Resolved")}>
          Resolve
        </Button>
      );
    }

    return <span className="text-xs text-stone font-medium">Closed</span>;
  };

  // =====================================================
  // STATS CALCULATION
  // =====================================================
  const pending = requests.filter((m) => m.status?.toLowerCase() === "pending").length;
  const inProgress = requests.filter((m) => m.status?.toLowerCase() === "in progress").length;
  const resolved = requests.filter((m) => m.status?.toLowerCase() === "resolved" || m.status?.toLowerCase() === "completed").length;

  if (loading) {
    return (
      <div>
        <PageHeader title="Overview" subtitle="Reported issues and repair progress" />
        <div className="flex min-h-[300px] items-center justify-center text-sm text-stone">
          Loading maintenance requests...
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Overview" subtitle="Reported issues and repair progress" />

      <div className="grid grid-cols-1 gap-px bg-line sm:grid-cols-3">
        <StatCard icon={HiOutlineExclamation} label="Pending" value={pending} hint="Awaiting assignment" tone="rose" />
        <StatCard icon={HiOutlineClock} label="In Progress" value={inProgress} hint="Being worked on" tone="sky" />
        <StatCard icon={HiOutlineCheckCircle} label="Resolved" value={resolved} hint="Closed requests" tone="emerald" />
      </div>

      <Card title="Assigned Requests" className="mt-8">
        <TableWrap>
          <table className="w-full">
            <thead>
              <tr>
                <Th>Room</Th>
                <Th>Issue</Th>
                <Th>Description</Th>
                <Th>Priority</Th>
                <Th>Status</Th>
                <Th>Action</Th>
              </tr>
            </thead>
            <tbody>
              {requests.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-10 text-center text-sm text-stone">
                    No maintenance requests found.
                  </td>
                </tr>
              ) : (
                requests.map((m) => (
                  <Tr key={m._id || m.id}>
                    <Td className="font-medium">
                      {m.roomNumber || m.room?.roomNumber || "-"}
                    </Td>
                    <Td className="text-stone">{m.issueType || m.title || "-"}</Td>
                    <Td className="max-w-xs whitespace-normal text-stone">{m.description || "-"}</Td>
                    <Td>
                      <Badge>{m.priority || "Medium"}</Badge>
                    </Td>
                    <Td>
                      <Badge>{m.status || "Pending"}</Badge>
                    </Td>
                    <Td>{renderStatusAction(m)}</Td>
                  </Tr>
                ))
              )}
            </tbody>
          </table>
        </TableWrap>
      </Card>
    </div>
  );
}