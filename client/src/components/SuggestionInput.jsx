import { useEffect, useMemo, useRef, useState } from "react";

// Reusable autocomplete input with keyboard navigation.
//
// Props:
//   value         — controlled input text
//   onChange(s)   — called on every keystroke
//   onPick(s)     — called when the user commits a suggestion (Enter / click).
//                   Default: acts like a strong onChange. Parent can use it to
//                   also trigger submit, e.g. if input then matches the answer.
//   suggestions   — full list of candidate strings. Filtering happens locally.
//   placeholder   — input placeholder
//   disabled      — disables the input
//   maxItems      — cap on rendered suggestions (default 8)
//   autoFocus     — focus on mount
//   name          — input name for forms
//
// Behavior:
//   - Dropdown appears under the input once `value` is non-empty and there
//     are matching suggestions.
//   - Arrow keys cycle highlight; Enter picks the highlighted item (or
//     commits the typed value if no highlight); Escape closes the dropdown.
//   - Matches are highlighted in the suggestion text.
//   - Filter is debounced ~100ms so typing stays snappy on long lists.
//   - Case-insensitive substring match, longest-match-first ordering so
//     "the" surfaces items starting with "the" before items containing it.
export default function SuggestionInput({
  value,
  onChange,
  onPick,
  suggestions = [],
  placeholder = "",
  disabled = false,
  maxItems = 8,
  autoFocus = false,
  name,
  className = "",
  inputClassName = "input",
}) {
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const [filter, setFilter] = useState(value || "");
  const ref = useRef(null);

  // Debounce the filter so we don't re-sort a large list on every keystroke.
  useEffect(() => {
    const t = setTimeout(() => setFilter(value || ""), 100);
    return () => clearTimeout(t);
  }, [value]);

  // Close the dropdown when clicking outside.
  useEffect(() => {
    function onDocClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    if (open) document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [open]);

  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return [];
    const starts = [];
    const contains = [];
    for (const s of suggestions) {
      const low = s.toLowerCase();
      if (low === q) continue; // don't suggest exactly what the user typed
      if (low.startsWith(q)) starts.push(s);
      else if (low.includes(q)) contains.push(s);
      if (starts.length >= maxItems) break;
    }
    return [...starts, ...contains].slice(0, maxItems);
  }, [filter, suggestions, maxItems]);

  // Reset highlight whenever the filtered list changes.
  useEffect(() => {
    setHighlight(0);
  }, [filtered.length]);

  function commit(text) {
    onChange(text);
    onPick?.(text);
    setOpen(false);
  }

  function onKeyDown(e) {
    if (!open || filtered.length === 0) {
      // Let the parent handle Enter normally when no suggestions are open.
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlight((h) => (h + 1) % filtered.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((h) => (h - 1 + filtered.length) % filtered.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      commit(filtered[highlight]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div ref={ref} className={`relative ${className}`}>
      <input
        name={name}
        className={inputClassName}
        value={value}
        onChange={(e) => { onChange(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        autoFocus={autoFocus}
        autoComplete="off"
        role="combobox"
        aria-expanded={open && filtered.length > 0}
        aria-autocomplete="list"
      />
      {open && filtered.length > 0 && (
        <ul
          className="absolute left-0 right-0 top-[calc(100%+4px)] z-20 max-h-64 overflow-y-auto rounded-xl border border-slate-200 bg-white py-1 shadow-lg animate-fade-in"
          role="listbox"
        >
          {filtered.map((s, i) => (
            <li
              key={s}
              role="option"
              aria-selected={i === highlight}
              onMouseDown={(e) => { e.preventDefault(); commit(s); }}
              onMouseEnter={() => setHighlight(i)}
              className={`cursor-pointer px-3 py-2 text-sm transition-colors ${
                i === highlight ? "bg-violet-50 text-violet-900" : "text-slate-700 hover:bg-slate-50"
              }`}
            >
              {highlightMatch(s, filter)}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// Return the suggestion text with any matching substring wrapped in <mark>.
function highlightMatch(text, query) {
  const q = query.trim();
  if (!q) return text;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx < 0) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="rounded bg-amber-100 px-0.5 font-semibold text-amber-900">
        {text.slice(idx, idx + q.length)}
      </mark>
      {text.slice(idx + q.length)}
    </>
  );
}
