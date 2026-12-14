import { useEffect } from "react";
import { Link } from "react-router-dom";

// Shown when a logged-out visitor taps a room card.
export default function LoginPrompt({ onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-ink/80 px-5 backdrop-blur-sm"
      onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-labelledby="lp-title"
        className="w-full max-w-sm animate-rise rounded-3xl border border-white/10 bg-dusk p-7 text-center shadow-2xl"
        onClick={(e) => e.stopPropagation()}>
        <h2 id="lp-title" className="text-2xl font-extrabold">Log in to see this room</h2>
        <p className="mt-2 text-paper/60">
          Free account. You’ll see the full details and the owner’s phone number.
        </p>
        <div className="mt-6 flex flex-col gap-2">
          <Link to="/register" className="btn-glow">Create account</Link>
          <Link to="/login" className="btn-ghost border border-white/20">Log in</Link>
          <button type="button" onClick={onClose} className="btn-ghost text-sm">Not now</button>
        </div>
      </div>
    </div>
  );
}
