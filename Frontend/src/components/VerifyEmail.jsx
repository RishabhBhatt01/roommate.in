import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../lib/api";
import { useAuth } from "../context/authContext";
import AuthShell, { FormError } from "./AuthShell";

export default function VerifyEmail() {
  const { email, purpose = "signup" } = useLocation().state || {};
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const reset = purpose === "reset";

  useEffect(() => {
    if (!email) navigate(reset ? "/forgot" : "/register", { replace: true });
  }, [email, reset, navigate]);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (password.length < 8) return setError("Password must be at least 8 characters.");
    if (password !== confirm) return setError("The two passwords don’t match.");
    setBusy(true);
    try {
      await api.post("/auth/email/verify", { email, purpose, code, password });
      const me = await refreshUser();
      navigate(me?.isProfileComplete ? "/home" : "/user-details", { replace: true });
    } catch (err) {
      setError(err.response?.data?.error || "Could not verify right now. Try again.");
      setBusy(false);
    }
  };

  const resend = async () => {
    setError("");
    setNote("");
    try {
      await api.post("/auth/email/send", { email, purpose });
      setNote("A new code is on its way.");
    } catch (err) {
      setError(err.response?.data?.error || "Could not send a new code.");
    }
  };

  return (
    <AuthShell
      title={reset ? "Reset your password" : "Check your email"}
      sub={email ? `We sent a 6-digit code to ${email}.` : ""}
    >
      <form onSubmit={submit} className="space-y-4">
        <input className="field text-center text-3xl tracking-[0.5em]" inputMode="numeric"
          autoComplete="one-time-code" maxLength={6} placeholder="••••••" aria-label="6-digit code"
          value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} />
        <input className="field" type="password" autoComplete="new-password"
          placeholder={reset ? "New password (8+ characters)" : "Choose a password (8+ characters)"}
          aria-label="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <input className="field" type="password" autoComplete="new-password"
          placeholder="Repeat the password" aria-label="Repeat the password"
          value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        <FormError>{error}</FormError>
        {note && <p role="status" className="rounded-lg bg-mint/15 px-3 py-2 text-sm text-mint">{note}</p>}
        <button className="btn-glow w-full" disabled={busy || code.length !== 6}>
          {busy ? "Saving…" : reset ? "Reset password" : "Create account"}
        </button>
        <button type="button" onClick={resend} className="btn-ghost w-full text-sm">Send a new code</button>
      </form>
    </AuthShell>
  );
}
