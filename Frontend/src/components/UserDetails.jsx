import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../lib/api";
import { useAuth } from "../context/authContext";
import { errMsg } from "../lib/format";
import AuthShell, { FormError } from "./AuthShell";

// Asks for the name only. Being an owner is switched on separately
// ("List your room"), so there is no tenant / owner choice here any more.
export default function UserDetails() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState(user?.username || "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (name.trim().length < 2) return setError("Enter your name (at least 2 letters).");
    setBusy(true);
    try {
      await api.post("/user-details", { username: name.trim() });
      await refreshUser();
      navigate(user?.username ? "/profile" : "/home", { replace: true });
    } catch (err) {
      setError(errMsg(err, "Could not save your name."));
      setBusy(false);
    }
  };

  return (
    <AuthShell title="What should we call you?" sub="Owners and tenants will see this name.">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <input className="field" autoComplete="name" placeholder="Your name" aria-label="Your name"
          maxLength={50} value={name} onChange={(e) => setName(e.target.value)} />
        <FormError>{error}</FormError>
        <button className="btn-glow w-full" disabled={busy}>{busy ? "Saving…" : "Continue"}</button>
      </form>
    </AuthShell>
  );
}
