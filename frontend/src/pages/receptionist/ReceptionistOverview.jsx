import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { HiOutlineCalendar, HiOutlineLogin, HiOutlineLogout, HiOutlineChatAlt2 } from "react-icons/hi";
import PageHeader from "../../components/dashboard/PageHeader";
import StatCard from "../../components/dashboard/StatCard";
import Card, { Th, Td, Tr, TableWrap } from "../../components/dashboard/Card";
import Badge from "../../components/common/Badge";
import axios from "axios";
import { API_BASE_URL } from "../../config/api.js";

export default function ReceptionistOverview() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // =====================================================
  // FETCH RESERVATIONS FROM API
  // =====================================================
  const fetchReservations = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login", { replace: true });
        return;
      }

      const res = await axios.get(`${API_BASE_URL}/api/reservations`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });

      const result = res.data;

      let data = [];
      if (Array.isArray(result)) {
        data = result;
      } else if (Array.isArray(result.reservations)) {
        data = result.reservations;
      } else if (Array.isArray(result.data)) {
        data = result.data;
      }

      setReservations(data);
    } catch (error) {
      console.error("FETCH RESERVATIONS ERROR:", error);

      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login", { replace: true });
        return;
      }

      setReservations([]);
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
    fetchReservations();
  }, [navigate]);

  // =====================================================
  // STATS CALCULATIONS
  // =====================================================
  const totalBookings = reservations.length;
  const unconfirmedBookings = reservations.filter(
    (r) => r.status?.toLowerCase() === "pending" || r.status?.toLowerCase() === "unconfirmed"
  ).length;
  
  const arrivalsCount = reservations.filter(
    (r) => r.status?.toLowerCase() === "confirmed" || r.status?.toLowerCase() === "arriving"
  ).length;

  const departuresCount = reservations.filter(
    (r) => r.status?.toLowerCase() === "checked-out" || r.status?.toLowerCase() === "departing"
  ).length;

  if (loading) {
    return (
      <div>
        <PageHeader title="Front Desk" subtitle="Today's arrivals, departures and open requests" />
        <div className="flex min-h-[300px] items-center justify-center text-sm text-stone">
          Loading front desk overview...
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Front Desk" subtitle="Today's arrivals, departures and open requests" />

      <div className="grid grid-cols-1 gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
        <StatCard 
          icon={HiOutlineCalendar} 
          label="Today's Bookings" 
          value={totalBookings} 
          hint={`${unconfirmedBookings} unconfirmed`} 
        />
        <StatCard 
          icon={HiOutlineLogin} 
          label="Arrivals" 
          value={arrivalsCount} 
          hint="Scheduled arrivals" 
          tone="emerald" 
        />
        <StatCard 
          icon={HiOutlineLogout} 
          label="Departures" 
          value={departuresCount} 
          hint="Scheduled departures" 
          tone="sky" 
        />
        <StatCard 
          icon={HiOutlineChatAlt2} 
          label="Open Requests" 
          value="0" 
          hint="No urgent issues" 
          tone="rose" 
        />
      </div>

      <Card title="Recent Reservations" className="mt-8">
        <TableWrap>
          <table className="w-full">
            <thead>
              <tr>
                <Th>Guest</Th>
                <Th>Room</Th>
                <Th>Arrival</Th>
                <Th>Departure</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              {reservations.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-10 text-center text-sm text-stone">
                    No reservations found.
                  </td>
                </tr>
              ) : (
                reservations.map((r) => {
                  const resId = r._id || r.id;
                  const guestName = r.guestName || r.guest?.name || r.user?.name || "Guest";
                  const roomNum = r.roomNumber || r.room?.roomNumber || "-";
                  const checkInDate = r.checkIn ? new Date(r.checkIn).toLocaleDateString() : "-";
                  const checkOutDate = r.checkOut ? new Date(r.checkOut).toLocaleDateString() : "-";

                  return (
                    <Tr key={resId}>
                      <Td className="font-medium">{guestName}</Td>
                      <Td className="text-stone">{roomNum}</Td>
                      <Td className="text-stone">{checkInDate}</Td>
                      <Td className="text-stone">{checkOutDate}</Td>
                      <Td>
                        <Badge>{r.status || "Pending"}</Badge>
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
