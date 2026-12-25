import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  HiOutlineOfficeBuilding,
  HiOutlineCash,
  HiOutlineCalendar,
  HiOutlineKey,
} from "react-icons/hi";

import { FaStar } from "react-icons/fa";

import PageHeader from "../../components/dashboard/PageHeader";
import StatCard from "../../components/dashboard/StatCard";
import Card, {
  Th,
  Td,
  Tr,
  TableWrap,
} from "../../components/dashboard/Card";
import Badge from "../../components/common/Badge";
import { useToast } from "../../components/common/Toast";
import { API_BASE_URL } from "../../config/api.js";

// =====================================================
// COMPONENT
// =====================================================

export default function AdminOverview() {
  const toast = useToast();

  const [rooms, setRooms] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [billings, setBillings] = useState([]);
  const [feedbackList, setFeedbackList] = useState([]);

  const [loading, setLoading] = useState(true);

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
  // GET ID
  // =====================================================

  const getId = (item) => {
    if (!item) return null;

    if (item._id) {
      if (typeof item._id === "string") {
        return item._id;
      }

      if (item._id.$oid) {
        return item._id.$oid;
      }

      if (typeof item._id.toString === "function") {
        const id = item._id.toString();

        if (id !== "[object Object]") {
          return id;
        }
      }
    }

    if (item.id) {
      if (typeof item.id === "string") {
        return item.id;
      }

      if (item.id.$oid) {
        return item.id.$oid;
      }

      if (typeof item.id.toString === "function") {
        const id = item.id.toString();

        if (id !== "[object Object]") {
          return id;
        }
      }
    }

    return null;
  };

  // =====================================================
  // GUEST NAME
  // =====================================================

  const getGuestName = (guest) => {
    if (!guest) {
      return "Unknown Guest";
    }

    if (typeof guest === "string") {
      return guest;
    }

    // Guest model ke fields
    if (guest.firstName || guest.lastName) {
      return `${guest.firstName || ""} ${
        guest.lastName || ""
      }`.trim();
    }

    return (
      guest.name ||
      guest.email ||
      "Unknown Guest"
    );
  };

  // =====================================================
  // ROOM NAME
  // =====================================================

  const getRoomName = (room) => {
    if (!room) {
      return "Unknown Room";
    }

    if (typeof room === "string") {
      return room;
    }

    return (
      room.roomNumber ||
      room.number ||
      room.name ||
      "Unknown Room"
    );
  };

  // =====================================================
  // FETCH ROOMS
  // =====================================================

  const fetchRooms = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `${API_BASE_URL}/api/rooms`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      let data = [];

      if (Array.isArray(response.data)) {
        data = response.data;
      } else if (Array.isArray(response.data?.rooms)) {
        data = response.data.rooms;
      } else if (Array.isArray(response.data?.data)) {
        data = response.data.data;
      }

      setRooms(data);
    } catch (error) {
      console.error("FETCH ROOMS ERROR:", error);

      if (handleAuthError(error)) {
        return;
      }

      setRooms([]);
    }
  };

  // =====================================================
  // FETCH RESERVATIONS
  // =====================================================

  const fetchReservations = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `${API_BASE_URL}/api/reservations`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setReservations(
        response.data?.reservations || []
      );
    } catch (error) {
      console.error(
        "FETCH RESERVATIONS ERROR:",
        error
      );

      if (handleAuthError(error)) {
        return;
      }

      setReservations([]);
    }
  };

  // =====================================================
  // FETCH BILLINGS
  // =====================================================

  const fetchBillings = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `${API_BASE_URL}/api/billing`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setBillings(
        response.data?.billings || []
      );
    } catch (error) {
      console.error(
        "FETCH BILLINGS ERROR:",
        error
      );

      if (handleAuthError(error)) {
        return;
      }

      setBillings([]);
    }
  };

  // =====================================================
  // FETCH FEEDBACK
  // =====================================================

  const fetchFeedback = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `${API_BASE_URL}/api/guest-services?type=feedback`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      console.log(
        "FEEDBACK API RESPONSE:",
        response.data
      );

      setFeedbackList(
        response.data?.list || []
      );
    } catch (error) {
      console.error(
        "FETCH FEEDBACK ERROR:",
        error
      );

      if (handleAuthError(error)) {
        return;
      }

      setFeedbackList([]);
    }
  };

  // =====================================================
  // INITIAL LOAD
  // =====================================================

  useEffect(() => {
    const loadDashboard = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        toast.error("Not Logged In", "Please login first.");

        window.location.href = "/login";

        return;
      }

      setLoading(true);

      await Promise.all([
        fetchRooms(),
        fetchReservations(),
        fetchBillings(),
        fetchFeedback(),
      ]);

      setLoading(false);
    };

    loadDashboard();
  }, []);

  // =====================================================
  // DASHBOARD STATS
  // =====================================================

  const stats = useMemo(() => {
    const totalRooms = rooms.length;

    const occupied = rooms.filter(
      (room) =>
        room.status?.toLowerCase() ===
        "occupied"
    ).length;

    const available = rooms.filter(
      (room) =>
        room.status?.toLowerCase() ===
        "available"
    ).length;

    const cleaning = rooms.filter(
      (room) =>
        room.status?.toLowerCase() ===
        "cleaning"
    ).length;

    const totalReservations =
      reservations.length;

    const pendingReservations =
      reservations.filter(
        (reservation) =>
          reservation.status === "Pending"
      ).length;

    const totalRevenue = billings.reduce(
      (total, billing) =>
        total +
        Number(billing.totalAmount || 0),
      0
    );

    const occupancyRate =
      totalRooms > 0
        ? Math.round(
            (occupied / totalRooms) * 100
          )
        : 0;

    return {
      totalRooms,
      occupied,
      available,
      cleaning,
      totalReservations,
      pendingReservations,
      totalRevenue,
      occupancyRate,
    };
  }, [
    rooms,
    reservations,
    billings,
  ]);

  // =====================================================
  // RECENT RESERVATIONS
  // =====================================================

  const recentReservations = useMemo(() => {
    return [...reservations]
      .sort(
        (a, b) =>
          new Date(
            b.createdAt || b.checkIn
          ) -
          new Date(
            a.createdAt || a.checkIn
          )
      )
      .slice(0, 5);
  }, [reservations]);

  // =====================================================
  // LAST 7 DAYS OCCUPANCY
  // =====================================================

  const occupancyTrend = useMemo(() => {
    const today = new Date();

    const result = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);

      date.setDate(
        today.getDate() - i
      );

      date.setHours(0, 0, 0, 0);

      const nextDate = new Date(date);

      nextDate.setDate(
        date.getDate() + 1
      );

      const activeReservations =
        reservations.filter(
          (reservation) => {
            if (
              !reservation.checkIn ||
              !reservation.checkOut
            ) {
              return false;
            }

            const checkIn = new Date(
              reservation.checkIn
            );

            const checkOut = new Date(
              reservation.checkOut
            );

            return (
              checkIn < nextDate &&
              checkOut > date &&
              reservation.status !==
                "Cancelled"
            );
          }
        );

      const occupiedRooms = new Set(
        activeReservations
          .map((reservation) =>
            getId(reservation.room)
          )
          .filter(Boolean)
      ).size;

      const percentage =
        stats.totalRooms > 0
          ? Math.min(
              100,
              Math.round(
                (occupiedRooms /
                  stats.totalRooms) *
                  100
              )
            )
          : 0;

      result.push({
        day: date.toLocaleDateString(
          "en-US",
          {
            weekday: "short",
          }
        ),
        value: percentage,
      });
    }

    return result;
  }, [
    reservations,
    stats.totalRooms,
  ]);

  const peak = Math.max(
    ...occupancyTrend.map(
      (item) => item.value
    ),
    0
  );

  // =====================================================
  // FEEDBACK AVERAGE
  // =====================================================

  const feedbackAverage = useMemo(() => {
    if (!feedbackList.length) {
      return "0.0";
    }

    const total = feedbackList.reduce(
      (sum, feedback) =>
        sum + Number(feedback.rating || 0),
      0
    );

    return (
      total / feedbackList.length
    ).toFixed(1);
  }, [feedbackList]);

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <div>
        <PageHeader
          title="Overview"
          subtitle="Hotel performance at a glance"
        />

        <div className="flex min-h-[300px] items-center justify-center text-sm text-stone">
          Loading dashboard...
        </div>
      </div>
    );
  }

  // =====================================================
  // UI
  // =====================================================

  return (
    <div>
      <PageHeader
        title="Overview"
        subtitle="Hotel performance at a glance"
      />

      {/* =================================================
          STAT CARDS
      ================================================= */}

      <div className="grid grid-cols-1 gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={HiOutlineOfficeBuilding}
          label="Total Rooms"
          value={stats.totalRooms}
          hint={`${stats.occupancyRate}% currently occupied`}
        />

        <StatCard
          icon={HiOutlineCash}
          label="Revenue"
          value={`Rs. ${stats.totalRevenue.toLocaleString()}`}
          hint="Total generated revenue"
          tone="emerald"
        />

        <StatCard
          icon={HiOutlineCalendar}
          label="Reservations"
          value={stats.totalReservations}
          hint={`${stats.pendingReservations} awaiting confirmation`}
          tone="sky"
        />

        <StatCard
          icon={HiOutlineKey}
          label="Available"
          value={stats.available}
          hint={`${stats.cleaning} rooms being cleaned`}
          tone="rose"
        />
      </div>

      {/* =================================================
          OCCUPANCY CHART
      ================================================= */}

      <Card
        title="Occupancy — Last 7 Days"
        className="mt-8"
      >
        <div className="flex h-56 items-end gap-3 sm:gap-6">
          {occupancyTrend.map((item) => (
            <div
              key={item.day}
              className="group flex flex-1 flex-col items-center gap-3"
            >
              <span className="font-display text-sm text-stone-light transition-colors group-hover:text-gold-dark">
                {item.value}%
              </span>

              <div className="flex w-full flex-1 items-end">
                <div
                  className={`w-full transition-all duration-500 ${
                    item.value === peak
                      ? "bg-gold"
                      : "bg-sand group-hover:bg-gold/50"
                  }`}
                  style={{
                    height: `${Math.max(
                      item.value,
                      2
                    )}%`,
                  }}
                />
              </div>

              <span className="text-[10px] uppercase tracking-[0.16em] text-stone-light">
                {item.day}
              </span>
            </div>
          ))}
        </div>
      </Card>

      {/* =================================================
          RESERVATIONS + FEEDBACK
      ================================================= */}

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">

        {/* =================================================
            RECENT RESERVATIONS
        ================================================= */}

        <Card
          title="Recent Reservations"
          className="lg:col-span-2"
        >
          <TableWrap>
            <table className="w-full">
              <thead>
                <tr>
                  <Th>Guest</Th>
                  <Th>Room</Th>
                  <Th>Arrival</Th>
                  <Th>Status</Th>
                </tr>
              </thead>

              <tbody>
                {recentReservations.length === 0 ? (
                  <tr>
                    <td
                      colSpan="4"
                      className="py-10 text-center text-sm text-stone"
                    >
                      No reservations found
                    </td>
                  </tr>
                ) : (
                  recentReservations.map(
                    (reservation) => {
                      const id =
                        getId(reservation);

                      return (
                        <Tr key={id}>
                          <Td className="font-medium">
                            {getGuestName(
                              reservation.guest
                            )}
                          </Td>

                          <Td className="text-stone">
                            {getRoomName(
                              reservation.room
                            )}
                          </Td>

                          <Td className="text-stone">
                            {reservation.checkIn
                              ? new Date(
                                  reservation.checkIn
                                ).toLocaleDateString()
                              : "-"}
                          </Td>

                          <Td>
                            <Badge>
                              {
                                reservation.status
                              }
                            </Badge>
                          </Td>
                        </Tr>
                      );
                    }
                  )
                )}
              </tbody>
            </table>
          </TableWrap>
        </Card>

        {/* =================================================
            DYNAMIC FEEDBACK
        ================================================= */}

        <Card
          title="Guest Feedback"
          action={
            <span className="flex items-center gap-1.5 font-display text-xl text-gold-dark">
              {feedbackAverage}
              <FaStar
                size={11}
                className="text-gold"
              />
            </span>
          }
        >
          <div className="space-y-6">
            {feedbackList.length === 0 ? (
              <div className="py-8 text-center text-sm text-stone">
                No guest feedback yet.
              </div>
            ) : (
              feedbackList
                .slice(0, 5)
                .map((feedback) => (
                  <figure
                    key={getId(feedback)}
                    className="border-b border-line pb-6 last:border-0 last:pb-0"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-[13px] font-medium text-ink">
                        {getGuestName(
                          feedback.guest
                        )}
                      </p>

                      <div className="flex gap-0.5 text-gold">
                        {Array.from({
                          length:
                            Number(
                              feedback.rating || 0
                            ),
                        }).map(
                          (_, index) => (
                            <FaStar
                              key={index}
                              size={9}
                            />
                          )
                        )}
                      </div>
                    </div>

                    <blockquote className="mt-2.5 text-[12px] leading-relaxed text-stone-light">
                      {feedback.review ||
                        "No review provided."}
                    </blockquote>
                  </figure>
                ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
