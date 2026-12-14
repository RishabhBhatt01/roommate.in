import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../lib/api";
import { useAuth } from "../context/authContext";
import AuthShell, { FormError } from "./AuthShell";

export default function SendPassword() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const reset = useLocation().state?.purpose === "reset";

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (password.length < 8) return setError("Password must be at least 8 characters.");
    if (password !== confirm) return setError("The two passwords don’t match.");
    setBusy(true);
    try {
      await api.post("/password", { password });
      const me = await refreshUser();
      navigate(me?.isProfileComplete ? "/home" : "/user-details", { replace: true });
    } catch (err) {
      setError(err.response?.data?.error || "Could not save the password. Try again.");
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title={reset ? "Choose a new password" : "Create a password"}
      sub="You’ll use it with your phone number or email to log in."
    >
      <form onSubmit={submit} className="space-y-4">
        <input className="field" type="password" autoComplete="new-password"
          placeholder="Password (8+ characters)" aria-label="Password" required value={password}
          onChange={(e) => setPassword(e.target.value)} />
        <input className="field" type="password" autoComplete="new-password"
          placeholder="Repeat the password" aria-label="Repeat the password" required value={confirm}
          onChange={(e) => setConfirm(e.target.value)} />
        <FormError>{error}</FormError>
        <button className="btn-glow w-full" disabled={busy}>{busy ? "Saving…" : "Save password"}</button>
      </form>
    </AuthShell>
  );
}
