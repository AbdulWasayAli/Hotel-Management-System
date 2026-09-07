import Badge from "../common/Badge";

export default function RoomStatusGrid({ rooms = [], showPrice = true }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {rooms.map((r) => {
        // MongoDB ke fields aur fallback values mapping
        const roomId = r._id || r.id;
        const roomNumber = r.roomNumber || r.number || "N/A";
        const roomType = r.roomType || r.type || "Standard";
        const floorNum = r.floor !== undefined ? r.floor : "-";
        const roomPrice = r.pricePerNight || r.price || 0;
        const roomStatus = r.status || "Available";
        
        // Agar database mein image nahi hai toh ek placeholder ya default image use ho gi
        const roomImage = r.image || "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=600&q=80";

        return (
          <article
            key={roomId}
            className="group border border-line bg-surface transition-colors duration-500 hover:border-gold/40"
          >
            <div className="aspect-[16/10] overflow-hidden bg-sand">
              <img
                src={roomImage}
                alt={roomType}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-[1.2s] group-hover:scale-105"
              />
            </div>

            <div className="px-6 py-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-display text-2xl font-light text-ink">
                    Room {roomNumber}
                  </p>
                  <p className="mt-1 text-[11px] tracking-wide text-stone-light">
                    {roomType}
                  </p>
                </div>
                <Badge>{roomStatus}</Badge>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-line pt-4 text-[11px] text-stone-light">
                <span>Floor {floorNum}</span>
                {showPrice && (
                  <span className="font-display text-base text-gold-dark">
                    Rs. {roomPrice}
                  </span>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}