import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../lib/api";
import { ROOM_TYPES, errMsg, rupees } from "../lib/format";

const STATUS = {
  draft: ["Draft", "bg-white/10 text-paper/80"],
  live: ["Live", "bg-mint/20 text-mint"],
  hidden: ["Hidden", "bg-glow/20 text-glow"],
};

export default function MyListings() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  useEffect(() => {
    let live = true;
    api
      .get("/my-listings")
      .then((r) => live && setItems(r.data.listings))
      .catch((e) => live && setError(errMsg(e, "Could not load your listings.")));
    return () => { live = false; };
  }, []);

  const setStatus = (id, status) =>
    setItems((list) => list.map((l) => (l._id === id ? { ...l, status } : l)));

  const act = async (id, action) => {
    setError("");
    setBusyId(id);
    try {
      if (action === "delete") {
        if (!window.confirm("Delete this listing and its photos? This cannot be undone.")) return;
        await api.delete(`/listings/${id}`);
        setItems((list) => list.filter((l) => l._id !== id));
      } else {
        const { data } = await api.post(`/listings/${id}/${action}`);
        setStatus(id, data.status);
      }
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setBusyId("");
    }
  };

  return (
    <main className="mx-auto max-w-4xl px-5 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="animate-rise text-4xl font-extrabold tracking-tight">My listings</h1>
        <Link to="/listing/new" className="btn-glow">Add a room</Link>
      </div>

      {error && <p role="alert" className="mt-6 rounded-lg bg-red-500/15 px-3 py-2 text-sm text-red-200">{error}</p>}
      {!items && !error && <p className="mt-8 text-paper/60">Loading…</p>}

      {items?.length === 0 && (
        <p className="mt-8 rounded-2xl bg-white/5 p-8 text-center text-paper/70">
          You have not listed a room yet. Tap “Add a room” to start.
        </p>
      )}

      <ul className="mt-8 space-y-4">
        {items?.map((l) => {
          const [label, cls] = STATUS[l.status] || STATUS.draft;
          const busy = busyId === l._id;
          return (
            <li key={l._id} className="flex flex-wrap gap-4 rounded-3xl border border-white/10 bg-dusk/60 p-4">
              <div className="h-24 w-32 shrink-0 overflow-hidden rounded-2xl bg-ink/60">
                {l.photos?.[0] ? (
                  <img src={l.photos[0].url} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="grid h-full place-items-center text-xs text-paper/40">No photo</div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-3 py-0.5 text-xs font-semibold ${cls}`}>{label}</span>
                  <span className="text-sm text-paper/60">{ROOM_TYPES[l.roomType]}</span>
                </div>
                <p className="mt-1 text-xl font-extrabold text-glow">{rupees(l.rent)}</p>
                <p className="truncate text-paper/70">{[l.landmark, l.city, l.state].filter(Boolean).join(", ")}</p>
                <p className="text-sm text-paper/50">{l.photos?.length || 0} photos</p>
              </div>
              <div className="flex w-full flex-wrap gap-2 sm:w-auto sm:flex-col sm:items-stretch">
                {l.status === "live" ? (
                  <>
                    <Link to={`/room/${l._id}`} className="btn-ghost border border-white/20 text-sm">View</Link>
                    <button className="btn-ghost border border-white/20 text-sm" disabled={busy} onClick={() => act(l._id, "hide")}>Hide</button>
                  </>
                ) : (
                  <button className="btn-glow py-1.5 text-sm" disabled={busy} onClick={() => act(l._id, "publish")}>Publish</button>
                )}
                <Link to={`/listing/${l._id}/edit`} className="btn-ghost border border-white/20 text-sm">Edit</Link>
                <button className="btn-ghost text-sm text-red-300" disabled={busy} onClick={() => act(l._id, "delete")}>Delete</button>
              </div>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
