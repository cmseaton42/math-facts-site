import type { ReactNode } from "react";
import type { Store } from "../store/useData";

/** Logo on the left; a mute toggle plus any extra buttons on the right. */
export function TopBar({ store, children }: { store: Store; children?: ReactNode }) {
  const muted = store.data.muted;
  return (
    <div className="bar">
      <span className="logo">
        FACT <b>SPRINT</b>
      </span>
      <span className="bar-r">
        <button
          className="link"
          aria-label={muted ? "Turn sound on" : "Turn sound off"}
          onClick={() => store.setMuted(!muted)}
        >
          {muted ? "Sound off" : "Sound on"}
        </button>
        {children}
      </span>
    </div>
  );
}
