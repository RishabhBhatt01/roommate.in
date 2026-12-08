import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { API_URL } from "../lib/api";
import AuthShell, { FormError } from "./AuthShell";

export default function UserRegistration() {
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!/^\d{10}$/.test(phone)) return setError("Enter a 10-digit mobile number.");
    setBusy(true);
    try {
      try {
        await api.post("/register-user", { phone });
      } catch (err) {
        // A number that already exists just continues to OTP, so nobody gets stuck.
        if (err.response?.data?.error !== "Phone number exists") throw err;
      }
      const { data } = await api.post("/send-otp", { phone });
      navigate("/verify", { state: { sessionId: data.sessionId, phone } });
    } catch (err) {
      setError(err.response?.data?.error || "Could not reach the server. Try again.");
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      sub="We’ll text you a 6-digit code."
      footer={<>Already have an account? <Link to="/login" className="text-glow hover:underline">Log in</Link></>}
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        <label className="block text-sm font-semibold" htmlFor="phone">Mobile number</label>
        <div className="flex gap-2">
          <span className="grid place-items-center rounded-xl border border-white/15 bg-white/5 px-3 text-paper/70">+91</span>
          <input
            id="phone" className="field" inputMode="numeric" autoComplete="tel-national"
            maxLength={10} placeholder="98765 43210" value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
          />
        </div>
        <FormError>{error}</FormError>
        <button className="btn-glow w-full" disabled={busy}>{busy ? "Sending code…" : "Send code"}</button>
      </form>
      <div className="flex items-center gap-3 text-xs text-paper/40">
        <span className="h-px flex-1 bg-white/10" />or<span className="h-px flex-1 bg-white/10" />
      </div>
      <a href={`${API_URL}/auth/google`} className="btn-ghost w-full border border-white/20">Continue with Google</a>
    </AuthShell>
  );
}
