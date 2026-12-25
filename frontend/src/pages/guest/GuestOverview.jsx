import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  HiOutlineCalendar,
  HiOutlineCash,
  HiOutlineChatAlt2,
  HiArrowNarrowRight,
} from "react-icons/hi";
import axios from "axios";
import PageHeader from "../../components/dashboard/PageHeader";
import StatCard from "../../components/dashboard/StatCard";
import Card, { Th, Td, Tr, TableWrap } from "../../components/dashboard/Card";
import Badge from "../../components/common/Badge";
import Button from "../../components/common/Button";
import { API_BASE_URL } from "../../config/api.js";

export default function GuestOverview() {
  const [reservations, setReservations] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const navigate = useNavigate();

  const getUser = () => {
    try {
      return JSON.parse(localStorage.getItem("user")) || {};
    } catch {
      return {};
    }
  };

  const user = getUser();
  const userName = user.name || "Guest";

  // Fetch dashboard data safely without blocking each other
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    const fetchOverviewData = async () => {
      try {
        setLoading(true);
        setError(null);

        const headers = { Authorization: `Bearer ${localStorage.getItem("token")}` };

        // 1. Fetch Reservations independently
        try {
          const resRes = await axios.get(`${API_BASE_URL}/api/reservations`, { headers });
          const resData = resRes.data;
          const reservationList = resData.list || resData.reservations || resData.data || (Array.isArray(resData) ? resData : []);
          setReservations(reservationList);
        } catch (resErr) {
          console.error("RESERVATIONS FETCH ERROR:", resErr);
          if (resErr.response?.status === 401) {
            localStorage.clear();
            navigate("/login", { replace: true });
            return;
          }
        }

        // 2. Fetch Billing independently with all fallback keys
        try {
          const billRes = await axios.get(`${API_BASE_URL}/api/billing`, { headers });
          const billData = billRes.data;
          console.log("BILLING API RESPONSE:", billData);
          
          const billingList = 
            billData.list || 
            billData.billings || 
            billData.billing || 
            billData.data || 
            (Array.isArray(billData) ? billData : []);
            
          setInvoices(billingList);
        } catch (billErr) {
          console.error("BILLING FETCH ERROR:", billErr);
        }

      } catch (err) {
        console.error("OVERVIEW FETCH ERROR:", err);
        setError("Failed to load dashboard overview data.");
      } finally {
        setLoading(false);
      }
    };

    fetchOverviewData();
  }, [navigate]);

  // Find next upcoming stay (checking both "confirmed" and "checked in")
  const upcomingReservations = reservations.filter((r) => {
    const st = (r.status || "").toLowerCase();
    return st === "confirmed" || st === "checked in";
  });
  
  const nextStay = upcomingReservations.length > 0 ? upcomingReservations[0] : null;

  // Calculate outstanding balance
  const outstandingAmount = invoices
    .filter((inv) => inv.paymentStatus?.toLowerCase() !== "paid")
    .reduce((acc, inv) => acc + (inv.totalAmount || inv.amount || 0), 0);

  const pendingInvoicesCount = invoices.filter(
    (inv) => inv.paymentStatus?.toLowerCase() !== "paid"
  ).length;

  if (loading) {
    return (
      <div>
        <PageHeader title={`Welcome back, ${userName}`} subtitle="A summary of your stay with LuxuryStay Hospitality" />
        <div className="flex min-h-[300px] items-center justify-center text-sm text-stone">
          Loading your dashboard overview...
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${userName}`}
        subtitle="A summary of your stay with LuxuryStay Hospitality"
        action={
          <Button as={Link} to="/guest/book" size="sm">
            Book a Room
            <HiArrowNarrowRight className="transition-transform duration-500 group-hover:translate-x-1" />
          </Button>
        }
      />

      {error && (
        <div className="mb-6 rounded-lg bg-red-50 p-4 text-sm text-red-700 border border-red-200">
          {error}
        </div>
      )}

      {/* Next stay banner */}
      {nextStay ? (
        <div className="mb-8 grid grid-cols-1 border border-line bg-surface lg:grid-cols-[1.2fr_1fr]">
          <div className="flex flex-col justify-center px-9 py-10">
            <span className="eyebrow">Your Next Stay</span>
            <h3 className="mt-5 font-display text-3xl font-light text-ink">
              {nextStay.room?.type || "Standard Room"} · Room {nextStay.room?.roomNumber || (typeof nextStay.room === 'string' ? nextStay.room.slice(-4) : "N/A")}
            </h3>
            <div className="mt-7 flex flex-wrap gap-x-12 gap-y-5 border-t border-line pt-7">
              {[
                { l: "Arrival", v: nextStay.checkIn ? new Date(nextStay.checkIn).toLocaleDateString() : "-" },
                { l: "Departure", v: nextStay.checkOut ? new Date(nextStay.checkOut).toLocaleDateString() : "-" },
                { l: "Status", v: nextStay.status },
              ].map((x) => (
                <div key={x.l}>
                  <p className="text-[9px] uppercase tracking-[0.24em] text-stone-light">{x.l}</p>
                  <p className="mt-1.5 font-display text-lg font-light text-ink">{x.v}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="min-h-[220px] overflow-hidden bg-stone-100 flex items-center justify-center">
            {nextStay.room?.image ? (
              <img src={nextStay.room.image} alt="Room" className="h-full w-full object-cover" />
            ) : (
              <span className="text-stone-400 text-sm">Room Image</span>
            )}
          </div>
        </div>
      ) : (
        <div className="mb-8 border border-line bg-surface p-8 text-center">
          <p className="text-sm text-stone-600">No upcoming active stays found.</p>
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-px bg-line sm:grid-cols-3">
        <StatCard icon={HiOutlineCalendar} label="Upcoming Stays" value={upcomingReservations.length.toString()} hint="Active bookings" />
        <StatCard icon={HiOutlineCash} label="Outstanding" value={`Rs. ${outstandingAmount.toLocaleString()}`} hint={`${pendingInvoicesCount} invoice(s) pending`} tone="rose" />
        <StatCard icon={HiOutlineChatAlt2} label="Open Requests" value="0" hint="Service requests" tone="sky" />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* My Bookings Table */}
        <Card title="My Bookings">
          <TableWrap>
            <table className="w-full">
              <thead>
                <tr>
                  <Th>Room</Th>
                  <Th>Arrival</Th>
                  <Th>Status</Th>
                </tr>
              </thead>
              <tbody>
                {reservations.length === 0 ? (
                  <tr>
                    <td colSpan="3" className="py-8 text-center text-sm text-stone">
                      No bookings found.
                    </td>
                  </tr>
                ) : (
                  reservations.slice(0, 2).map((r) => {
                    const rId = r._id || r.id;
                    const roomNum = r.room?.roomNumber || (typeof r.room === 'string' ? r.room.slice(-4) : "-");
                    const checkInDate = r.checkIn ? new Date(r.checkIn).toLocaleDateString() : "-";
                    return (
                      <Tr key={rId}>
                        <Td className="font-medium">Room {roomNum}</Td>
                        <Td className="text-stone">{checkInDate}</Td>
                        <Td>
                          <Badge>{r.status}</Badge>
                        </Td>
                      </Tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </TableWrap>
        </Card>

        {/* Recent Invoices Table */}
        <Card title="Recent Invoices">
          <TableWrap>
            <table className="w-full">
              <thead>
                <tr>
                  <Th>Invoice ID</Th>
                  <Th>Amount</Th>
                  <Th>Status</Th>
                </tr>
              </thead>
              <tbody>
                {invoices.length === 0 ? (
                  <tr>
                    <td colSpan="3" className="py-8 text-center text-sm text-stone">
                      No invoices found.
                    </td>
                  </tr>
                ) : (
                  invoices.slice(0, 2).map((b) => {
                    const bId = b._id || b.id || "N/A";
                    const amount = b.totalAmount || b.amount || 0;
                    const payStatus = b.paymentStatus || b.status || "Pending";
                    return (
                      <Tr key={bId}>
                        <Td className="font-medium uppercase tracking-wide">#{bId !== "N/A" ? bId.slice(-6) : bId}</Td>
                        <Td className="font-display text-base text-gold-dark">
                          Rs. {amount.toLocaleString()}
                        </Td>
                        <Td>
                          <Badge>{payStatus}</Badge>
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
    </div>
  );
}
