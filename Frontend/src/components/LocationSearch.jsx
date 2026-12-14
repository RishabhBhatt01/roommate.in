import { useEffect, useId, useRef, useState } from "react";
import api from "../lib/api";

function Pin({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11zM12 12a2.5 2.5 0 100-5 2.5 2.5 0 000 5z" />
    </svg>
  );
}

// Search box with a suggestions dropdown. Put the submit button in as children.
// onSubmit(text) runs when a suggestion or the typed text is chosen from the list.
// examples: optional list shown when the box is empty and focused.
export default function LocationSearch({
  value,
  onChange,
  onSubmit,
  placeholder = "Where do you want to stay?",
  className = "",
  examples = [],
  children,
}) {
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const box = useRef(null);
  const id = useId();

  const typed = value.trim();
  const isPin = /^\d{4,6}$/.test(typed);
  const canSuggest = typed.length >= 2 && !isPin;

  useEffect(() => {
    if (!canSuggest) {
      setItems([]);
      return;
    }
    let live = true;
    const t = setTimeout(() => {
      api
        .get("/rooms/suggest", { params: { q: typed } })
        .then((r) => live && setItems(r.data.suggestions || []))
        .catch(() => live && setItems([]));
    }, 250);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [typed, canSuggest]);

  // Close when clicking outside.
  useEffect(() => {
    const onDown = (e) => {
      if (box.current && !box.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  // Empty box on focus: show the example searches instead.
  const showExamples = typed.length === 0 && examples.length > 0;
  const rows = showExamples
    ? examples.map((e) => ({ kind: "example", title: e, sub: "Popular search", value: e }))
    : [
        ...(canSuggest ? items.map((i) => ({ kind: "place", ...i })) : []),
        ...(typed.length >= 2 ? [{ kind: "typed" }] : []),
      ];
  const showList = open && rows.length > 0;

  const choose = (row) => {
    const v = row.kind === "typed" ? typed : row.value;
    setOpen(false);
    setActive(-1);
    onChange(v);
    onSubmit?.(v);
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((a) => Math.min(a + 1, rows.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, -1));
    } else if (e.key === "Enter" && showList && active >= 0) {
      e.preventDefault();
      choose(rows[active]);
    } else if (e.key === "Enter" || e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div ref={box} className={`relative ${className}`}>
      <div className="flex items-center gap-2 rounded-2xl bg-[#ffffff] p-2 pl-4 shadow-[0_12px_40px_-12px_rgb(18_60_50/0.25)] ring-1 ring-forest/10 transition focus-within:ring-2 focus-within:ring-glow">
        <Pin className="h-5 w-5 shrink-0 text-glow" />
        <input
          role="combobox"
          aria-expanded={showList}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${id}-${active}` : undefined}
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent py-2 text-paper outline-none placeholder:text-paper/40"
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          aria-label="City, locality or landmark"
          maxLength={80}
        />
        {children}
      </div>

      {showList && (
        <ul
          id={`${id}-list`}
          role="listbox"
          className="absolute left-0 right-0 top-full z-30 mt-2 max-h-80 overflow-auto rounded-2xl bg-[#ffffff] p-2 shadow-[0_24px_60px_-20px_rgb(18_60_50/0.45)] ring-1 ring-forest/10"
        >
          {rows.map((row, i) => (
            <li
              key={row.kind === "typed" ? "typed" : `${row.kind}-${row.value}`}
              id={`${id}-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseEnter={() => setActive(i)}
              onClick={() => choose(row)}
              className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 transition ${i === active ? "bg-sage" : ""}`}
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sage text-forest">
                <Pin className="h-4 w-4" />
              </span>
              {row.kind !== "typed" ? (
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{row.title}</span>
                  {row.sub && <span className="block truncate text-sm text-paper/60">{row.sub}</span>}
                </span>
              ) : (
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{isPin ? `Search pin code ${typed}` : `Search for “${typed}”`}</span>
                  <span className="block text-sm text-paper/60">Use exactly what you typed</span>
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}