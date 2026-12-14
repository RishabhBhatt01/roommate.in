import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../lib/api";
import { AMENITIES, FURNISHING, GENDER, ROOM_TYPES, errMsg } from "../lib/format";
import { FormError } from "./AuthShell";

const MIN_PHOTOS = 3;
const MAX_PHOTOS = 10;
const MAX_MB = 5;
const STEPS = ["Basics", "Location", "Details", "Photos"];

const today = () => new Date().toISOString().slice(0, 10);

const EMPTY = {
  roomType: "single",
  rent: "",
  deposit: "",
  furnishing: "semi-furnished",
  genderPreference: "any",
  availableFrom: today(),
  city: "",
  district: "",
  state: "",
  pinCode: "",
  landmark: "",
  amenities: [],
  description: "",
};

const Label = ({ id, children }) => (
  <label htmlFor={id} className="mb-1 block text-sm font-semibold">{children}</label>
);

// Used for /listing/new and /listing/:id/edit.
// Steps 1-3 save the details (the first save creates a draft), step 4 adds photos.
export default function ListingForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [listingId, setListingId] = useState(id || "");
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(EMPTY);
  const [photos, setPhotos] = useState([]);
  const [status, setStatus] = useState("draft");
  const [loading, setLoading] = useState(!!id);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Edit mode: load the listing.
  useEffect(() => {
    if (!id) return;
    let live = true;
    api
      .get(`/rooms/${id}`)
      .then(({ data }) => {
        if (!live) return;
        if (!data.isMine) return navigate("/my-listings", { replace: true });
        setForm({
          ...EMPTY,
          ...Object.fromEntries(Object.keys(EMPTY).map((k) => [k, data[k] ?? EMPTY[k]])),
          availableFrom: (data.availableFrom || "").slice(0, 10) || today(),
        });
        setPhotos(data.photos || []);
        setStatus(data.status);
      })
      .catch((e) => live && setError(errMsg(e, "Could not load this listing.")))
      .finally(() => live && setLoading(false));
    return () => { live = false; };
  }, [id, navigate]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const digits = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value.replace(/\D/g, "") }));
  const toggleAmenity = (a) =>
    setForm((f) => ({
      ...f,
      amenities: f.amenities.includes(a) ? f.amenities.filter((x) => x !== a) : [...f.amenities, a],
    }));

  const check = (s) => {
    if (s === 0) {
      if (!(Number(form.rent) > 0)) return "Enter the monthly rent.";
      if (form.deposit === "") return "Enter the deposit (0 if none).";
      if (!form.availableFrom) return "Choose the available-from date.";
    }
    if (s === 1) {
      if (form.city.trim().length < 2) return "Enter the city.";
      if (form.state.trim().length < 2) return "Enter the state.";
      if (!/^\d{6}$/.test(form.pinCode)) return "Pin code must be 6 digits.";
    }
    return "";
  };

  const next = () => {
    const problem = check(step);
    if (problem) return setError(problem);
    setError("");
    setStep(step + 1);
  };

  const body = () => ({
    roomType: form.roomType,
    rent: Number(form.rent),
    deposit: Number(form.deposit),
    furnishing: form.furnishing,
    genderPreference: form.genderPreference,
    availableFrom: form.availableFrom,
    city: form.city.trim(),
    district: form.district.trim(),
    state: form.state.trim(),
    pinCode: form.pinCode,
    landmark: form.landmark.trim(),
    amenities: form.amenities,
    description: form.description.trim(),
  });

  const saveDetails = async () => {
    const problem = check(0) || check(1);
    if (problem) return setError(problem);
    setError("");
    setBusy(true);
    try {
      if (listingId) {
        await api.patch(`/listings/${listingId}`, body());
      } else {
        const { data } = await api.post("/listings", body());
        setListingId(data.listingId);
        // Keep the address bar in step so a refresh keeps working on this listing.
        window.history.replaceState(null, "", `/listing/${data.listingId}/edit`);
      }
      setStep(3);
    } catch (e) {
      setError(errMsg(e, "Could not save the listing."));
    } finally {
      setBusy(false);
    }
  };

  const upload = async (e) => {
    const files = [...e.target.files];
    e.target.value = "";
    if (!files.length) return;
    setError("");
    if (photos.length + files.length > MAX_PHOTOS) return setError(`You can add up to ${MAX_PHOTOS} photos.`);
    for (const f of files) {
      if (!["image/jpeg", "image/png"].includes(f.type)) return setError("Only JPG or PNG photos are allowed.");
      if (f.size > MAX_MB * 1024 * 1024) return setError(`Each photo must be ${MAX_MB} MB or smaller.`);
    }
    setBusy(true);
    try {
      for (const f of files) {
        const fd = new FormData();
        fd.append("file", f);
        const { data } = await api.post(`/listings/${listingId}/photos`, fd);
        setPhotos(data.photos);
      }
    } catch (err) {
      setError(errMsg(err, "A photo could not be uploaded."));
    } finally {
      setBusy(false);
    }
  };

  const removePhoto = async (photoId) => {
    setError("");
    setBusy(true);
    try {
      const { data } = await api.delete(`/listings/${listingId}/photos/${photoId}`);
      setPhotos(data.photos);
    } catch (err) {
      setError(errMsg(err, "Could not remove the photo."));
    } finally {
      setBusy(false);
    }
  };

  const publish = async () => {
    setError("");
    setBusy(true);
    try {
      await api.post(`/listings/${listingId}/publish`);
      navigate("/my-listings", { replace: true });
    } catch (err) {
      setError(errMsg(err, "Could not publish the listing."));
      setBusy(false);
    }
  };

  if (loading) return <main className="mx-auto max-w-2xl px-5 py-16 text-paper/60">Loading…</main>;

  const enough = photos.length >= MIN_PHOTOS;
  const isLive = status === "live";

  return (
    <main className="mx-auto max-w-2xl px-5 py-10">
      <h1 className="animate-rise text-3xl font-extrabold tracking-tight">
        {id ? "Edit your room" : "Add a room"}
      </h1>

      <ol className="mt-6 flex gap-2" aria-label="Steps">
        {STEPS.map((s, i) => (
          <li key={s} aria-current={i === step ? "step" : undefined}
            className={`flex-1 rounded-full px-2 py-1.5 text-center text-xs font-semibold sm:text-sm ${
              i === step ? "bg-glow text-ink" : i < step ? "bg-mint/20 text-mint" : "bg-white/10 text-paper/60"}`}>
            {s}
          </li>
        ))}
      </ol>

      <div className="mt-6 space-y-4 rounded-3xl border border-white/10 bg-dusk/70 p-6 sm:p-8">
        {step === 0 && (
          <>
            <div>
              <Label id="roomType">Room type</Label>
              <select id="roomType" className="field" value={form.roomType} onChange={set("roomType")}>
                {Object.entries(ROOM_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label id="rent">Rent per month (₹)</Label>
                <input id="rent" className="field" inputMode="numeric" maxLength={8} value={form.rent} onChange={digits("rent")} />
              </div>
              <div>
                <Label id="deposit">Deposit (₹, 0 if none)</Label>
                <input id="deposit" className="field" inputMode="numeric" maxLength={9} value={form.deposit} onChange={digits("deposit")} />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label id="furnishing">Furnishing</Label>
                <select id="furnishing" className="field" value={form.furnishing} onChange={set("furnishing")}>
                  {Object.entries(FURNISHING).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              <div>
                <Label id="gender">Suitable for</Label>
                <select id="gender" className="field" value={form.genderPreference} onChange={set("genderPreference")}>
                  {Object.entries(GENDER).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
            </div>
            <div>
              <Label id="avail">Available from</Label>
              <input id="avail" type="date" className="field" value={form.availableFrom} onChange={set("availableFrom")} />
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label id="city">City</Label>
                <input id="city" className="field" maxLength={80} value={form.city} onChange={set("city")} />
              </div>
              <div>
                <Label id="district">District (optional)</Label>
                <input id="district" className="field" maxLength={80} value={form.district} onChange={set("district")} />
              </div>
              <div>
                <Label id="state">State</Label>
                <input id="state" className="field" maxLength={80} value={form.state} onChange={set("state")} />
              </div>
              <div>
                <Label id="pin">Pin code</Label>
                <input id="pin" className="field" inputMode="numeric" maxLength={6} value={form.pinCode} onChange={digits("pinCode")} />
              </div>
            </div>
            <div>
              <Label id="landmark">Landmark or area (optional)</Label>
              <input id="landmark" className="field" maxLength={120} placeholder="Near the metro station, Indiranagar…"
                value={form.landmark} onChange={set("landmark")} />
            </div>
            <p className="text-sm text-paper/50">We place the room on the map from the city, state and pin code.</p>
          </>
        )}

        {step === 2 && (
          <>
            <fieldset>
              <legend className="mb-2 text-sm font-semibold">Amenities</legend>
              <div className="flex flex-wrap gap-2">
                {Object.entries(AMENITIES).map(([k, v]) => (
                  <button key={k} type="button" aria-pressed={form.amenities.includes(k)} onClick={() => toggleAmenity(k)}
                    className={`rounded-full px-4 py-1.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-mint ${
                      form.amenities.includes(k) ? "bg-glow text-ink" : "bg-white/10 text-paper/80 hover:bg-white/20"}`}>
                    {v}
                  </button>
                ))}
              </div>
            </fieldset>
            <div>
              <Label id="desc">Description (optional)</Label>
              <textarea id="desc" className="field min-h-28" maxLength={1000} value={form.description} onChange={set("description")}
                placeholder="Floor, nearby places, house rules…" />
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <p className="text-paper/70">
              Add {MIN_PHOTOS} to {MAX_PHOTOS} photos (JPG or PNG, up to {MAX_MB} MB each). Your room goes live
              once it has at least {MIN_PHOTOS}.
            </p>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {photos.map((p, i) => (
                <li key={p._id} className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-ink/60">
                  <img src={p.url} alt={`Photo ${i + 1}`} className="h-full w-full object-cover" />
                  <button type="button" disabled={busy} onClick={() => removePhoto(p._id)}
                    aria-label={`Remove photo ${i + 1}`}
                    className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-ink/85 text-lg leading-none hover:bg-red-500/80">
                    ×
                  </button>
                </li>
              ))}
              {photos.length < MAX_PHOTOS && (
                <li>
                  <label className="grid aspect-[4/3] cursor-pointer place-items-center rounded-2xl border-2 border-dashed border-white/20 text-center text-sm text-paper/70 transition hover:border-glow hover:text-paper focus-within:border-glow">
                    <span>{busy ? "Uploading…" : "+ Add photos"}</span>
                    <input type="file" accept="image/jpeg,image/png" multiple className="sr-only" disabled={busy} onChange={upload} />
                  </label>
                </li>
              )}
            </ul>
            <p role="status" className={`text-sm ${enough ? "text-mint" : "text-paper/60"}`}>
              {photos.length} of {MIN_PHOTOS} photos{enough ? ". Ready to publish." : " needed."}
            </p>
          </>
        )}

        <FormError>{error}</FormError>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          {step > 0 ? (
            <button type="button" className="btn-ghost border border-white/20" disabled={busy}
              onClick={() => { setError(""); setStep(step - 1); }}>
              Back
            </button>
          ) : (
            <Link to="/my-listings" className="btn-ghost">Cancel</Link>
          )}

          {step < 2 && <button type="button" className="btn-glow" onClick={next}>Next</button>}
          {step === 2 && (
            <button type="button" className="btn-glow" disabled={busy} onClick={saveDetails}>
              {busy ? "Saving…" : "Save and add photos"}
            </button>
          )}
          {step === 3 && (
            <div className="flex flex-wrap gap-2">
              <Link to="/my-listings" className="btn-ghost border border-white/20">
                {isLive ? "Done" : "Save as draft"}
              </Link>
              {!isLive && (
                <button type="button" className="btn-glow" disabled={busy || !enough} onClick={publish}>
                  Publish
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
