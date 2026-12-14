import { Link } from "react-router-dom";

export default function Footer({ ownerTo = "/become-owner" }) {
  const col = "space-y-2 text-sm text-ivory/70";
  const link = "transition hover:text-ivory";
  return (
    <footer className="bg-forest text-ivory">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <p className="text-2xl font-extrabold tracking-tight">
            roommate<span className="text-glow">.in</span>
          </p>
          <p className="mt-3 max-w-sm text-sm text-ivory/70">
            Find affordable rooms across India, check the rent before you call, and list your own room in minutes.
          </p>
        </div>
        <div>
          <h4 className="font-semibold">Explore</h4>
          <ul className={`mt-3 ${col}`}>
            <li><Link to="/home" className={link}>Find rooms</Link></li>
            <li><a href="#how" className={link}>How it works</a></li>
            <li><a href="#cities" className={link}>Popular cities</a></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold">For owners</h4>
          <ul className={`mt-3 ${col}`}>
            <li><Link to={ownerTo} className={link}>List your room</Link></li>
            <li><Link to="/register" className={link}>Create an account</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-[#ffffff]/10">
        <p className="mx-auto max-w-6xl px-5 py-5 text-xs text-ivory/50">
          © {new Date().getFullYear()} roommate.in. All rights reserved.
        </p>
      </div>
    </footer>
  );
}