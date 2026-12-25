import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import RoomCard from "../../components/public/RoomCard";
import Button from "../../components/common/Button";
import { img } from "../../data/images";
import { MdOutlineRoomService, MdOutlineLocalParking, MdPool, MdRestaurant } from "react-icons/md";
import { TbWifi, TbToolsKitchen2 } from "react-icons/tb";
import { IoKeyOutline } from "react-icons/io5";
import { FaStar, FaQuoteLeft } from "react-icons/fa";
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

const facilities = [
  { icon: <TbWifi className="text-3xl text-gold" />, title: "Free Wi-Fi", desc: "High-speed internet throughout the hotel" },
  { icon: <MdOutlineRoomService className="text-3xl text-gold" />, title: "24/7 Room Service", desc: "Enjoy meals delivered to your room anytime" },
  { icon: <MdPool className="text-3xl text-gold" />, title: "Swimming Pool", desc: "Relax and unwind at our outdoor pool" },
  { icon: <MdRestaurant className="text-3xl text-gold" />, title: "Restaurant", desc: "Fine dining with local and international cuisine" },
  { icon: <MdOutlineLocalParking className="text-3xl text-gold" />, title: "Free Parking", desc: "Complimentary parking for all guests" },
  { icon: <IoKeyOutline className="text-3xl text-gold" />, title: "Secure Access", desc: "Key card entry for safety and convenience" },
];

export default function Home() {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState([]);
  const [testimonials, setTestimonials] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    const user = localStorage.getItem("user") || sessionStorage.getItem("user");
    if (!token || !user) return;
    try {
      const paths = { admin: "/admin", manager: "/admin", receptionist: "/receptionist", housekeeping: "/housekeeping", maintenance: "/maintenance", guest: "/guest" };
      const path = paths[JSON.parse(user).role];
      if (path) navigate(path, { replace: true });
    } catch {}
  }, [navigate]);

  useEffect(() => {
    axios.get(`${API_BASE_URL}/api/rooms/public`)
      .then((res) => {
        const available = (res.data.rooms || []).filter(r => r.status === "Available");
        setRooms(available.slice(0, 3).map(mapRoom));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    axios.get(`${API_BASE_URL}/api/feedback/public`)
      .then((res) => setTestimonials(res.data.slice(0, 3)))
      .catch(() => {});
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="relative flex min-h-[680px] items-center overflow-hidden bg-onyx">
        <video autoPlay muted loop playsInline className="absolute inset-0 h-full w-full object-cover">
          <source src="/hotel-hero.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-transparent to-transparent" />
        <div className="container-x relative z-10 pt-20">
          <div className="max-w-xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">LuxuryStay Hospitality</p>
            <h1 className="mt-5 font-display text-5xl leading-tight text-cream sm:text-6xl">Comfortable stays, simply managed.</h1>
            <p className="mt-6 max-w-lg text-[15px] leading-7 text-cream/75">Book a room, manage your stay, and request hotel services from one simple place.</p>
            <div className="mt-9 flex flex-wrap gap-4">
              <Button as={Link} to="/rooms">View Rooms</Button>
              <Link to="/login" className="border border-cream/50 px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-cream transition hover:bg-cream hover:text-onyx">Login</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-onyx py-16">
        <div className="container-x grid grid-cols-2 gap-8 md:grid-cols-4">
          {[
            { num: "200+", label: "Luxury Rooms" },
            { num: "15K+", label: "Happy Guests" },
            { num: "10+", label: "Years Experience" },
            { num: "50+", label: "Expert Staff" },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <p className="font-display text-4xl text-gold">{s.num}</p>
              <p className="mt-2 text-[13px] uppercase tracking-wider text-cream/60">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* About */}
      <section className="bg-cream py-20">
        <div className="container-x grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-dark">About LuxuryStay</p>
            <h2 className="mt-4 font-display text-4xl text-ink">Everything you need for a smooth stay.</h2>
          </div>
          <p className="text-[15px] leading-8 text-stone">LuxuryStay is a modern hotel management platform for guests and staff. Guests can book rooms and request services, while hotel teams can manage reservations, rooms and daily operations.</p>
        </div>
      </section>

      {/* Facilities */}
      <section className="bg-surface py-20">
        <div className="container-x">
          <div className="text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-dark">Our Services</p>
            <h2 className="mt-3 font-display text-4xl text-ink">Hotel Facilities</h2>
          </div>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {facilities.map((f) => (
              <div key={f.title} className="rounded-lg border border-stone/10 bg-white p-8 text-center shadow-sm transition hover:shadow-md">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gold/10">{f.icon}</div>
                <h3 className="mt-5 font-display text-xl text-ink">{f.title}</h3>
                <p className="mt-3 text-[14px] leading-6 text-stone">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Rooms */}
      <section className="bg-cream py-20">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-dark">Accommodation</p>
              <h2 className="mt-3 font-display text-4xl text-ink">Featured rooms</h2>
            </div>
            <Link to="/rooms" className="text-[12px] font-semibold text-gold-dark hover:text-ink">View all rooms →</Link>
          </div>
          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {rooms.slice(0, 3).map((room) => <RoomCard key={room.id} room={room} />)}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      {testimonials.length > 0 && (
        <section className="bg-surface py-20">
          <div className="container-x">
            <div className="text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-dark">Testimonials</p>
              <h2 className="mt-3 font-display text-4xl text-ink">What Our Guests Say</h2>
            </div>
            <div className="mt-12 grid gap-8 md:grid-cols-3">
              {testimonials.map((t) => (
                <div key={t._id} className="rounded-lg border border-stone/10 bg-white p-8 shadow-sm">
                  <FaQuoteLeft className="text-gold/30 text-3xl" />
                  <p className="mt-4 text-[14px] leading-7 text-stone">{t.text}</p>
                  <div className="mt-5 flex gap-1">
                    {[...Array(t.rating)].map((_, i) => <FaStar key={i} className="text-gold" />)}
                  </div>
                  <div className="mt-4 border-t border-stone/10 pt-4">
                    <p className="font-display text-lg text-ink">{t.name}</p>
                    <p className="text-[12px] text-stone">{t.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="relative overflow-hidden bg-onyx py-20">
        <div className="absolute inset-0 bg-[url('/hotel-hero.mp4')] bg-cover bg-center opacity-20" />
        <div className="container-x relative z-10 text-center">
          <h2 className="font-display text-4xl text-cream">Ready to Experience Luxury?</h2>
          <p className="mt-4 text-[15px] text-cream/70">Book your stay today and enjoy world-class hospitality.</p>
          <div className="mt-8 flex justify-center gap-4">
            <Button as={Link} to="/rooms">Book Now</Button>
            <Link to="/contact" className="border border-cream/50 px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-cream transition hover:bg-cream hover:text-onyx">Contact Us</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
