import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../lib/api";
import { useAuth } from "../context/authContext";

const RANGES = [5, 10, 25, 50, 100];
const rupees = (v) => (Number.isFinite(Number(v)) ? `₹${Number(v).toLocaleString("en-IN")}` : v);

export default function Home() {
  const { user } = useAuth();
  const [range, setRange] = useState(25);
  const [rooms, setRooms] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let live = true;
    setRooms(null);
    setError("");
    api
      .get("/nearby-rooms", { params: { range } })
      .then((r) => live && setRooms(r.data.rooms))
      .catch((e) => live && setError(e.response?.data?.error || "Could not load rooms."));
    return () => { live = false; };
  }, [range]);

  const ownerLink = user?.isCreatedRoom ? "/owner-dashboard" : "/owner";

  return (
    <main className="mx-auto max-w-6xl px-5 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="animate-rise text-4xl font-extrabold tracking-tight">Rooms near you</h1>
        <div className="flex items-center gap-2">
          <Link to="/user-image" className="btn-ghost text-sm">Profile photo</Link>
          {user?.role === "owner" && <Link to={ownerLink} className="btn-ghost border border-white/20 text-sm">Owner tools</Link>}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Distance">
        {RANGES.map((km) => (
          <button key={km} onClick={() => setRange(km)} aria-pressed={range === km}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-mint ${
              range === km ? "bg-glow text-ink" : "bg-white/10 text-paper/80 hover:bg-white/20"}`}>
            {km} km
          </button>
        ))}
      </div>

      {error && (
        <p role="alert" className="mt-8 rounded-2xl bg-white/5 p-6 text-paper/80">
          {error}{" "}
          {/coordinates/i.test(error) && <Link to="/user-address" className="font-semibold text-glow underline">Set your location</Link>}
        </p>
      )}

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {!rooms && !error &&
          Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="h-64 animate-[shimmer_1.4s_linear_infinite] rounded-3xl bg-[linear-gradient(90deg,#1e2247_25%,#272c5a_50%,#1e2247_75%)] bg-[length:200%_100%]" />
          ))}

        {rooms?.map((r, i) => (
          <article key={r._id}
            className="group animate-rise overflow-hidden rounded-3xl border border-white/10 bg-dusk/60 transition duration-300 hover:-translate-y-1 hover:border-glow/50"
            style={{ animationDelay: `${i * 60}ms` }}>
            <div className="grid h-36 place-items-end rounded-t-[5rem] bg-glow px-6 pb-4 text-ink transition duration-300 group-hover:shadow-[0_0_60px_-8px_rgb(255_203_107/0.7)]">
              <p className="text-3xl font-extrabold">{rupees(r.roomPrice)}</p>
            </div>
            <div className="space-y-1 p-5">
              {r.roomSize && <p className="font-semibold">{r.roomSize} BHK</p>}
              <p className="text-paper/70">{r.roomAddress}</p>
              <p className="text-sm text-paper/50">Listed by {r.ownerName}</p>
            </div>
          </article>
        ))}
      </div>

      {rooms?.length === 0 && (
        <p className="mt-10 animate-rise rounded-2xl bg-white/5 p-8 text-center text-paper/70">
          No rooms within {range} km yet. Try a wider distance.
        </p>
      )}
    </main>
  );
}
