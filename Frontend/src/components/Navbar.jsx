import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import api from "../lib/api";
import { useAuth } from "../context/authContext";

const linkClass = ({ isActive }) =>
  `relative py-2 font-semibold transition-colors hover:text-glow
   after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:origin-left
   after:bg-glow after:transition-transform after:duration-300 hover:after:scale-x-100
   ${isActive ? "text-glow after:scale-x-100" : "after:scale-x-0"}`;

export default function Navbar() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  const logout = async () => {
    close();
    try {
      await api.post("/logout");
    } finally {
      await refreshUser();
      navigate("/", { replace: true });
    }
  };

  const links = user && (
    <>
      <NavLink className={linkClass} to="/home" onClick={close}>Find Rooms</NavLink>
      {user.isOwner ? (
        <NavLink className={linkClass} to="/my-listings" onClick={close}>My Listings</NavLink>
      ) : (
        <NavLink className={linkClass} to="/become-owner" onClick={close}>List your room</NavLink>
      )}
      <NavLink className={linkClass} to="/profile" onClick={close}>Profile</NavLink>
    </>
  );

  return (
    <header className="sticky top-0 z-30 border-b border-forest/10 bg-ink/90 backdrop-blur">
      <nav className="mx-auto flex h-[74px] max-w-6xl items-center justify-between gap-3 px-5">
        <Link to="/" onClick={close} className="text-xl font-extrabold tracking-tight">
          roommate<span className="text-glow">.in</span>
        </Link>

        {user ? (
          <>
            <div className="hidden items-center gap-8 text-sm md:flex">
              {links}
              <button type="button" className="btn-ghost" onClick={logout}>Log out</button>
            </div>
            <button
              type="button"
              className="btn-ghost md:hidden"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-label="Menu"
            >
              {open ? "✕" : "☰"}
            </button>
          </>
        ) : (
          <div className="flex items-center gap-2 text-sm">
            <Link className="btn-ghost" to="/login">Log in</Link>
            <Link className="btn-glow py-2!" to="/register">Get started</Link>
          </div>
        )}
      </nav>

      {user && open && (
        <div className="absolute inset-x-0 top-full flex flex-col items-start gap-3 border-b border-forest/10 bg-ink px-5 py-4 shadow-lg md:hidden">
          {links}
          <button type="button" className="btn-ghost" onClick={logout}>Log out</button>
        </div>
      )}
    </header>
  );
}