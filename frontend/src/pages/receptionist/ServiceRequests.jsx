import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { HiOutlineCheckCircle } from "react-icons/hi";
import { useToast } from "../../components/common/Toast";
import PageHeader from "../../components/dashboard/PageHeader";
import Card, { Th, Td, Tr, TableWrap, RowAction } from "../../components/dashboard/Card";
import Badge from "../../components/common/Badge";
import axios from "axios";
import { API_BASE_URL } from "../../config/api.js";

export default function ServiceRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const toast = useToast();

  const navigate = useNavigate();

  // =====================================================
  // FETCH SERVICE REQUESTS
  // =====================================================
  const fetchRequests = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login", { replace: true });
        return;
      }

      const res = await axios.get(`${API_BASE_URL}/api/guest-services?type=service`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });

      const result = res.data;

      let data = [];
      if (Array.isArray(result)) {
        data = result;
      } else if (Array.isArray(result.services)) {
        data = result.services;
      } else if (Array.isArray(result.list)) {
        data = result.list;
      } else if (Array.isArray(result.data)) {
        data = result.data;
      }

      setRequests(data);
    } catch (err) {
      console.error("FETCH SERVICE REQUESTS ERROR:", err);

      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login", { replace: true });
        return;
      }

      setError(err.message);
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
  // UPDATE SERVICE STATUS
  // =====================================================
  const handleUpdateStatus = async (id, newStatus) => {
    try {
      await axios.put(`${API_BASE_URL}/api/guest-services/` + id + "/status", {
        status: newStatus,
        serviceStatus: newStatus,
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });

      setRequests((prev) =>
        prev.map((r) => 
          (r._id === id || r.id === id) 
            ? { ...r, status: newStatus, serviceStatus: newStatus } 
            : r
        )
      );
    } catch (err) {
      console.error("UPDATE STATUS ERROR:", err);
      toast.error("Error", err.message || "Could not update status.");
    }
  };

  if (loading) {
    return (
      <div>
        <PageHeader
          title="Service Requests"
          subtitle="Track and update in-room service requests"
        />
        <div className="flex min-h-[300px] items-center justify-center text-sm text-stone">
          Loading service requests...
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Service Requests"
        subtitle="Track and update in-room service requests"
      />

      {error && (
        <div className="mb-6 rounded-lg bg-red-50 p-4 text-sm text-red-700 border border-red-200">
          {error}
        </div>
      )}

      <Card>
        <TableWrap>
          <table className="w-full">
            <thead>
              <tr>
                <Th>Guest</Th>
                <Th>Room</Th>
                <Th>Service</Th>
                <Th>Status</Th>
                <Th>Actions</Th>
              </tr>
            </thead>
            <tbody>
              {requests.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-10 text-center text-sm text-stone">
                    No service requests found.
                  </td>
                </tr>
              ) : (
                requests.map((s) => {
                  const reqId = s._id || s.id;
                  
                  // Guest Name extraction from populated fields
                  const guestName = 
                    (s.guest?.firstName ? `${s.guest.firstName} ${s.guest.lastName || ""}` : null) ||
                    s.guest?.user?.name || 
                    s.guest?.name || 
                    s.reservation?.guest?.name || 
                    "Guest";
                  
                  // Room Number extraction from populated fields
                  const roomNumber = 
                    s.reservation?.room?.roomNumber || 
                    s.reservation?.room?.name ||
                    s.room?.roomNumber || 
                    "-";
                  
                  const serviceType = s.serviceType || "Service";
                  const currentStatus = s.status || s.serviceStatus || "Pending";
                  const isCompleted = currentStatus.toLowerCase() === "completed";

                  return (
                    <Tr key={reqId}>
                      <Td className="font-medium">{guestName}</Td>
                      <Td className="text-stone">Room {roomNumber}</Td>
                      <Td className="text-stone">{serviceType}</Td>
                      <Td>
                        <Badge tone={isCompleted ? "success" : "warning"}>{currentStatus}</Badge>
                      </Td>
                      <Td>
                        <div className="flex items-center gap-2">
                          {!isCompleted && (
                            <RowAction
                              icon={HiOutlineCheckCircle}
                              title="Mark as Completed"
                              tone="emerald"
                              onClick={() => handleUpdateStatus(reqId, "Completed")}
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
    </div>
  );
}
