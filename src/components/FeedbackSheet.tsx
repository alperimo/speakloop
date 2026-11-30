import { Lightbulb, Mic, Sparkles, Volume2 } from "lucide-react";
import { en } from "../content/locales/en";
import { learningConfig } from "../content/config";
import type { Feedback } from "../lib/firebase";

function sentenceDiff(original: string, improved: string) {
  const before = original.match(/\s+|[^\s]+/g) ?? [];
  const after = improved.match(/\s+|[^\s]+/g) ?? [];
  const sameSpokenWord = (left: string, right: string) =>
    left.replace(/[\p{P}\p{S}]/gu, "").toLocaleLowerCase() ===
    right.replace(/[\p{P}\p{S}]/gu, "").toLocaleLowerCase();
  const rows = before.length + 1;
  const columns = after.length + 1;
  const table = Array.from({ length: rows }, () =>
    Array<number>(columns).fill(0),
  );
  for (let i = before.length - 1; i >= 0; i -= 1) {
    for (let j = after.length - 1; j >= 0; j -= 1) {
      table[i][j] = sameSpokenWord(before[i], after[j])
        ? table[i + 1][j + 1] + 1
        : Math.max(table[i + 1][j], table[i][j + 1]);
    }
  }
  const oldParts: { text: string; changed?: boolean }[] = [];
  const newParts: { text: string; changed?: boolean }[] = [];
  let i = 0;
  let j = 0;
  while (i < before.length || j < after.length) {
    if (
      i < before.length &&
      j < after.length &&
      sameSpokenWord(before[i], after[j])
    ) {
      oldParts.push({ text: before[i] });
      newParts.push({ text: after[j] });
      i += 1;
      j += 1;
    } else if (
      i < before.length &&
      (j >= after.length || table[i + 1][j] >= table[i][j + 1])
    ) {
      oldParts.push({ text: before[i], changed: true });
      i += 1;
    } else {
      newParts.push({ text: after[j], changed: true });
      j += 1;
    }
  }
  return { oldParts, newParts };
}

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
  const diff = feedback.hasError
    ? sentenceDiff(feedback.original, feedback.improved)
    : null;

  function speakText() {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(feedback.improved);
    utterance.lang = learningConfig.speechSynthesisLanguage;
    const language = learningConfig.speechSynthesisLanguage
      .split("-")[0]
      .toLowerCase();
    const voices = window.speechSynthesis
      .getVoices()
      .filter((voice) => voice.lang.toLowerCase().startsWith(language));
    utterance.voice =
      voices.find((voice) => voice.localService) ?? voices[0] ?? null;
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
        {feedback.hasError ? (
          <>
            <span className="eyebrow">{en.feedback.youSaid}</span>
            <p className="original-sentence">
              {diff?.oldParts.map((part, index) =>
                part.changed ? (
                  <del key={index}>{part.text}</del>
                ) : (
                  <span key={index}>{part.text}</span>
                ),
              )}
            </p>
            <span className="eyebrow improved-label">
              {en.feedback.tryThis}
            </span>
          </>
        ) : (
          <span className="eyebrow">{en.feedback.betterWay}</span>
        )}
        <p className="improved-sentence">
          {diff
            ? diff.newParts.map((part, index) =>
                part.changed ? (
                  <ins key={index}>{part.text}</ins>
                ) : (
                  <span key={index}>{part.text}</span>
                ),
              )
            : feedback.improved}
        </p>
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
