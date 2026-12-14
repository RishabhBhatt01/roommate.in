import { useMemo } from "react";

const COLS = 7;
const ROWS = 9;

// A building whose windows light up one by one: each lit window is a room waiting for someone.
export default function Skyline() {
  const windows = useMemo(
    () =>
      Array.from({ length: COLS * ROWS }, () => ({
        lit: Math.random() > 0.38,
        delay: Math.round(400 + Math.random() * 2600),
        flick: Math.random() > 0.9,
      })),
    []
  );

  return (
    <div
      aria-hidden="true"
      className="mx-auto w-full max-w-sm animate-[drift_9s_ease-in-out_infinite] rounded-t-[2.5rem] bg-dusk p-5 pb-0 shadow-[0_20px_60px_-20px_rgb(15_118_110/0.35)] ring-1 ring-white/10"
    >
      <div className="grid grid-cols-7 gap-2.5">
        {windows.map((w, i) => (
          <span
            key={i}
            className={`win aspect-[3/4] rounded-sm ${w.lit ? "is-lit" : ""} ${w.flick ? "flick" : ""}`}
            style={{ animationDelay: `${w.delay}ms` }}
          />
        ))}
      </div>
      <div className="mx-auto mt-5 h-14 w-16 rounded-t-full bg-paper/20" />
    </div>
  );
}