import { useState } from "react";
import type { Store } from "../store/useData";
import { COLORS } from "../store/types";

/** Rename players, pick team colors, add or remove players. */
export function PlayerEditor({ store, onDone }: { store: Store; onDone: () => void }) {
  const { data, updatePlayer, addPlayer, removePlayer } = store;
  const [newName, setNewName] = useState("");
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    const n = newName.trim();
    if (!n) return;
    addPlayer(n.slice(0, 16));
    setNewName("");
  };

  return (
    <div className="screen">
      <div className="bar">
        <h1 className="ttl">Players</h1>
        <button className="link" onClick={onDone}>
          Done
        </button>
      </div>
      {data.players.map((p) => (
        <div key={p.id} className="edit soft" style={{ "--pc": p.color } as React.CSSProperties}>
          <div className="edit-row">
            <span className="av">{p.name.slice(0, 1).toUpperCase() || "?"}</span>
            <input
              id={`name-${p.id}`}
              aria-label="Name"
              value={p.name}
              maxLength={16}
              onChange={(e) => updatePlayer({ ...p, name: e.target.value })}
            />
          </div>
          <div className="swatches" role="radiogroup" aria-label={`${p.name}'s color`}>
            {COLORS.map((c) => (
              <button
                key={c}
                role="radio"
                aria-checked={p.color === c}
                aria-label={`Color ${c}`}
                style={{ background: c }}
                onClick={() => updatePlayer({ ...p, color: c })}
              />
            ))}
          </div>
          {confirmId === p.id ? (
            <div className="row2">
              <button className="btn ghost" onClick={() => setConfirmId(null)}>
                Keep
              </button>
              <button
                className="btn danger"
                onClick={() => {
                  removePlayer(p.id);
                  setConfirmId(null);
                }}
              >
                Remove {p.name}
              </button>
            </div>
          ) : (
            <button className="link" onClick={() => setConfirmId(p.id)}>
              Remove player
            </button>
          )}
        </div>
      ))}
      <form className="edit add-form" onSubmit={add}>
        <label className="lbl" htmlFor="new-player">
          Add a player
        </label>
        <div className="edit-row">
          <input
            id="new-player"
            placeholder="Name"
            value={newName}
            maxLength={16}
            onChange={(e) => setNewName(e.target.value)}
          />
          <button className="btn ghost" type="submit" disabled={!newName.trim()}>
            Add
          </button>
        </div>
      </form>
      <p className="note">Records stay with each player, even after a rename.</p>
    </div>
  );
}
