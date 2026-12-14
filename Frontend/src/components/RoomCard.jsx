import { ROOM_TYPES, rupees } from "../lib/format";

// One room. Used on the public home page and on the search page.
// Public cards only have photo, rent and room type; search cards have more.
export default function RoomCard({ room, index = 0, onOpen }) {
  const place = [room.landmark, room.city].filter(Boolean).join(", ");
  return (
    <button
      type="button"
      onClick={() => onOpen(room)}
      className="group animate-rise overflow-hidden rounded-3xl border border-white/10 bg-dusk/60 text-left transition duration-300 hover:-translate-y-1 hover:border-glow/50 focus-visible:outline-2 focus-visible:outline-mint"
      style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
    >
      <div className="relative aspect-[4/3] bg-dusk">
        {room.photo ? (
          <img src={room.photo} alt={ROOM_TYPES[room.roomType] || "Room"} loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <div className="grid h-full place-items-center text-paper/40">No photo</div>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-ink/80 px-3 py-1 text-xs font-semibold backdrop-blur">
          {ROOM_TYPES[room.roomType] || "Room"}
        </span>
      </div>
      <div className="space-y-1 p-5">
        <p className="text-2xl font-extrabold text-glow">
          {rupees(room.rent)}
          <span className="text-sm font-normal text-paper/50"> / month</span>
        </p>
        {place && <p className="text-paper/80">{place}</p>}
        <div className="flex flex-wrap gap-x-3 text-sm text-paper/50">
          {room.deposit !== undefined && <span>Deposit {rupees(room.deposit)}</span>}
          {room.distanceKm !== undefined && <span>{room.distanceKm} km away</span>}
        </div>
      </div>
    </button>
  );
}
