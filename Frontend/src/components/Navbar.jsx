import { Link } from "react-router-dom";
import { useAuth } from "../context/authContext";

export default function Navbar() {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-ink/80 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
        <Link to="/" className="text-xl font-extrabold tracking-tight">
          roommate<span className="text-glow">.in</span>
        </Link>
        <div className="flex items-center gap-2 text-sm">
          {user ? (
            <Link className="btn-ghost" to="/home">Find rooms</Link>
          ) : (
            <>
              <Link className="btn-ghost" to="/login">Log in</Link>
              <Link className="btn-glow !py-2" to="/register">Get started</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
