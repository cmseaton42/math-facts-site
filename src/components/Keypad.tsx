const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "back", "0", "enter"];

/** Big touch keys. Physical keyboards work too (handled in useRound). */
export function Keypad({ onKey }: { onKey: (k: string) => void }) {
  return (
    <div className="pad" role="group" aria-label="Number pad">
      {KEYS.map((k) => (
        <button
          key={k}
          className={k === "enter" ? "go" : k === "back" ? "del" : ""}
          aria-label={k === "back" ? "Delete" : k === "enter" ? "Check answer" : k}
          onPointerDown={(e) => {
            e.preventDefault();
            onKey(k);
          }}
          onKeyDown={(e) => {
            // Keyboard focus on a key should not double-type through Enter/Space.
            if (e.key === " " || e.key === "Enter") e.preventDefault();
          }}
        >
          {k === "back" ? "⌫" : k === "enter" ? "✓" : k}
        </button>
      ))}
    </div>
  );
}
