import { factText } from "../game/facts";
import type { ReviewItem } from "../store/types";

/** The facts to review, as they were shown, each marked missed or with its time. */
export function ReviewChips({
  items,
  title = "To review",
}: {
  items: ReviewItem[];
  title?: string;
}) {
  return (
    <>
      <div className="lbl">{title}</div>
      <div className="miss">
        {items.map((it) => (
          <span key={factText(it.fact)} className={it.missed ? "" : "slow"}>
            {factText(it.fact, it.flip)}
            <small>{it.missed ? "missed" : `${(it.ms / 1000).toFixed(1)}s`}</small>
          </span>
        ))}
      </div>
    </>
  );
}
