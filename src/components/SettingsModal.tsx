import { Check, Headphones, X } from "lucide-react";
import { learnerLevels, type LearnerLevel, type LevelPreference } from "../content/config";
import { en } from "../content/locales/en";
import { appCheckConfigured, firebaseReady, type InferenceModeName } from "../lib/firebase";
import { useDialogAccessibility } from "./useDialogAccessibility";

export function SettingsModal({
  level,
  autoLevel,
  mode,
  onLevelChange,
  onModeChange,
  onClose,
}: {
  level: LevelPreference;
  autoLevel: LearnerLevel;
  mode: InferenceModeName;
  onLevelChange: (level: LevelPreference) => void;
  onModeChange: (mode: InferenceModeName) => void;
  onClose: () => void;
}) {
  const dialogRef = useDialogAccessibility<HTMLElement>(onClose);

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={dialogRef}
        className="settings-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        tabIndex={-1}
      >
        <div className="modal-head">
          <div>
            <h2 id="settings-title">{en.preferences.title}</h2>
          </div>
          <button
            className="icon-button"
            onClick={onClose}
            aria-label={en.action.closeSettings}
          >
            <X size={20} />
          </button>
        </div>
        <label className="setting-label">{en.preferences.level}</label>
        <div className="level-options">
          <button
            className={level === "auto" ? "level-option chosen" : "level-option"}
            onClick={() => onLevelChange("auto")}
          >
            {en.preferences.autoLevel}
          </button>
          {learnerLevels.map((value) => (
            <button
              key={value}
              className={
                level === value ? "level-option chosen" : "level-option"
              }
              onClick={() => onLevelChange(value)}
            >
              {value}
            </button>
          ))}
        </div>
        {level === "auto" && (
          <p className="auto-level-note">
            {en.preferences.autoLevelDetail(autoLevel)}
          </p>
        )}
        <label className="setting-label">{en.preferences.feedback}</label>
        <div className="mode-options">
          {en.preferences.modes.map((item) => (
            <button
              key={item.id}
              className={
                mode === item.id ? "mode-option chosen" : "mode-option"
              }
              onClick={() => onModeChange(item.id)}
            >
              <span className="radio-dot" />
              <span>
                <strong>{item.title}</strong>
                <small>{item.detail}</small>
              </span>
              {mode === item.id && <Check size={17} />}
            </button>
          ))}
        </div>
        <div className="settings-foot">
          <span className="privacy-symbol">
            <Headphones size={17} />
          </span>
          <div className="settings-copy">
            <p>{en.preferences.privacy}</p>
            <p className="settings-readiness">
              {firebaseReady && appCheckConfigured
                ? en.preferences.feedbackReady
                : en.preferences.feedbackUnavailable}
            </p>
          </div>
        </div>
        <button className="modal-done" onClick={onClose}>
          {en.action.done}
        </button>
      </section>
    </div>
  );
}
