import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { HiCheck } from "react-icons/hi";
import axios from "axios";
import PageHeader from "../../components/dashboard/PageHeader";
import Badge from "../../components/common/Badge";
import Button from "../../components/common/Button";
import { useToast } from "../../components/common/Toast";
import { API_BASE_URL } from "../../config/api.js";

export default function BookRoom() {
  const toast = useToast();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  const [selected, setSelected] = useState(null);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guestsCount, setGuestsCount] = useState(1);

  const navigate = useNavigate();

  const getUser = () => {
    try {
      return JSON.parse(localStorage.getItem("user")) || {};
    } catch {
      return {};
    }
  };

  // Fetch only available rooms from backend
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    const fetchRooms = async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await axios.get(`${API_BASE_URL}/api/rooms`, {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });

        const data = res.data;
        const roomList = data.rooms || data.list || data.data || (Array.isArray(data) ? data : []);
        
        const availableRooms = roomList.filter((r) => {
          const st = (r.status || "").trim().toLowerCase();
          return st === "available";
        });

        setRooms(availableRooms);
        if (availableRooms.length > 0) {
          setSelected(availableRooms[0]._id || availableRooms[0].id);
        }
      } catch (err) {
        console.error("ROOMS FETCH ERROR:", err);
        if (err.response?.status === 401) {
          localStorage.clear();
          navigate("/login", { replace: true });
          return;
        }
        setError("Failed to load available rooms.");
      } finally {
        setLoading(false);
      }
    };

    fetchRooms();
  }, [navigate]);

  const room = rooms.find((r) => (r._id || r.id) === selected);

  // Handle booking submission
  const handleBooking = async (e) => {
    e.preventDefault();
    if (!room) return;

    if (!checkIn || !checkOut) {
      setError("Please select both check-in and check-out dates.");
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      setSuccessMsg(null);

      const user = getUser();
      const payload = {
        guest: user._id || user.id,
        room: room._id || room.id,
        checkIn,
        checkOut,
        status: "Confirmed",
      };

      const res = await axios.post(`${API_BASE_URL}/api/reservations`, payload, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });

      const data = res.data;

      setSuccessMsg("Reservation confirmed successfully!");
      setTimeout(() => {
        navigate("/guest/overview");
      }, 1500);
    } catch (err) {
      console.error("BOOKING ERROR:", err);
      const msg = err.response?.data?.message || err.message || "Something went wrong while booking.";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div>
        <PageHeader title="Book a Room" subtitle="Choose a room and confirm your dates" />
        <div className="flex min-h-[300px] items-center justify-center text-sm text-stone">
          Loading available rooms...
        </div>
      </div>
    );
  }

  if (rooms.length === 0) {
    return (
      <div>
        <PageHeader title="Book a Room" subtitle="Choose a room and confirm your dates" />
        <div className="border border-line bg-surface p-12 text-center">
          <p className="text-sm text-stone">No rooms are currently available for booking.</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Book a Room" subtitle="Choose a room and confirm your dates" />

      {error && (
        <div className="mb-6 rounded-lg bg-red-50 p-4 text-sm text-red-700 border border-red-200">
          {error}
        </div>
      )}

      {successMsg && (
        <div className="mb-6 rounded-lg bg-emerald-50 p-4 text-sm text-emerald-700 border border-emerald-200">
          {successMsg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-2">
          {rooms.map((r) => {
            const rId = r._id || r.id;
            const active = selected === rId;
            return (
              <button
                type="button"
                key={rId}
                onClick={() => setSelected(rId)}
                className={`group relative overflow-hidden border text-left transition-all duration-500 ${
                  active ? "border-gold" : "border-line hover:border-gold/40"
                }`}
              >
                <div className="aspect-[16/10] overflow-hidden bg-sand flex items-center justify-center">
                  {r.image ? (
                    <img
                      src={r.image}
                      alt={r.type || r.roomType}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-[1.2s] group-hover:scale-105"
                    />
                  ) : (
                    <span className="text-stone-400 text-xs">Room Image</span>
                  )}
                </div>

                {active && (
                  <span className="absolute right-4 top-4 flex h-7 w-7 items-center justify-center bg-gold text-onyx">
                    <HiCheck size={14} />
                  </span>
                )}

                <div className="bg-surface px-6 py-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-display text-xl font-light text-ink">
                        {r.roomType || r.type || "Standard Room"}
                      </p>
                      <p className="mt-1 text-[11px] tracking-wide text-stone-light">
                        Room {r.roomNumber || r.number} · Floor {r.floor || 1}
                      </p>
                    </div>
                    <p className="font-display text-xl font-light text-gold-dark">
                      Rs. {r.pricePerNight || r.price}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-line pt-4 text-[11px] text-stone-light">
                    <span>{r.capacity || 2} Persons</span>
                    <Badge className="bg-emerald-100 text-emerald-800">
                      {r.status}
                    </Badge>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {room && (
          <aside>
            <form onSubmit={handleBooking} className="sticky top-28 border border-line bg-onyx p-9 text-cream">
              <span className="eyebrow eyebrow-center eyebrow-light">Reservation</span>
              <h3 className="mt-5 font-display text-2xl font-light">
                {room.roomType || room.type || "Standard Room"}
              </h3>
              <div className="mt-2 flex items-center gap-3">
                <p className="text-[12px] text-cream/45">Room {room.roomNumber || room.number}</p>
                <Badge>{room.status}</Badge>
              </div>

              <div className="mt-9 space-y-7">
                <label className="block">
                  <span className="text-[9px] uppercase tracking-[0.26em] text-gold">Arrival</span>
                  <input
                    type="date"
                    required
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="mt-2.5 w-full border-b border-white/20 bg-transparent pb-2.5 text-sm text-cream/85 focus:border-gold focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-[9px] uppercase tracking-[0.26em] text-gold">Departure</span>
                  <input
                    type="date"
                    required
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="mt-2.5 w-full border-b border-white/20 bg-transparent pb-2.5 text-sm text-cream/85 focus:border-gold focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-[9px] uppercase tracking-[0.26em] text-gold">Guests</span>
                  <select
                    value={guestsCount}
                    onChange={(e) => setGuestsCount(Number(e.target.value))}
                    className="mt-2.5 w-full border-b border-white/20 bg-transparent pb-2.5 text-sm text-cream/85 focus:border-gold focus:outline-none"
                  >
                    {Array.from({ length: room.capacity || 2 }).map((_, i) => (
                      <option key={i} value={i + 1} className="bg-onyx text-white">
                        {i + 1} Guest{i > 0 ? "s" : ""}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="mt-9 flex items-baseline justify-between border-t border-white/12 pt-7">
                <span className="text-[10px] uppercase tracking-[0.22em] text-cream/45">
                  Per Night
                </span>
                <span className="font-display text-3xl font-light text-gold">
                  Rs. {room.pricePerNight || room.price}
                </span>
              </div>

              <Button type="submit" disabled={submitting} className="mt-8 w-full">
                {submitting ? "Confirming..." : "Confirm Reservation"}
              </Button>
            </form>
          </aside>
        )}
      </div>
    </div>
  );
}
