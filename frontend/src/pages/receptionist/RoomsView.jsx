import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import PageHeader from "../../components/dashboard/PageHeader";
import RoomStatusGrid from "../../components/dashboard/RoomStatusGrid";
import axios from "axios";
import { API_BASE_URL } from "../../config/api.js";

export default function RoomsView() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const navigate = useNavigate();

  const fetchRooms = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login", { replace: true });
        return;
      }

      const res = await axios.get(`${API_BASE_URL}/api/rooms`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });

      const result = res.data;

      let data = [];
      if (Array.isArray(result)) {
        data = result;
      } else if (Array.isArray(result.rooms)) {
        data = result.rooms;
      } else if (Array.isArray(result.data)) {
        data = result.data;
      }

      setRooms(data);
    } catch (err) {
      console.error("FETCH ROOMS ERROR:", err);

      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login", { replace: true });
        return;
      }

      setError(err.message);
      setRooms([]);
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
    fetchRooms();
  }, [navigate]);

  if (loading) {
    return (
      <div>
        <PageHeader title="Room Availability" subtitle="Live room status across the property" />
        <div className="flex min-h-[300px] items-center justify-center text-sm text-stone">
          Loading room statuses...
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Room Availability" subtitle="Live room status across the property" />
      
      {error && (
        <div className="mb-6 rounded-lg bg-red-50 p-4 text-sm text-red-700 border border-red-200">
          {error}
        </div>
      )}

      <RoomStatusGrid rooms={rooms} />
    </div>
  );
}
