import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { API_URL } from "../lib/api";
import { useAuth } from "../context/authContext";
import AuthShell, { FormError } from "./AuthShell";

export default function Login() {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { refreshUser } = useAuth();

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api.post("/login", { phone, password });
      await refreshUser();
      navigate("/home");
    } catch (err) {
      setError(err.response?.data?.message || "Could not reach the server. Try again.");
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      sub="Log in with your phone number and password."
      footer={<>New here? <Link to="/register" className="text-glow hover:underline">Create an account</Link></>}
    >
      <form onSubmit={submit} className="space-y-4">
        <input className="field" inputMode="numeric" autoComplete="tel-national" maxLength={10}
          placeholder="Mobile number" aria-label="Mobile number" required value={phone}
          onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))} />
        <input className="field" type="password" autoComplete="current-password"
          placeholder="Password" aria-label="Password" required value={password}
          onChange={(e) => setPassword(e.target.value)} />
        <FormError>{error}</FormError>
        <button className="btn-glow w-full" disabled={busy}>{busy ? "Logging in…" : "Log in"}</button>
      </form>
      <a href={`${API_URL}/auth/google`} className="btn-ghost w-full border border-white/20">Continue with Google</a>
    </AuthShell>
  );
}
