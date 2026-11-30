import { Lightbulb, Mic, Sparkles, Volume2 } from "lucide-react";
import { en } from "../content/locales/en";
import { learningConfig } from "../content/config";
import type { Feedback } from "../lib/firebase";

export function FeedbackSheet({
  feedback,
  source,
  onRetry,
  onContinue,
}: {
  feedback: Feedback;
  source?: "ON_DEVICE" | "IN_CLOUD";
  onRetry: () => void;
  onContinue: () => void;
}) {
  function speakText() {
    const utterance = new SpeechSynthesisUtterance(feedback.improved);
    utterance.lang = learningConfig.speechSynthesisLanguage;
    window.speechSynthesis.speak(utterance);
  }

  return (
    <section className="feedback-sheet" aria-live="polite">
      <div className="sheet-handle" />
      <div className="feedback-title">
        <span className="success-icon">
          <Sparkles size={17} />
        </span>
        <h4>{feedback.encouragement || en.feedback.encouragement}</h4>
      </div>
      <div className="feedback-body">
        <span className="eyebrow">{en.feedback.betterWay}</span>
        <p className="improved-sentence">{feedback.improved}</p>
        {feedback.tip && <p className="quick-tip">{feedback.tip}</p>}
      </div>
      {feedback.newExpression && (
        <div className="expression-inline">
          <Lightbulb size={17} />
          <span>
            <small>{en.feedback.newExpression}</small>
            <strong>{feedback.newExpression}</strong>
            {feedback.expressionMeaning && (
              <em>{feedback.expressionMeaning}</em>
            )}
          </span>
        </div>
      )}
      <button className="listen-button" onClick={speakText}>
        <Volume2 size={17} /> {en.action.hearSentence}
      </button>
      <div className="feedback-actions">
        <button className="retry-button" onClick={onRetry}>
          <Mic size={17} /> {en.action.tryAgain}
        </button>
        <button className="continue-button" onClick={onContinue}>
          {en.action.keepScrolling}
        </button>
      </div>
      <div className="source-note">
        {source === "ON_DEVICE"
          ? en.feedback.onDevice
          : source === "IN_CLOUD"
            ? en.feedback.inCloud
            : en.feedback.label}{" "}
        <span>·</span> {en.feedback.progress}
      </div>
    </section>
  );
}
