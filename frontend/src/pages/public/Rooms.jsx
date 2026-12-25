import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import PageHero from "../../components/public/PageHero";
import RoomCard from "../../components/public/RoomCard";
import SectionHeading from "../../components/public/SectionHeading";
import { img } from "../../data/images";
import { API_BASE_URL } from "../../config/api.js";

const FALLBACK_IMAGES = {
  Single: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1200&h=900&q=80",
  Double: "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&h=900&q=80",
  Deluxe: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&h=900&q=80",
  Suite: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1200&h=900&q=80",
};

function mapRoom(r) {
  return {
    id: r._id,
    number: r.roomNumber,
    type: r.roomType,
    price: r.pricePerNight,
    capacity: r.capacity,
    floor: r.floor,
    status: r.status,
    description: r.description || "",
    image: r.image || FALLBACK_IMAGES[r.roomType] || FALLBACK_IMAGES.Single,
    bed: r.bedType || `${r.capacity <= 2 ? "1 King" : "2 King"} Bed`,
    amenities: r.amenities?.length ? r.amenities : ["Free Wi-Fi", "Air Conditioning", "Smart TV"],
    size: r.size || 1500,
  };
}

export default function Rooms() {
  const [allRooms, setAllRooms] = useState([]);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    axios.get(`${API_BASE_URL}/api/rooms/public`)
      .then((res) => setAllRooms((res.data.rooms || []).map(mapRoom)))
      .catch(() => {});
  }, []);

  const roomTypes = useMemo(() => ["All", ...new Set(allRooms.map((r) => r.type))], [allRooms]);

  const filtered = useMemo(
    () => (filter === "All" ? allRooms : allRooms.filter((r) => r.type === filter)),
    [filter, allRooms]
  );

  return (
    <div>
      <PageHero title="Rooms & Suites" crumbs={["Rooms"]} image={img.poolResort} />

      <section className="bg-cream py-28">
        <div className="container-x">
          <SectionHeading
            label="Accommodation"
            title="Find Your Space"
            lede="Six distinct room types, each designed for a different kind of stay."
          />

          <div className="mt-16 flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
            {roomTypes.map((t) => (
              <button
                key={t}
                onClick={() => setFilter(t)}
                className={`link-underline pb-1 text-[11px] uppercase tracking-[0.24em] transition-colors duration-300 ${
                  filter === t
                    ? "border-b border-gold text-gold-dark"
                    : "text-stone-light hover:text-ink"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="mt-20 grid grid-cols-1 gap-x-10 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((room) => (
              <RoomCard key={room.id} room={room} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
