import { Sparkles, X } from "lucide-react";
import { en } from "../content/locales/en";
import type { Feedback } from "../lib/firebase";
import { useDialogAccessibility } from "./useDialogAccessibility";

export function ConversationReviewModal({
  items,
  speakingSeconds,
  responseCount,
  onClose,
}: {
  items: Feedback[];
  speakingSeconds: number;
  responseCount: number;
  onClose: () => void;
}) {
  const latest = items.at(-1);
  const dialogRef = useDialogAccessibility<HTMLElement>(onClose);
  const minutes = Math.floor(speakingSeconds / 60);
  const seconds = speakingSeconds % 60;

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={dialogRef}
        className="settings-modal review-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="review-title"
        tabIndex={-1}
      >
        <div className="modal-head">
          <div>
            <span className="eyebrow">{en.recap.eyebrow}</span>
            <h2 id="review-title">{en.recap.title}</h2>
          </div>
          <button
            className="icon-button"
            onClick={onClose}
            aria-label={en.action.closeRecap}
          >
            <X size={20} />
          </button>
        </div>
        <p className="review-intro">{en.recap.intro}</p>
        <div className="review-stats">
          <div>
            <span>{en.recap.speakingTime}</span>
            <strong>{en.recap.duration(minutes, seconds)}</strong>
          </div>
          <div>
            <span>{en.recap.responses}</span>
            <strong>{responseCount}</strong>
          </div>
        </div>
        {items.length ? (
          items.slice(-2).map((item, index) => (
            <div className="review-item" key={`${item.improved}-${index}`}>
              <span className="eyebrow">{en.recap.naturalWay}</span>
              <p className="review-original">{item.original}</p>
              <p className="review-improved">{item.improved}</p>
              {item.tip && <small>{item.tip}</small>}
            </div>
          ))
        ) : (
          <div className="empty-review">
            <Sparkles size={20} />
            <p>{en.recap.empty}</p>
          </div>
        )}
        {latest?.newExpression && (
          <div className="expression-card">
            <span className="eyebrow">{en.recap.expression}</span>
            <strong>{latest.newExpression}</strong>
            <p>{latest.expressionMeaning}</p>
          </div>
        )}
        <button className="modal-done" onClick={onClose}>
          {en.action.backConversation}
        </button>
      </section>
    </div>
  );
}
