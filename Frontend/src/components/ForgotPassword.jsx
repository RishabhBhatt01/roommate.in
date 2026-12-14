import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../lib/api";
import AuthShell, { FormError } from "./AuthShell";

export default function ForgotPassword() {
  const [identity, setIdentity] = useState(""); // phone number or email
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    const value = identity.trim();
    const isEmail = value.includes("@");
    if (!isEmail && !/^\d{10}$/.test(value)) return setError("Enter your 10-digit mobile number or your email.");
    setBusy(true);
    try {
      if (isEmail) {
        const clean = value.toLowerCase();
        await api.post("/auth/email/send", { email: clean, purpose: "reset" });
        navigate("/verify-email", { state: { email: clean, purpose: "reset" } });
      } else {
        const { data } = await api.post("/send-otp", { phone: value, purpose: "reset" });
        navigate("/verify", { state: { sessionId: data.sessionId, phone: value, purpose: "reset" } });
      }
    } catch (err) {
      setError(err.response?.data?.error || "Could not reach the server. Try again.");
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Forgot your password?"
      sub="Enter your phone number or email and we’ll send a code."
      footer={<Link to="/login" className="text-glow hover:underline">Back to log in</Link>}
    >
      <form onSubmit={submit} className="space-y-4">
        <input className="field" autoComplete="username" placeholder="Mobile number or email"
          aria-label="Mobile number or email" value={identity}
          onChange={(e) => setIdentity(e.target.value)} />
        <FormError>{error}</FormError>
        <button className="btn-glow w-full" disabled={busy}>{busy ? "Sending code…" : "Send code"}</button>
      </form>
    </AuthShell>
  );
}
