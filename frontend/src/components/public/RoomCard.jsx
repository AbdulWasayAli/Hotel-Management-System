import { Link } from "react-router-dom";

export default function RoomCard({ room }) {
  return (
    <Link to={`/rooms/${room.id}`} className="group block">
      <div className="aspect-[4/3] overflow-hidden bg-sand">
        <img src={room.image} alt={room.type} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
      </div>
      <div className="pt-5">
        <div className="flex items-start justify-between gap-4"><div><span className="text-[10px] uppercase tracking-[0.18em] text-stone-light">Room {room.number}</span><h3 className="mt-1 font-display text-2xl text-ink group-hover:text-gold-dark">{room.type}</h3></div><span className="font-semibold text-gold-dark">Rs. {room.price}<small className="font-normal text-stone-light">/night</small></span></div>
        <p className="mt-3 text-xs text-stone">{room.capacity} guests · {room.bed}</p>
      </div>
    </Link>
  );
}
