import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api, { API_URL } from "../lib/api";
import { useAuth } from "../context/authContext";
import { errMsg } from "../lib/format";
import { FormError } from "./AuthShell";

const Row = ({ label, value, children }) => (
  <div className="flex flex-wrap items-center justify-between gap-3 py-4">
    <div>
      <p className="text-sm text-paper/50">{label}</p>
      <p className="font-semibold">{value || <span className="text-paper/40">Not added</span>}</p>
    </div>
    {children}
  </div>
);

// Account page. Phone, email and Google are linked to ONE account from here.
export default function Profile() {
  const { user, refreshUser } = useAuth();
  const [params, setParams] = useSearchParams();
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  // Phone linking: step "idle" -> "code".
  const [step, setStep] = useState("idle");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [sessionId, setSessionId] = useState("");
  const [busy, setBusy] = useState(false);

  // Coming back from Google (?linked=google or ?error=...).
  useEffect(() => {
    const linked = params.get("linked");
    const err = params.get("error");
    if (linked === "google") {
      setNote("Google account linked.");
      refreshUser();
    } else if (err === "google_in_use") {
      setError("That Google account already belongs to another roommate.in account.");
    } else if (err) {
      setError("Google linking failed. Please try again.");
    }
    if (linked || err) setParams({}, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sendCode = async (e) => {
    e.preventDefault();
    setError("");
    setNote("");
    if (!/^\d{10}$/.test(phone)) return setError("Enter a 10-digit mobile number.");
    setBusy(true);
    try {
      const { data } = await api.post("/link/phone/send", { phone });
      setSessionId(data.sessionId);
      setStep("code");
    } catch (err) {
      setError(errMsg(err, "Could not send the code."));
    } finally {
      setBusy(false);
    }
  };

  const verify = async (e) => {
    e.preventDefault();
    setError("");
    if (!/^\d{4,8}$/.test(otp)) return setError("Enter the code from the SMS.");
    setBusy(true);
    try {
      await api.post("/link/phone/verify", { sessionId, otp });
      await refreshUser();
      setNote("Phone number linked.");
      setStep("idle");
      setOtp("");
      setPhone("");
    } catch (err) {
      setError(errMsg(err, "Could not verify the code."));
    } finally {
      setBusy(false);
    }
  };

  if (!user) return null;

  return (
    <main className="mx-auto max-w-2xl px-5 py-10">
      <h1 className="animate-rise text-4xl font-extrabold tracking-tight">Your profile</h1>

      {note && <p role="status" className="mt-6 rounded-lg bg-mint/15 px-3 py-2 text-sm text-mint">{note}</p>}
      <div className="mt-4"><FormError>{error}</FormError></div>

      <section className="mt-6 divide-y divide-white/10 rounded-3xl border border-white/10 bg-dusk/60 px-6" aria-label="Account details">
        <Row label="Name" value={user.username}>
          <Link to="/user-details" className="btn-ghost text-sm">{user.username ? "Change" : "Add"}</Link>
        </Row>
        <Row label="Phone" value={user.phone && `+91 ${user.phone}`}>
          {!user.phone && step === "idle" && (
            <button type="button" className="btn-ghost border border-white/20 text-sm" onClick={() => setStep("phone")}>
              Add phone
            </button>
          )}
        </Row>
        {!user.phone && (step === "phone" || step === "code") && (
          <div className="py-4">
            {step === "phone" ? (
              <form onSubmit={sendCode} className="flex flex-wrap gap-2">
                <span className="grid place-items-center rounded-xl border border-white/15 bg-white/5 px-3 text-paper/70">+91</span>
                <input className="field min-w-0 flex-1 basis-40" inputMode="numeric" maxLength={10} aria-label="Mobile number"
                  placeholder="98765 43210" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))} />
                <button className="btn-glow" disabled={busy}>{busy ? "Sending…" : "Send code"}</button>
              </form>
            ) : (
              <form onSubmit={verify} className="flex flex-wrap gap-2">
                <input className="field min-w-0 flex-1 basis-40" inputMode="numeric" maxLength={8} aria-label="Code from SMS"
                  placeholder={`Code sent to +91 ${phone}`} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} />
                <button className="btn-glow" disabled={busy}>{busy ? "Checking…" : "Verify"}</button>
                <button type="button" className="btn-ghost text-sm" onClick={() => { setStep("phone"); setOtp(""); setError(""); }}>
                  Change number
                </button>
              </form>
            )}
          </div>
        )}
        <Row label="Email" value={user.email} />
        <Row label="Google login" value={user.hasGoogle ? "Linked" : ""}>
          {!user.hasGoogle && (
            <a href={`${API_URL}/link/google`} className="btn-ghost border border-white/20 text-sm">Link Google</a>
          )}
        </Row>
      </section>

      <section className="mt-8 rounded-3xl border border-white/10 bg-dusk/60 p-6">
        <h2 className="text-xl font-bold">Owner</h2>
        {user.isOwner ? (
          <>
            <p className="mt-1 text-paper/60">Owner features are on for your account.</p>
            <Link to="/my-listings" className="btn-glow mt-4">My listings</Link>
          </>
        ) : (
          <>
            <p className="mt-1 text-paper/60">Have a room to rent out? You can list it with the same account.</p>
            <Link to="/become-owner" className="btn-glow mt-4">List your room</Link>
          </>
        )}
      </section>
    </main>
  );
}
