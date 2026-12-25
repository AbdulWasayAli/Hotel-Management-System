import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { HiOutlineCheck, HiOutlinePencil } from "react-icons/hi";
import PageHeader from "../../components/dashboard/PageHeader";
import Card, { Th, Td, Tr, TableWrap, RowAction } from "../../components/dashboard/Card";
import Badge from "../../components/common/Badge";
import { useToast } from "../../components/common/Toast";
import { API_BASE_URL } from "../../config/api.js";

export default function Requests() {
  const toast = useToast();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // =====================================================
  // FETCH REQUESTS FROM API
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
      console.error("FETCH REQUESTS ERROR:", error);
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
  // UPDATE STATUS HANDLER (Mark Resolved)
  // =====================================================
  const handleStatusChange = async (id, status) => {
    try {
      const res = await axios.put(
        `${API_BASE_URL}/api/maintenance/` + id + "/status",
        { status },
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      );

      const data = res.data;

      fetchRequests(); // Refresh list
    } catch (err) {
      console.error("Status update error:", err);
      toast.error("Update Failed", err.response?.data?.message || err.message || "Failed to update status");
    }
  };

  // =====================================================
  // HELPER TO EXTRACT REPORTER NAME ONLY (e.g. "waqas")
  // =====================================================
  const getReporterName = (m) => {
    // Specifically target reportedBy (or user if populated as an object/string)
    const reporter = m.reportedBy || m.user;
    if (!reporter) return "-";
    if (typeof reporter === "object") {
      return reporter.name || reporter.fullName || reporter.username || "-";
    }
    return reporter;
  };

  if (loading) {
    return (
      <div>
        <PageHeader
          title="Maintenance Requests"
          subtitle="Report, update and resolve maintenance issues"
        />
        <div className="flex min-h-[300px] items-center justify-center text-sm text-stone">
          Loading requests...
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Maintenance Requests"
        subtitle="Report, update and resolve maintenance issues"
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
                <Th>Priority</Th>
                <Th>Status</Th>
                <Th>Actions</Th>
              </tr>
            </thead>
            <tbody>
              {requests.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-10 text-center text-sm text-stone">
                    No maintenance requests found.
                  </td>
                </tr>
              ) : (
                requests.map((m) => {
                  const reqId = m._id || m.id;
                  return (
                    <Tr key={reqId}>
                      <Td className="font-medium">
                        {m.roomNumber || m.room?.roomNumber || "-"}
                      </Td>
                      <Td className="text-stone">{m.issueType || m.title || "-"}</Td>
                      <Td className="max-w-xs whitespace-normal text-stone">{m.description || "-"}</Td>
                      <Td className="text-stone">{getReporterName(m)}</Td>
                      <Td>
                        <Badge>{m.priority || "Medium"}</Badge>
                      </Td>
                      <Td>
                        <Badge>{m.status || "Pending"}</Badge>
                      </Td>
                      <Td>
                        <div className="flex items-center gap-2">
                          <RowAction
                            icon={HiOutlineCheck}
                            title="Mark Resolved"
                            tone="emerald"
                            onClick={() => handleStatusChange(reqId, "Resolved")}
                          />
                          <RowAction
                            icon={HiOutlinePencil}
                            title="Edit"
                            onClick={() => toast.info("Edit Request", `Edit request: ${reqId}`)}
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
    </div>
  );
}