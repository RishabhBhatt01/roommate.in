import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import api from "../lib/api";
import { useAuth } from "../context/authContext";
import { errMsg } from "../lib/format";
import AuthShell, { FormError } from "./AuthShell";

// Anyone can list rooms. The account only needs a phone number (tenants call it).
export default function BecomeOwner() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (user?.isOwner) return <Navigate to="/my-listings" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!user.username && name.trim().length < 2) return setError("Enter your name (at least 2 letters).");
    setBusy(true);
    try {
      await api.post("/become-owner", user.username ? {} : { username: name.trim() });
      await refreshUser();
      navigate("/listing/new", { replace: true });
    } catch (err) {
      setError(errMsg(err, "Could not switch on owner features."));
      setBusy(false);
    }
  };

  return (
    <AuthShell title="List your room" sub="Free to list. Tenants will see your phone number and call you directly.">
      {!user?.phone ? (
        <>
          <p className="rounded-xl bg-white/5 p-4 text-paper/80">
            First add a phone number to your account, so tenants can reach you.
          </p>
          <Link to="/profile" className="btn-glow w-full">Add phone number</Link>
        </>
      ) : (
        <form onSubmit={submit} className="space-y-4" noValidate>
          <p className="text-paper/70">Tenants will call <strong>+91 {user.phone}</strong>.</p>
          {!user.username && (
            <input className="field" autoComplete="name" placeholder="Your name" aria-label="Your name"
              maxLength={50} value={name} onChange={(e) => setName(e.target.value)} />
          )}
          <FormError>{error}</FormError>
          <button className="btn-glow w-full" disabled={busy}>{busy ? "Please wait…" : "Start listing"}</button>
        </form>
      )}
    </AuthShell>
  );
}
