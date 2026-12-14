import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { API_URL } from "../lib/api";
import AuthShell, { FormError } from "./AuthShell";

export default function UserRegistration() {
  const [mode, setMode] = useState("phone"); // "phone" | "email"
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [exists, setExists] = useState(false);
  const navigate = useNavigate();

  const switchMode = (m) => {
    setMode(m);
    setError("");
    setExists(false);
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setExists(false);

    if (mode === "phone" && !/^\d{10}$/.test(phone)) return setError("Enter a 10-digit mobile number.");
    if (mode === "email" && !/^\S+@\S+\.\S+$/.test(email.trim())) return setError("Enter a valid email address.");

    setBusy(true);
    try {
      // The server creates the account only after the code is verified.
      if (mode === "phone") {
        const { data } = await api.post("/send-otp", { phone, purpose: "signup" });
        navigate("/verify", { state: { sessionId: data.sessionId, phone, purpose: "signup" } });
      } else {
        const clean = email.trim().toLowerCase();
        await api.post("/auth/email/send", { email: clean, purpose: "signup" });
        navigate("/verify-email", { state: { email: clean, purpose: "signup" } });
      }
    } catch (err) {
      setExists(err.response?.status === 409);
      setError(err.response?.data?.error || "Could not reach the server. Try again.");
      setBusy(false);
    }
  };

  const tab = (m, label) => (
    <button type="button" onClick={() => switchMode(m)} aria-pressed={mode === m}
      className={`flex-1 rounded-full px-4 py-2 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-mint ${
        mode === m ? "bg-glow text-ink" : "text-paper/70 hover:bg-white/10"}`}>
      {label}
    </button>
  );

  return (
    <AuthShell
      title="Create your account"
      sub={mode === "phone" ? "We’ll text you a 6-digit code." : "We’ll email you a 6-digit code."}
      footer={<>Already have an account? <Link to="/login" className="text-glow hover:underline">Log in</Link></>}
    >
      <div className="flex gap-1 rounded-full bg-white/5 p-1">
        {tab("phone", "Phone")}
        {tab("email", "Email")}
      </div>

      <form onSubmit={submit} className="space-y-4" noValidate>
        {mode === "phone" ? (
          <>
            <label className="block text-sm font-semibold" htmlFor="phone">Mobile number</label>
            <div className="flex gap-2">
              <span className="grid place-items-center rounded-xl border border-white/15 bg-white/5 px-3 text-paper/70">+91</span>
              <input id="phone" className="field" inputMode="numeric" autoComplete="tel-national"
                maxLength={10} placeholder="98765 43210" value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))} />
            </div>
          </>
        ) : (
          <>
            <label className="block text-sm font-semibold" htmlFor="email">Email address</label>
            <input id="email" className="field" type="email" autoComplete="email"
              placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          </>
        )}
        <FormError>
          {error}{" "}
          {exists && <Link to="/login" className="font-semibold underline">Go to Log in</Link>}
        </FormError>
        <button className="btn-glow w-full" disabled={busy}>{busy ? "Sending code…" : "Send code"}</button>
      </form>
      <div className="flex items-center gap-3 text-xs text-paper/40">
        <span className="h-px flex-1 bg-white/10" />or<span className="h-px flex-1 bg-white/10" />
      </div>
      <a href={`${API_URL}/auth/google`} className="btn-ghost w-full border border-white/20">Continue with Google</a>
    </AuthShell>
  );
}
