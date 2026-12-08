import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../lib/api";
import { useAuth } from "../context/authContext";
import AuthShell, { FormError } from "./AuthShell";

export default function VerifyOtp() {
  const { sessionId, phone } = useLocation().state || {};
  const [otp, setOtp] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { refreshUser } = useAuth();

  useEffect(() => {
    if (!sessionId) navigate("/register", { replace: true });
  }, [sessionId, navigate]);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const { data } = await api.post("/verify-otp", { otp, sessionId, phone });
      if (!data.verified) throw new Error("mismatch");
      await refreshUser();
      navigate("/password");
    } catch (err) {
      const wrong = err.response?.status === 400 || err.message === "mismatch";
      setError(wrong ? "That code didn’t match. Check the SMS and try again." : "Could not verify right now. Try again.");
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Enter your code" sub={phone ? `Sent to +91 ${phone}` : "Check your SMS."}>
      <form onSubmit={submit} className="space-y-4">
        <input
          className="field text-center text-3xl tracking-[0.5em]" inputMode="numeric"
          autoComplete="one-time-code" maxLength={6} placeholder="••••••" aria-label="6-digit code"
          value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
        />
        <FormError>{error}</FormError>
        <button className="btn-glow w-full" disabled={busy || otp.length !== 6}>{busy ? "Verifying…" : "Verify"}</button>
      </form>
    </AuthShell>
  );
}
