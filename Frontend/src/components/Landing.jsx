import { Link } from "react-router-dom";
import Skyline from "./Skyline";

const headline = "Find the room. Meet the people you’ll share it with.".split(" ");
const steps = [
  ["Verify your phone", "One OTP, and you’re in."],
  ["Set your area", "Share your location or type your city."],
  ["See rooms near you", "Closest rooms first, with the rent up front."],
];

export default function Landing() {
  return (
    <>
      <section className="mx-auto grid max-w-6xl items-center gap-14 px-5 pb-16 pt-12 lg:grid-cols-2 lg:pt-20">
        <div>
          <h1 className="text-5xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl">
            {headline.map((w, i) => (
              <span key={i} className="inline-block animate-rise pr-[0.25em]" style={{ animationDelay: `${i * 70}ms` }}>
                {w}
              </span>
            ))}
          </h1>
          <p className="mt-6 max-w-md animate-rise text-lg text-paper/70" style={{ animationDelay: "750ms" }}>
            Browse rooms near you, check the rent before you call, and list your own room in a few minutes.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 animate-rise" style={{ animationDelay: "900ms" }}>
            <Link to="/register" className="btn-glow">Find a room</Link>
            <Link to="/register" className="btn-ghost border border-white/20">List your room</Link>
          </div>
        </div>
        <Skyline />
      </section>

      <section className="border-t border-white/10 bg-dusk/40">
        <ol className="mx-auto grid max-w-6xl gap-8 px-5 py-14 sm:grid-cols-3">
          {steps.map(([title, text], i) => (
            <li key={title} className="relative pl-12">
              <span className="absolute left-0 top-0 grid h-9 w-9 place-items-center rounded-full bg-glow font-bold text-ink">
                {i + 1}
              </span>
              <h3 className="text-lg font-semibold">{title}</h3>
              <p className="mt-1 text-paper/60">{text}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
