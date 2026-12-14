import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import api, { API_URL } from "../lib/api";
import { useAuth } from "../context/authContext";
import AuthShell, { FormError } from "./AuthShell";

export default function Login() {
  const [identity, setIdentity] = useState(""); // phone number or email
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [params] = useSearchParams();
  const [error, setError] = useState(
    params.get("error") === "google_failed" ? "Google login did not work. Please try again." : ""
  );
  const navigate = useNavigate();
  const { refreshUser } = useAuth();

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    const value = identity.trim();
    const body = value.includes("@")
      ? { email: value.toLowerCase(), password }
      : { phone: value, password };
    setBusy(true);
    try {
      await api.post("/login", body);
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
      sub="Log in with your phone number or email and your password."
      footer={<>New here? <Link to="/register" className="text-glow hover:underline">Create an account</Link></>}
    >
      <form onSubmit={submit} className="space-y-4">
        <input className="field" autoComplete="username" placeholder="Mobile number or email"
          aria-label="Mobile number or email" required value={identity}
          onChange={(e) => setIdentity(e.target.value)} />
        <input className="field" type="password" autoComplete="current-password"
          placeholder="Password" aria-label="Password" required value={password}
          onChange={(e) => setPassword(e.target.value)} />
        <FormError>{error}</FormError>
        <button className="btn-glow w-full" disabled={busy}>{busy ? "Logging in…" : "Log in"}</button>
        <p className="text-center text-sm">
          <Link to="/forgot" className="text-paper/70 hover:text-glow hover:underline">Forgot password?</Link>
        </p>
      </form>
      <a href={`${API_URL}/auth/google`} className="btn-ghost w-full border border-white/20">Continue with Google</a>
    </AuthShell>
  );
}
