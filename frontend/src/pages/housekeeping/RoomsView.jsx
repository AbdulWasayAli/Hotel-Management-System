import { useEffect, useState } from "react";
import axios from "axios";
import PageHeader from "../../components/dashboard/PageHeader";
import RoomStatusGrid from "../../components/dashboard/RoomStatusGrid";
import { API_BASE_URL } from "../../config/api.js";

export default function RoomsView() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // =====================================================
  // FETCH ROOMS FROM BACKEND API
  // =====================================================
  const fetchRooms = async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await axios.get(`${API_BASE_URL}/api/rooms`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      const result = res.data;

      let fetchedRooms = [];
      if (Array.isArray(result)) {
        fetchedRooms = result;
      } else if (Array.isArray(result.rooms)) {
        fetchedRooms = result.rooms;
      } else if (Array.isArray(result.data)) {
        fetchedRooms = result.data;
      }

      setRooms(fetchedRooms);
    } catch (err) {
      console.error("Fetch Rooms Error:", err);
      setError(err.response?.data?.message || err.message || "Something went wrong while loading rooms.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  // =====================================================
  // LOADING STATE
  // =====================================================
  if (loading) {
    return (
      <div>
        <PageHeader
          title="Room Status"
          subtitle="Current cleaning status of every room"
        />
        <div className="flex min-h-[300px] items-center justify-center text-sm text-stone">
          Loading rooms inventory...
        </div>
      </div>
    );
  }

  // =====================================================
  // ERROR STATE
  // =====================================================
  if (error) {
    return (
      <div>
        <PageHeader
          title="Room Status"
          subtitle="Current cleaning status of every room"
        />
        <div className="flex min-h-[300px] flex-col items-center justify-center text-sm text-rose-600 gap-2">
          <p>{error}</p>
          <button
            onClick={fetchRooms}
            className="px-4 py-2 bg-stone-900 text-white rounded-lg text-xs hover:bg-stone-800 transition"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // =====================================================
  // RENDER UI
  // =====================================================
  return (
    <div>
      <PageHeader
        title="Room Status"
        subtitle="Current cleaning status of every room"
      />

      {rooms.length === 0 ? (
        <div className="flex min-h-[250px] items-center justify-center text-sm text-stone">
          No rooms found in the inventory. Please add rooms from the admin panel.
        </div>
      ) : (
        <RoomStatusGrid rooms={rooms} showPrice={false} />
      )}
    </div>
  );
} 