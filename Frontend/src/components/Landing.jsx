import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/authContext";
import LoginPrompt from "./LoginPrompt";
import LocationSearch from "./LocationSearch";
import Reveal from "./Reveal";
import Footer from "./Footer";

const HERO_IMG = "/hero-room.jpg"; // put your photo in Frontend/public/

const ICONS = {
  search: "M21 21l-4.3-4.3M11 18a7 7 0 100-14 7 7 0 000 14z",
  pin: "M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11zM12 12a2.5 2.5 0 100-5 2.5 2.5 0 000 5z",
  phone: "M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z",
  home: "M3 11l9-7 9 7M5 10v10h5v-6h4v6h5V10",
  user: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0",
  arrow: "M5 12h14M13 6l6 6-6 6",
};

function Icon({ name, className = "h-6 w-6" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

const EXAMPLES = ["Noida Sector 62", "Koramangala Bangalore", "Hinjewadi Pune"];

const steps = [
  ["user", "Create your account", "Sign up in minutes with phone, email or Google."],
  ["search", "Discover rooms", "Search by city, locality or landmark."],
  ["phone", "Contact the owner", "Check the rent and connect directly."],
];

// label = what the card shows, q = what the search uses
const cities = [
  { label: "Delhi NCR", q: "Delhi" },
  { label: "Bangalore", q: "Bangalore" },
  { label: "Mumbai", q: "Mumbai" },
  { label: "Pune", q: "Pune" },
  { label: "Hyderabad", q: "Hyderabad" },
  { label: "Noida", q: "Noida" },
];

// Public landing page. Searching needs a login, so logged-out visitors get the prompt.
export default function Landing() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [prompt, setPrompt] = useState(false);
  const [q, setQ] = useState("");
  const [imgOk, setImgOk] = useState(true);

  const ownerTo = user?.isOwner ? "/my-listings" : "/become-owner";

  // mode "near" -> Find Rooms asks for GPS (only after this click).
  // mode "search" -> Find Rooms with the location in the URL (empty = all rooms).
  const go = (e, mode, text) => {
    e?.preventDefault();
    if (!user) return setPrompt(true);
    if (mode === "near") return navigate("/home?near=1");
    const place = (text ?? q).trim();
    navigate(place ? `/home?q=${encodeURIComponent(place)}` : "/home");
  };

  return (
    <>
      {/* Hero: fills the screen under the navbar (75px) on desktop */}
      <section className="flex items-center lg:min-h-[calc(100svh-75px)]">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-5 py-12 lg:grid-cols-[1.1fr_1fr] lg:py-8">
          <div>
            <h1 className="text-5xl font-extrabold leading-[1.04] tracking-tight sm:text-6xl">
              <span className="block animate-rise">Find your space.</span>
              <span className="block animate-rise text-glow" style={{ animationDelay: "120ms" }}>Meet your people.</span>
            </h1>

            <p className="mt-6 max-w-lg animate-rise text-lg text-paper/70" style={{ animationDelay: "240ms" }}>
              Discover affordable rooms, connect with compatible roommates, and find a place that feels like home.
            </p>

            <div className="mt-10 max-w-2xl animate-rise" style={{ animationDelay: "360ms" }}>
              <form onSubmit={(e) => go(e, "search")} className="flex flex-col gap-3 sm:flex-row">
                <LocationSearch
                  className="flex-1"
                  value={q}
                  onChange={setQ}
                  onSubmit={(v) => go(null, "search", v)}
                  placeholder="Where do you want to stay?"
                  examples={EXAMPLES}
                >
                  <button className="btn-glow rounded-xl">Find a Room</button>
                </LocationSearch>
                <button
                  type="button"
                  onClick={() => go(null, "near")}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-forest/20 px-5 py-3.5 font-semibold text-forest transition hover:border-forest hover:bg-forest hover:text-ivory"
                >
                  <Icon name="pin" className="h-5 w-5" /> Near Me
                </button>
              </form>
              <p className="mt-3 text-sm text-paper/55">Enter city, locality or landmark.</p>
            </div>

            <p className="mt-10 text-sm text-paper/60">
              Have a room to rent?{" "}
              <Link to={ownerTo} className="group inline-flex items-center gap-1 font-semibold text-glow">
                List your room
                <Icon name="arrow" className="h-4 w-4 transition group-hover:translate-x-1" />
              </Link>
            </p>
          </div>

          {/* Image with one floating card. Height follows the screen so the hero never overflows. */}
          <div className="relative mx-auto w-full max-w-md animate-rise lg:max-w-none" style={{ animationDelay: "200ms" }}>
            <div className="aspect-[4/5] overflow-hidden rounded-[2rem] bg-gradient-to-br from-forest to-[#1f6b57] shadow-[0_30px_70px_-30px_rgb(18_60_50/0.5)] lg:aspect-auto lg:h-[min(34rem,calc(100svh-190px))]">
              {imgOk ? (
                <img
                  src={HERO_IMG}
                  alt="A bright, modern apartment room"
                  className="h-full w-full object-cover"
                  fetchPriority="high"
                  onError={() => setImgOk(false)}
                />
              ) : (
                <div className="grid h-full place-items-center text-ivory/20">
                  <Icon name="home" className="h-32 w-32" />
                </div>
              )}
            </div>
            <div className="absolute -bottom-4 left-6 animate-float rounded-2xl bg-glow px-5 py-3 text-[#ffffff] shadow-xl">
              <p className="text-xs opacity-90">Starting from</p>
              <p className="text-xl font-extrabold leading-tight">₹5,000<span className="text-sm font-semibold">/month</span></p>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="scroll-mt-24 border-t border-forest/10">
        <div className="mx-auto max-w-6xl px-5 py-24">
          <Reveal className="max-w-xl">
            <h2 className="text-4xl font-extrabold tracking-tight">How it works</h2>
          </Reveal>
          <div className="mt-12 grid gap-10 md:grid-cols-3">
            {steps.map(([icon, title, text], i) => (
              <Reveal key={title} delay={i * 100}>
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-sage text-forest">
                  <Icon name={icon} />
                </span>
                <h3 className="mt-5 text-xl font-bold">{title}</h3>
                <p className="mt-2 text-paper/65">{text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Popular cities */}
      <section id="cities" className="scroll-mt-24 bg-sage">
        <div className="mx-auto max-w-6xl px-5 py-24">
          <Reveal className="max-w-2xl">
            <h2 className="text-4xl font-extrabold tracking-tight">Find your next home in popular cities</h2>
          </Reveal>
          <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-3">
            {cities.map((c, i) => (
              <Reveal key={c.label} delay={i * 50}>
                <button
                  type="button"
                  onClick={() => go(null, "search", c.q)}
                  className="group flex w-full items-center justify-between rounded-2xl bg-[#ffffff] px-6 py-6 text-left transition duration-300 hover:-translate-y-0.5 hover:bg-forest hover:text-ivory"
                >
                  <span className="text-xl font-bold">{c.label}</span>
                  <Icon name="arrow" className="h-5 w-5 text-glow transition group-hover:translate-x-1" />
                </button>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Owner CTA */}
      <section className="mx-auto max-w-6xl px-5 py-24">
        <Reveal className="rounded-[2rem] bg-forest px-8 py-14 text-ivory md:px-16 md:py-16">
          <div className="max-w-xl">
            <h2 className="text-4xl font-extrabold tracking-tight">Have a room to rent? List it in minutes.</h2>
            <p className="mt-4 text-lg text-ivory/75">
              Add photos, set your rent, and let people call you directly.
            </p>
            <Link to={ownerTo} className="btn-glow mt-8 px-7 py-3.5 text-lg">List your room</Link>
          </div>
        </Reveal>
      </section>

      <Footer ownerTo={ownerTo} />

      {prompt && <LoginPrompt onClose={() => setPrompt(false)} />}
    </>
  );
}