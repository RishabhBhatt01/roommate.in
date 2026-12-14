import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../lib/api";
import { AMENITIES, FURNISHING, GENDER, ROOM_TYPES, dateLabel, errMsg, rupees } from "../lib/format";

const Fact = ({ label, value }) =>
  value ? (
    <div className="rounded-2xl bg-white/5 p-4">
      <dt className="text-xs uppercase tracking-wide text-paper/50">{label}</dt>
      <dd className="mt-1 font-semibold">{value}</dd>
    </div>
  ) : null;

export default function RoomDetail() {
  const { id } = useParams();
  const [room, setRoom] = useState(null);
  const [error, setError] = useState("");
  const [shot, setShot] = useState(0);

  useEffect(() => {
    let live = true;
    setRoom(null);
    setError("");
    api
      .get(`/rooms/${id}`)
      .then((r) => live && setRoom(r.data))
      .catch((e) => live && setError(errMsg(e, "Could not load this room.")));
    return () => { live = false; };
  }, [id]);

  if (error) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-16 text-center">
        <p role="alert" className="rounded-2xl bg-white/5 p-8 text-paper/80">{error}</p>
        <Link to="/home" className="btn-glow mt-6">Back to search</Link>
      </main>
    );
  }
  if (!room) return <main className="mx-auto max-w-5xl px-5 py-16 text-paper/60">Loading…</main>;

  const photos = room.photos || [];
  const place = [room.landmark, room.city, room.district, room.state, room.pinCode].filter(Boolean).join(", ");
  const phone = room.owner?.phone;

  return (
    <main className="mx-auto max-w-5xl px-5 py-8">
      <Link to="/home" className="text-sm text-paper/60 hover:text-paper">← Back to search</Link>

      <div className="mt-4 grid gap-8 lg:grid-cols-[3fr_2fr]">
        <section aria-label="Photos">
          <div className="aspect-[4/3] overflow-hidden rounded-3xl bg-dusk">
            {photos[shot] ? (
              <img src={photos[shot].url} alt={`${ROOM_TYPES[room.roomType]}, photo ${shot + 1}`} className="h-full w-full object-cover" />
            ) : (
              <div className="grid h-full place-items-center text-paper/40">No photos</div>
            )}
          </div>
          {photos.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {photos.map((p, i) => (
                <button key={p._id || p.url} type="button" onClick={() => setShot(i)} aria-label={`Show photo ${i + 1}`}
                  aria-pressed={shot === i}
                  className={`h-16 w-20 shrink-0 overflow-hidden rounded-xl ring-2 ${shot === i ? "ring-glow" : "ring-transparent"}`}>
                  <img src={p.url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </section>

        <section>
          <p className="text-sm font-semibold text-mint">{ROOM_TYPES[room.roomType]}</p>
          <h1 className="mt-1 text-4xl font-extrabold text-glow">
            {rupees(room.rent)}<span className="text-base font-normal text-paper/50"> / month</span>
          </h1>
          <p className="mt-2 text-paper/70">{place}</p>
          {room.status !== "live" && (
            <p className="mt-3 inline-block rounded-full bg-white/10 px-3 py-1 text-sm">
              {room.status === "draft" ? "Draft: only you can see this" : "Hidden: only you can see this"}
            </p>
          )}

          <dl className="mt-6 grid grid-cols-2 gap-3">
            <Fact label="Deposit" value={rupees(room.deposit)} />
            <Fact label="Furnishing" value={FURNISHING[room.furnishing]} />
            <Fact label="Suitable for" value={GENDER[room.genderPreference]} />
            <Fact label="Available from" value={room.availableFrom && dateLabel(room.availableFrom)} />
          </dl>

          {room.amenities?.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="Amenities">
              {room.amenities.map((a) => (
                <li key={a} className="rounded-full bg-mint/15 px-3 py-1 text-sm text-mint">{AMENITIES[a] || a}</li>
              ))}
            </ul>
          )}

          {room.description && <p className="mt-5 whitespace-pre-line text-paper/80">{room.description}</p>}

          <div className="mt-8 rounded-3xl border border-white/10 bg-dusk/70 p-6">
            {room.isMine ? (
              <>
                <p className="font-semibold">This is your listing</p>
                <Link to={`/listing/${room._id}/edit`} className="btn-glow mt-4">Edit listing and photos</Link>
              </>
            ) : (
              <>
                <p className="text-sm text-paper/60">Listed by</p>
                <p className="text-xl font-bold">{room.owner?.name || "Owner"}</p>
                {phone ? (
                  <div className="mt-4 flex flex-wrap gap-2">
                    <a href={`tel:+91${phone}`} className="btn-glow">Call +91 {phone}</a>
                    <a href={`https://wa.me/91${phone}`} target="_blank" rel="noreferrer"
                      className="btn-ghost border border-white/20">WhatsApp</a>
                  </div>
                ) : (
                  <p className="mt-3 text-paper/60">The owner has not shared a phone number.</p>
                )}
              </>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
