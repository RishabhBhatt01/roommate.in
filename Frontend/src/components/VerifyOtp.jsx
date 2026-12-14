import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../lib/api";
import { useAuth } from "../context/authContext";
import AuthShell, { FormError } from "./AuthShell";

export default function VerifyOtp() {
  // phone is only shown on screen; the server knows which number got the code.
  const { sessionId, phone, purpose = "signup" } = useLocation().state || {};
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
      const { data } = await api.post("/verify-otp", { otp, sessionId });
      if (!data.verified) throw new Error("mismatch");
      const me = await refreshUser();
      // New accounts and password resets both need a password next.
      if (purpose === "reset" || !data.hasPassword) navigate("/password", { state: { purpose } });
      else navigate(me?.isProfileComplete ? "/home" : "/user-details");
    } catch (err) {
      const wrong = err.response?.status === 400 || err.message === "mismatch";
      setError(
        wrong
          ? "That code didn’t match or has expired. Check the SMS and try again."
          : err.response?.data?.error || "Could not verify right now. Try again."
      );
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
