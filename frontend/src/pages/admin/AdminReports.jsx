import { useEffect, useState } from "react";
import axios from "axios";
import { HiOutlineDownload } from "react-icons/hi";
import PageHeader from "../../components/dashboard/PageHeader";
import Card from "../../components/dashboard/Card";
import Button from "../../components/common/Button";
import { useToast } from "../../components/common/Toast";
import { API_BASE_URL } from "../../config/api.js";

export default function AdminReports() {
  const toast = useToast();
  const [rooms, setRooms] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [billings, setBillings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        const authHeaders = { headers: { Authorization: `Bearer ${token}` } };

        const [roomsRes, resRes, billRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/api/rooms`, authHeaders),
          axios.get(`${API_BASE_URL}/api/reservations`, authHeaders),
          axios.get(`${API_BASE_URL}/api/billing`, authHeaders),
        ]);
        setRooms(roomsRes.data.rooms || roomsRes.data.data || []);
        setReservations(resRes.data.reservations || resRes.data.data || []);
        setBillings(billRes.data.billings || billRes.data.data || []);
      } catch (err) {
        console.error("Reports fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // ========== PRINT / SAVE AS PDF HANDLER ==========
  const handleDownloadPDF = () => {
    toast.info("Preparing PDF", "Opening print window. Select 'Save as PDF' as your destination.");
    window.print();
  };

  // ========== CALCULATIONS ==========

  // Room Stats
  const totalRooms = rooms.length;
  const availableRooms = rooms.filter(r => r.status === "Available").length;
  const occupiedRooms = rooms.filter(r => r.status === "Occupied").length;
  const maintenanceRooms = rooms.filter(r => r.status === "Maintenance" || r.status === "Out of Order").length;
  const occupancyRate = totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0;

  // Revenue Stats
  const totalRevenue = billings.reduce((sum, b) => sum + Number(b.totalAmount || 0), 0);
  const paidRevenue = billings.filter(b => b.paymentStatus === "Paid").reduce((sum, b) => sum + Number(b.totalAmount || 0), 0);
  const pendingRevenue = billings.filter(b => b.paymentStatus === "Pending").reduce((sum, b) => sum + Number(b.totalAmount || 0), 0);
  const totalTax = billings.reduce((sum, b) => sum + Number(b.taxAmount || 0), 0);

  // Reservation Stats
  const totalReservations = reservations.length;
  const pendingReservations = reservations.filter(r => r.status === "Pending").length;
  const confirmedReservations = reservations.filter(r => r.status === "Confirmed").length;
  const checkedInReservations = reservations.filter(r => r.status === "Checked-In" || r.status === "Checked In").length;
  const completedReservations = reservations.filter(r => r.status === "Completed" || r.status === "Checked-Out").length;

  // Room Type Distribution
  const roomTypes = {};
  rooms.forEach(r => {
    const type = r.type || "Standard";
    roomTypes[type] = (roomTypes[type] || 0) + 1;
  });

  // ========== ANALYTICS ==========

  // Average Stay Duration
  const avgStayDuration = billings.length > 0
    ? Math.round(billings.reduce((sum, b) => sum + (b.durationOfStay || 0), 0) / billings.length)
    : 0;

  // Revenue per Room Type
  const revenueByRoomType = {};
  billings.forEach(b => {
    const roomType = b.reservation?.room?.type || "Standard";
    revenueByRoomType[roomType] = (revenueByRoomType[roomType] || 0) + Number(b.totalAmount || 0);
  });

  // Peak Booking Month
  const monthBookings = {};
  reservations.forEach(r => {
    const d = new Date(r.checkIn || r.createdAt);
    const month = d.toLocaleString("default", { month: "long" });
    monthBookings[month] = (monthBookings[month] || 0) + 1;
  });
  const peakMonth = Object.entries(monthBookings).sort((a, b) => b[1] - a[1])[0];

  // Average Bill Amount
  const avgBillAmount = billings.length > 0
    ? Math.round(totalRevenue / billings.length)
    : 0;

  // Payment Collection Rate
  const paymentRate = totalRevenue > 0 ? Math.round((paidRevenue / totalRevenue) * 100) : 0;

  // Monthly Revenue (last 6 months)
  const getMonthlyRevenue = () => {
    const months = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthName = d.toLocaleString("default", { month: "short" });
      const year = d.getFullYear();
      const monthBills = billings.filter(b => {
        const bd = new Date(b.createdAt || b.checkIn);
        return bd.getMonth() === d.getMonth() && bd.getFullYear() === year;
      });
      const revenue = monthBills.reduce((sum, b) => sum + Number(b.totalAmount || 0), 0);
      months.push({ name: `${monthName} ${year}`, revenue });
    }
    return months;
  };
  const monthlyRevenue = getMonthlyRevenue();
  const maxMonthlyRevenue = Math.max(...monthlyRevenue.map(m => m.revenue), 1);

  if (loading) {
    return (
      <div>
        <PageHeader title="Reports & Analytics" subtitle="Insights and trends for your hotel" />
        <div className="flex min-h-[300px] items-center justify-center text-sm text-stone">Loading reports...</div>
      </div>
    );
  }

  return (
    <div>
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-report, #printable-report * {
            visibility: visible;
          }
          #printable-report {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      <div className="no-print">
        <PageHeader 
          title="Reports & Analytics" 
          subtitle="Insights and trends for your hotel" 
          action={
            <Button size="sm" onClick={handleDownloadPDF}>
              <HiOutlineDownload className="mr-1 h-4 w-4" />
              Download PDF
            </Button>
          }
        />
      </div>

      <div id="printable-report">
        {/* ========== ROOM OCCUPANCY ========== */}
        <div className="mb-8">
          <Card title="Room Occupancy">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              <div className="text-center">
                <p className="text-3xl font-display font-bold text-ink">{occupancyRate}%</p>
                <p className="text-xs uppercase tracking-wider text-stone mt-1">Occupancy Rate</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-display font-bold text-green-600">{availableRooms}</p>
                <p className="text-xs uppercase tracking-wider text-stone mt-1">Available</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-display font-bold text-blue-600">{occupiedRooms}</p>
                <p className="text-xs uppercase tracking-wider text-stone mt-1">Occupied</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-display font-bold text-red-500">{maintenanceRooms}</p>
                <p className="text-xs uppercase tracking-wider text-stone mt-1">Maintenance</p>
              </div>
            </div>

            {/* Occupancy Bar */}
            <div className="mt-6">
              <div className="h-4 w-full rounded-full bg-line overflow-hidden flex">
                <div className="bg-green-500 h-full" style={{ width: `${totalRooms > 0 ? (availableRooms / totalRooms) * 100 : 0}%` }} />
                <div className="bg-blue-500 h-full" style={{ width: `${totalRooms > 0 ? (occupiedRooms / totalRooms) * 100 : 0}%` }} />
                <div className="bg-red-400 h-full" style={{ width: `${totalRooms > 0 ? (maintenanceRooms / totalRooms) * 100 : 0}%` }} />
              </div>
              <div className="flex justify-between mt-2 text-[10px] text-stone">
                <span className="flex items-center gap-1"><span className="inline-block h-2 w-2 rounded-full bg-green-500" /> Available</span>
                <span className="flex items-center gap-1"><span className="inline-block h-2 w-2 rounded-full bg-blue-500" /> Occupied</span>
                <span className="flex items-center gap-1"><span className="inline-block h-2 w-2 rounded-full bg-red-400" /> Maintenance</span>
              </div>
            </div>
          </Card>
        </div>

        {/* ========== REVENUE REPORT ========== */}
        <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card title="Total Revenue">
            <p className="text-3xl font-display font-bold text-gold-dark">Rs. {totalRevenue.toLocaleString()}</p>
            <p className="text-xs text-stone mt-1">From {billings.length} bills</p>
          </Card>
          <Card title="Paid Revenue">
            <p className="text-3xl font-display font-bold text-green-600">Rs. {paidRevenue.toLocaleString()}</p>
            <p className="text-xs text-stone mt-1">Collected payments</p>
          </Card>
          <Card title="Pending Revenue">
            <p className="text-3xl font-display font-bold text-red-500">Rs. {pendingRevenue.toLocaleString()}</p>
            <p className="text-xs text-stone mt-1">Awaiting payment</p>
          </Card>
        </div>

        {/* ========== MONTHLY REVENUE CHART ========== */}
        <div className="mb-8">
          <Card title="Monthly Revenue Trend">
            <div className="space-y-3">
              {monthlyRevenue.map((month, i) => (
                <div key={i} className="flex items-center gap-4">
                  <span className="w-20 text-xs text-stone">{month.name}</span>
                  <div className="flex-1 h-6 bg-line rounded overflow-hidden">
                    <div
                      className="h-full bg-gold rounded transition-all duration-500"
                      style={{ width: `${maxMonthlyRevenue > 0 ? (month.revenue / maxMonthlyRevenue) * 100 : 0}%` }}
                    />
                  </div>
                  <span className="w-28 text-right text-xs font-medium text-ink">Rs. {month.revenue.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* ========== RESERVATION STATUS ========== */}
        <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card title="Reservation Status">
            <div className="space-y-4">
              {[
                { label: "Pending", count: pendingReservations, color: "bg-yellow-400" },
                { label: "Confirmed", count: confirmedReservations, color: "bg-blue-400" },
                { label: "Checked-In", count: checkedInReservations, color: "bg-green-400" },
                { label: "Completed", count: completedReservations, color: "bg-stone-300" },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-3">
                  <span className={`inline-block h-3 w-3 rounded-full ${item.color}`} />
                  <span className="flex-1 text-sm text-ink">{item.label}</span>
                  <span className="text-sm font-medium text-ink">{item.count}</span>
                  <span className="text-xs text-stone">({totalReservations > 0 ? Math.round((item.count / totalReservations) * 100) : 0}%)</span>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Room Type Distribution">
            <div className="space-y-4">
              {Object.entries(roomTypes).map(([type, count]) => (
                <div key={type} className="flex items-center gap-3">
                  <span className="inline-block h-3 w-3 rounded-full bg-gold" />
                  <span className="flex-1 text-sm text-ink">{type}</span>
                  <span className="text-sm font-medium text-ink">{count}</span>
                  <span className="text-xs text-stone">({totalRooms > 0 ? Math.round((count / totalRooms) * 100) : 0}%)</span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* ========== TAX SUMMARY ========== */}
        <div className="mb-8">
          <Card title="Tax Summary">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <p className="text-xs uppercase tracking-wider text-stone">Total Tax Collected</p>
                <p className="text-2xl font-display font-bold text-ink mt-1">Rs. {totalTax.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-stone">Average Tax per Bill</p>
                <p className="text-2xl font-display font-bold text-ink mt-1">
                  Rs. {billings.length > 0 ? Math.round(totalTax / billings.length).toLocaleString() : 0}
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* ========== ANALYTICS ========== */}
        <div className="mb-8">
          <Card title="Key Insights & Analytics">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <div className="p-4 bg-cream rounded">
                <p className="text-xs uppercase tracking-wider text-stone">Avg. Stay Duration</p>
                <p className="text-2xl font-display font-bold text-ink mt-1">{avgStayDuration} nights</p>
              </div>
              <div className="p-4 bg-cream rounded">
                <p className="text-xs uppercase tracking-wider text-stone">Avg. Bill Amount</p>
                <p className="text-2xl font-display font-bold text-ink mt-1">Rs. {avgBillAmount.toLocaleString()}</p>
              </div>
              <div className="p-4 bg-cream rounded">
                <p className="text-xs uppercase tracking-wider text-stone">Payment Collection Rate</p>
                <p className="text-2xl font-display font-bold text-ink mt-1">{paymentRate}%</p>
              </div>
              <div className="p-4 bg-cream rounded">
                <p className="text-xs uppercase tracking-wider text-stone">Peak Booking Month</p>
                <p className="text-2xl font-display font-bold text-ink mt-1">{peakMonth ? peakMonth[0] : "N/A"}</p>
                <p className="text-xs text-stone mt-1">{peakMonth ? `${peakMonth[1]} bookings` : ""}</p>
              </div>
              <div className="p-4 bg-cream rounded sm:col-span-2">
                <p className="text-xs uppercase tracking-wider text-stone mb-3">Revenue by Room Type</p>
                {Object.entries(revenueByRoomType).length > 0 ? (
                  Object.entries(revenueByRoomType).map(([type, rev]) => (
                    <div key={type} className="flex items-center gap-3 mb-2">
                      <span className="text-sm text-ink">{type}</span>
                      <div className="flex-1 h-4 bg-line rounded overflow-hidden">
                        <div
                          className="h-full bg-gold rounded"
                          style={{ width: `${totalRevenue > 0 ? (rev / totalRevenue) * 100 : 0}%` }}
                        />
                      </div>
                      <span className="text-xs font-medium text-ink">Rs. {rev.toLocaleString()}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-stone">No data available</p>
                )}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}