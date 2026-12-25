import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { HiArrowNarrowRight } from "react-icons/hi";
import { IoBedOutline, IoPeopleOutline } from "react-icons/io5";
import { BiArea } from "react-icons/bi";
import PageHero from "../../components/public/PageHero";
import RoomCard from "../../components/public/RoomCard";
import Button from "../../components/common/Button";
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

export default function RoomDetail() {
  const { id } = useParams();
  const [room, setRoom] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      axios.get(`${API_BASE_URL}/api/rooms/public/${id}`),
      axios.get(`${API_BASE_URL}/api/rooms/public`),
    ])
      .then(([detailRes, listRes]) => {
        const mapped = mapRoom(detailRes.data.room);
        setRoom(mapped);
        const others = (listRes.data.rooms || [])
          .filter((r) => r._id !== id)
          .slice(0, 3)
          .map(mapRoom);
        setRelated(others);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-cream">
        <p className="text-sm text-stone">Loading room details...</p>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-cream">
        <div className="text-center">
          <h2 className="font-display text-3xl text-ink">Room Not Found</h2>
          <Link to="/rooms" className="mt-4 inline-block text-sm text-gold-dark hover:text-ink">Browse all rooms</Link>
        </div>
      </div>
    );
  }

  const specs = [
    { icon: BiArea, label: "Room Size", value: `${room.size} sq.ft` },
    { icon: IoPeopleOutline, label: "Occupancy", value: `${room.capacity} Guests` },
    { icon: IoBedOutline, label: "Bedding", value: room.bed },
  ];

  return (
    <div>
      <PageHero title={room.type} crumbs={["Rooms", room.type]} image={room.image} />

      <section className="bg-cream py-28">
        <div className="container-x grid grid-cols-1 gap-16 lg:grid-cols-3 lg:gap-20">
          {/* MAIN */}
          <div className="lg:col-span-2">
            <div className="aspect-[16/10] overflow-hidden">
              <img src={room.image} alt={room.type} className="h-full w-full object-cover" />
            </div>

            <div className="mt-12 flex flex-wrap items-end justify-between gap-6 border-b border-line pb-10">
              <div>
                <span className="text-[10px] uppercase tracking-[0.28em] text-gold-dark">
                  Room {room.number} · Floor {room.floor}
                </span>
                <h2 className="mt-3 font-display text-4xl font-light text-ink">{room.type}</h2>
              </div>
              <p className="font-display text-4xl font-light text-gold-dark">
                Rs. {room.price}
                <span className="ml-1 text-xs font-normal tracking-wide text-stone-light">
                  / night
                </span>
              </p>
            </div>

            <div className="mt-12 grid grid-cols-3 gap-px bg-line">
              {specs.map((s) => (
                <div key={s.label} className="bg-cream px-4 py-9 text-center">
                  <s.icon className="mx-auto text-2xl text-gold" />
                  <p className="mt-4 text-[9px] uppercase tracking-[0.24em] text-stone-light">
                    {s.label}
                  </p>
                  <p className="mt-2 font-display text-lg font-light text-ink">{s.value}</p>
                </div>
              ))}
            </div>

            <div className="mt-16">
              <h3 className="font-display text-2xl font-light text-ink">The Room</h3>
              <span className="mt-4 block h-px w-12 bg-gold/40" />
              <p className="mt-7 text-[15px] leading-loose text-stone">{room.description}</p>
            </div>

            <div className="mt-14">
              <h3 className="font-display text-2xl font-light text-ink">Amenities</h3>
              <span className="mt-4 block h-px w-12 bg-gold/40" />
              <div className="mt-8 grid grid-cols-1 gap-x-10 sm:grid-cols-2">
                {room.amenities.map((a) => (
                  <span
                    key={a}
                    className="flex items-center gap-4 border-b border-line py-4 text-[14px] text-stone"
                  >
                    <span className="h-1 w-1 shrink-0 bg-gold" />
                    {a}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-16 grid grid-cols-2 gap-4">
              <div className="aspect-[4/3] overflow-hidden">
                <img src={img.bathroom} alt="Bathroom" className="h-full w-full object-cover" />
              </div>
              <div className="aspect-[4/3] overflow-hidden">
                <img src={img.lobby} alt="Lobby" className="h-full w-full object-cover" />
              </div>
            </div>
          </div>

          {/* BOOKING PANEL */}
          <aside>
            <div className="sticky top-28 border border-line bg-onyx p-10 text-cream">
              <span className="eyebrow eyebrow-center eyebrow-light">Reservation</span>
              <h3 className="mt-5 font-display text-2xl font-light">Book This Room</h3>
              <p className="mt-2 text-[12px] text-cream/40">
                Sign in to confirm your reservation
              </p>

              <div className="mt-10 space-y-7">
                {[
                  { label: "Arrival", type: "date" },
                  { label: "Departure", type: "date" },
                ].map((f) => (
                  <label key={f.label} className="block">
                    <span className="text-[9px] uppercase tracking-[0.26em] text-gold">
                      {f.label}
                    </span>
                    <input
                      type={f.type}
                      disabled
                      className="mt-2.5 w-full border-b border-white/20 bg-transparent pb-2.5 text-sm text-cream/70 focus:outline-none"
                    />
                  </label>
                ))}
                <label className="block">
                  <span className="text-[9px] uppercase tracking-[0.26em] text-gold">Guests</span>
                  <input
                    disabled
                    defaultValue={`${room.capacity} Guests`}
                    className="mt-2.5 w-full border-b border-white/20 bg-transparent pb-2.5 text-sm text-cream/70 focus:outline-none"
                  />
                </label>
              </div>

              <div className="mt-10 flex items-baseline justify-between border-t border-white/12 pt-7">
                <span className="text-[10px] uppercase tracking-[0.22em] text-cream/45">
                  Per Night
                </span>
                <span className="font-display text-3xl font-light text-gold">Rs. {room.price}</span>
              </div>

              <Button as={Link} to="/login" className="mt-8 w-full">
                Login to Book
                <HiArrowNarrowRight className="transition-transform duration-500 group-hover:translate-x-1" />
              </Button>
            </div>
          </aside>
        </div>

        {/* RELATED */}
        <div className="container-x mt-32 border-t border-line pt-20">
          <h3 className="font-display text-3xl font-light text-ink">You May Also Like</h3>
          <div className="mt-14 grid grid-cols-1 gap-x-10 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => (
              <RoomCard key={r.id} room={r} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
