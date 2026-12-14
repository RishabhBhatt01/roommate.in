import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "../lib/api";
import { ROOM_TYPES, FURNISHING, errMsg } from "../lib/format";
import RoomCard from "./RoomCard";
import LocationSearch from "./LocationSearch";

const RANGES = [5, 10, 25, 50, 100];
const FILTER_KEYS = ["roomType", "furnishing", "gender", "minRent", "maxRent"];

// Find Rooms. Everything searched lives in the URL, so refresh and back keep it:
// /home?q=Noida&roomType=pg&minRent=5000   or   /home?lat=..&lng=..&range=25
export default function Home() {
  const navigate = useNavigate();
  const [sp, setSp] = useSearchParams();
  const key = sp.toString();

  const applied = {
    q: sp.get("q") || "",
    lat: sp.get("lat") || "",
    lng: sp.get("lng") || "",
    range: Number(sp.get("range")) || 25,
    filters: Object.fromEntries(FILTER_KEYS.map((k) => [k, sp.get(k) || ""])),
  };
  const geo = applied.lat && applied.lng ? { lat: applied.lat, lng: applied.lng } : null;
  const hasFilters = FILTER_KEYS.some((k) => applied.filters[k] !== "");

  const [text, setText] = useState(applied.q);
  const [minRent, setMinRent] = useState(applied.filters.minRent);
  const [maxRent, setMaxRent] = useState(applied.filters.maxRent);
  const [range, setRange] = useState(applied.range);
  const [page, setPage] = useState(1);
  const [rooms, setRooms] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [geoMsg, setGeoMsg] = useState("");
  const [locating, setLocating] = useState(false);
  const lastKey = useRef(key);

  // Keep the inputs in step with the URL (back button, links, clear).
  useEffect(() => {
    setText(applied.q);
    setMinRent(applied.filters.minRent);
    setMaxRent(applied.filters.maxRent);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  // Write a change into the URL. Anything not given keeps its current value.
  const apply = (patch = {}) => {
    const next = {
      q: applied.q, lat: applied.lat, lng: applied.lng, range,
      ...applied.filters,
      ...patch,
    };
    const out = new URLSearchParams();
    for (const [k, v] of Object.entries(next)) {
      if (v === "" || v == null) continue;
      if (k === "range" && !(next.lat && next.lng)) continue;
      if ((k === "lat" || k === "lng") && !(next.lat && next.lng)) continue;
      out.set(k, String(v));
    }
    setGeoMsg("");
    setSp(out);
  };

  // Load rooms whenever the URL (or the page of results) changes.
  useEffect(() => {
    let p = page;
    if (lastKey.current !== key) {
      lastKey.current = key;
      if (page !== 1) {
        setPage(1);
        return;
      }
      p = 1;
    }
    // Coming from "Near Me" on the landing page: wait for the position.
    if (sp.get("near") && !geo) {
      setLoading(true);
      return;
    }

    let live = true;
    const query = { page: p, limit: 12 };
    if (geo) {
      query.lat = geo.lat;
      query.lng = geo.lng;
      query.range = applied.range;
    } else if (/^\d{6}$/.test(applied.q)) query.pincode = applied.q;
    else if (applied.q) query.city = applied.q;
    for (const [k, v] of Object.entries(applied.filters)) if (v !== "") query[k] = v;

    setLoading(true);
    setError("");
    api
      .get("/rooms/search", { params: query })
      .then((r) => {
        if (!live) return;
        setRooms((old) => (p === 1 ? r.data.rooms : [...old, ...r.data.rooms]));
        setTotal(r.data.total);
      })
      .catch((e) => live && setError(errMsg(e, "Could not load rooms.")))
      .finally(() => live && setLoading(false));
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, page]);

  // Only runs after the person taps Near Me (never on page load by itself).
  const nearMe = () => {
    setGeoMsg("");
    const fail = (msg) => {
      if (sp.get("near")) apply({});
      setGeoMsg(msg);
    };
    if (!navigator.geolocation) return fail("Your browser cannot share a location. Type a place instead.");
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        apply({ q: "", lat: pos.coords.latitude.toFixed(4), lng: pos.coords.longitude.toFixed(4), range });
      },
      () => {
        setLocating(false);
        fail("Could not get your location. Allow location access in your browser, or type a place instead.");
      },
      { timeout: 10000 }
    );
  };

  // Arriving from the landing page's Near Me button.
  useEffect(() => {
    if (sp.get("near") && !geo) nearMe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const searchPlace = (value) => apply({ q: value.trim(), lat: "", lng: "" });
  const setFilter = (k) => (e) => apply({ [k]: e.target.value });
  const hasMore = rooms.length < total;

  return (
    <main className="mx-auto max-w-6xl px-5 py-10">
      <h1 className="animate-rise text-4xl font-extrabold tracking-tight">Find a room</h1>
      <p className="mt-2 text-paper/65">Search by city, locality or landmark, then narrow it down with filters.</p>

      <form
        onSubmit={(e) => { e.preventDefault(); searchPlace(text); }}
        className="mt-6 flex flex-col gap-3 sm:flex-row"
      >
        <LocationSearch className="flex-1" value={text} onChange={setText} onSubmit={searchPlace}>
          <button className="btn-glow rounded-xl">Search</button>
        </LocationSearch>
        <button
          type="button"
          onClick={nearMe}
          disabled={locating}
          className="inline-flex items-center justify-center rounded-2xl border-2 border-forest/20 px-5 py-3.5 font-semibold text-forest transition hover:border-forest hover:bg-forest hover:text-ivory disabled:opacity-60"
        >
          {locating ? "Locating…" : "Near Me"}
        </button>
      </form>

      <form
        onSubmit={(e) => { e.preventDefault(); apply({ minRent, maxRent }); }}
        className="mt-3"
      >
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          <select className="field" value={applied.filters.roomType} onChange={setFilter("roomType")} aria-label="Room type">
            <option value="">Any type</option>
            {Object.entries(ROOM_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <select className="field" value={applied.filters.furnishing} onChange={setFilter("furnishing")} aria-label="Furnishing">
            <option value="">Any furnishing</option>
            {Object.entries(FURNISHING).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <select className="field" value={applied.filters.gender} onChange={setFilter("gender")} aria-label="Gender">
            <option value="">Anyone</option>
            <option value="male">For men</option>
            <option value="female">For women</option>
          </select>
          <input className="field" inputMode="numeric" placeholder="Min rent" aria-label="Minimum monthly rent"
            value={minRent} onChange={(e) => setMinRent(e.target.value.replace(/\D/g, ""))}
            onBlur={() => minRent !== applied.filters.minRent && apply({ minRent, maxRent })} />
          <input className="field" inputMode="numeric" placeholder="Max rent" aria-label="Maximum monthly rent"
            value={maxRent} onChange={(e) => setMaxRent(e.target.value.replace(/\D/g, ""))}
            onBlur={() => maxRent !== applied.filters.maxRent && apply({ minRent, maxRent })} />
          <select
            className="field"
            value={range}
            onChange={(e) => {
              const v = Number(e.target.value);
              setRange(v);
              if (geo) apply({ range: v });
            }}
            aria-label="Distance for Near Me"
          >
            {RANGES.map((km) => <option key={km} value={km}>Near me: {km} km</option>)}
          </select>
        </div>
        {hasFilters && (
          <button
            type="button"
            className="mt-3 text-sm font-semibold text-glow underline"
            onClick={() => apply({ roomType: "", furnishing: "", gender: "", minRent: "", maxRent: "" })}
          >
            Clear filters
          </button>
        )}
      </form>

      {geo && (
        <p className="mt-4 text-sm font-medium text-mint">
          Showing rooms within {applied.range} km of your location, nearest first.
        </p>
      )}
      {geoMsg && <p role="alert" className="mt-4 rounded-2xl bg-white/5 p-4 text-paper/80">{geoMsg}</p>}
      {error && <p role="alert" className="mt-6 rounded-2xl bg-white/5 p-6 text-paper/80">{error}</p>}

      {!loading && !error && total > 0 && (
        <p className="mt-6 text-sm text-paper/60">
          {total} {total === 1 ? "room" : "rooms"} found{applied.q && !geo ? ` for “${applied.q}”` : ""}
        </p>
      )}

      <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {rooms.map((r, i) => (
          <RoomCard key={r._id} room={r} index={i} onOpen={(room) => navigate(`/room/${room._id}`)} />
        ))}
        {loading && page === 1 &&
          Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="h-72 animate-[shimmer_1.4s_linear_infinite] rounded-3xl bg-[linear-gradient(90deg,#e9e1d3_25%,#f5efe4_50%,#e9e1d3_75%)] bg-[length:200%_100%]" />
          ))}
      </div>

      {!loading && !error && rooms.length === 0 && (
        <p className="mt-10 animate-rise rounded-2xl bg-white/5 p-8 text-center text-paper/70">
          No rooms found. Try another place, a wider distance or fewer filters.
        </p>
      )}

      {hasMore && !error && (
        <div className="mt-8 text-center">
          <button className="btn-ghost border border-white/20" disabled={loading} onClick={() => setPage((p) => p + 1)}>
            {loading ? "Loading…" : `Show more (${total - rooms.length} left)`}
          </button>
        </div>
      )}
    </main>
  );
}