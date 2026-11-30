import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bookmark,
  Check,
  CircleHelp,
  Headphones,
  Lightbulb,
  LoaderCircle,
  Mic,
  Pause,
  Settings2,
  Moon,
  Sun,
  Sparkles,
  X,
} from "lucide-react";
import {
  challenges,
  getYoutubeEmbedUrl,
  getYoutubeVideoAspect,
  type Challenge,
  type Format,
} from "./content/catalog";
import { en, formatLabels } from "./content/locales/en";
import {
  appCheckConfigured,
  firebaseReady,
  generateFeedback,
  generateHelp,
  warmDeviceModel,
  type Feedback,
  type HelpSuggestions,
  type InferenceModeName,
} from "./lib/firebase";
import { YouTubeFrame } from "./components/YouTubeFrame";
import { JoinConversation } from "./components/JoinConversation";
import { FeedbackSheet } from "./components/FeedbackSheet";
import type { Turn } from "./types/conversation";

type Filter = "all" | Format;
type Mode = InferenceModeName;
type Theme = "dark" | "light";
type BrowserRecognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult:
    | ((event: {
        resultIndex: number;
        results: ArrayLike<ArrayLike<{ transcript: string }>>;
      }) => void)
    | null;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  start: () => void;
  stop: () => void;
};
type SpeechWindow = Window & {
  SpeechRecognition?: new () => BrowserRecognition;
  webkitSpeechRecognition?: new () => BrowserRecognition;
};

const modes = en.preferences.modes;

function buildJoinHistory(challenge: Challenge, turns: Turn[]) {
  const cast = challenge.characters ?? [];
  const lines: Turn[] = [
    ...(challenge.openingDialogue ?? []).map((line) => {
      const character = cast.find(
        (person) => person.id === line.speaker || person.name === line.speaker,
      );
      return {
        speaker: character?.name ?? line.speaker,
        speakerId: character?.id,
        text: line.text,
      };
    }),
    ...turns,
  ];
  return lines
    .slice(-12)
    .map(
      (line) => `${line.you ? en.join.yourTurn : line.speaker}: ${line.text}`,
    )
    .join("\n");
}

function App() {
  const [filter, setFilter] = useState<Filter>("all");
  const [level, setLevel] = useState(
    () => localStorage.getItem("speakloop-level") ?? "B1",
  );
  const [mode, setMode] = useState<Mode>(
    () => (localStorage.getItem("speakloop-mode") as Mode) || "hybrid",
  );
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [theme, setTheme] = useState<Theme>(
    () => (localStorage.getItem("speakloop-theme") as Theme) || "dark",
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [recordingId, setRecordingId] = useState<string | null>(null);
  const [requestingMicId, setRequestingMicId] = useState<string | null>(null);
  const [manualEntryId, setManualEntryId] = useState<string | null>(null);
  const [micMessage, setMicMessage] = useState("");
  const [transcript, setTranscript] = useState("");
  const transcriptRef = useRef("");
  const [editingTranscript, setEditingTranscript] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [feedbackSource, setFeedbackSource] = useState<
    "ON_DEVICE" | "IN_CLOUD" | undefined
  >();
  const [feedbackError, setFeedbackError] = useState("");
  const [working, setWorking] = useState(false);
  const [modelProgress, setModelProgress] = useState<number | null>(null);
  const [hintOpenId, setHintOpenId] = useState<string | null>(null);
  const [helpLoadingId, setHelpLoadingId] = useState<string | null>(null);
  const [joinSuggestions, setJoinSuggestions] =
    useState<HelpSuggestions | null>(null);
  const [saved, setSaved] = useState<string[]>([]);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [speakingCharacterId, setSpeakingCharacterId] = useState<string | null>(
    null,
  );
  const [availableVoices, setAvailableVoices] = useState<
    SpeechSynthesisVoice[]
  >([]);
  const [joinReviewOpen, setJoinReviewOpen] = useState(false);
  const [reviewItems, setReviewItems] = useState<Feedback[]>([]);
  const [speakingSeconds, setSpeakingSeconds] = useState(0);
  const cardRefs = useRef(new Map<string, HTMLElement>());
  const feedRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<BrowserRecognition | null>(null);

  const visibleChallenges = useMemo(() => {
    if (filter === "all") return challenges;
    return challenges.filter((item) => item.format === filter);
  }, [filter]);
  const activeChallenge =
    visibleChallenges[activeIndex % visibleChallenges.length];
  const activeChallengeIdRef = useRef<string | null>(
    activeChallenge?.id ?? null,
  );
  const permissionRequestIdRef = useRef(0);
  const recognitionChallengeIdRef = useRef<string | null>(null);

  useEffect(() => {
    localStorage.setItem("speakloop-level", level);
  }, [level]);
  useEffect(() => {
    localStorage.setItem("speakloop-mode", mode);
  }, [mode]);
  useEffect(() => {
    localStorage.setItem("speakloop-theme", theme);
  }, [theme]);
  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const updateVoices = () =>
      setAvailableVoices(window.speechSynthesis.getVoices());
    updateVoices();
    window.speechSynthesis.addEventListener("voiceschanged", updateVoices);
    return () =>
      window.speechSynthesis.removeEventListener("voiceschanged", updateVoices);
  }, []);
  useEffect(() => {
    if (!recordingId) return;
    const timer = window.setInterval(
      () => setSpeakingSeconds((seconds) => seconds + 1),
      1000,
    );
    return () => window.clearInterval(timer);
  }, [recordingId]);
  useEffect(() => {
    if (activeChallengeIdRef.current === (activeChallenge?.id ?? null)) return;
    activeChallengeIdRef.current = activeChallenge?.id ?? null;
    permissionRequestIdRef.current += 1;
    setRequestingMicId(null);
    if (recognitionChallengeIdRef.current !== activeChallenge?.id) {
      const previousRecognition = recognitionRef.current;
      recognitionRef.current = null;
      recognitionChallengeIdRef.current = null;
      previousRecognition?.stop();
      setRecordingId(null);
    }
    setTurns([]);
    setReviewItems([]);
    setJoinReviewOpen(false);
    setJoinSuggestions(null);
    setModelProgress(null);
    setHintOpenId(null);
    setFeedback(null);
    setFeedbackError("");
    setTranscriptValue("");
    setEditingTranscript(false);
    setManualEntryId(null);
  }, [activeChallenge?.id]);

  function setTranscriptValue(value: string) {
    transcriptRef.current = value;
    setTranscript(value);
  }

  async function beginRecording(challenge: Challenge) {
    if (requestingMicId) return;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setSpeakingCharacterId(null);
    setFeedback(null);
    setFeedbackError("");
    setTranscriptValue("");
    setEditingTranscript(false);
    setManualEntryId(null);
    setSpeakingSeconds(0);
    setMicMessage("");
    const SpeechRecognition =
      (window as SpeechWindow).SpeechRecognition ??
      (window as SpeechWindow).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setEditingTranscript(true);
      setManualEntryId(challenge.id);
      setMicMessage(en.speech.unsupported);
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setMicMessage(en.speech.microphoneUnavailable);
      return;
    }

    // Start on-device model preparation inside the original tap, before the
    // microphone permission promise can outlive Chrome's transient activation.
    if (mode !== "cloud" && firebaseReady && appCheckConfigured) {
      setModelProgress(0);
      void warmDeviceModel(mode, (progress) => {
        if (activeChallengeIdRef.current === challenge.id)
          setModelProgress(progress);
      }).catch(() => {
        if (activeChallengeIdRef.current === challenge.id)
          setModelProgress(null);
      });
    }

    const permissionRequestId = ++permissionRequestIdRef.current;
    setRequestingMicId(challenge.id);
    let permissionStream: MediaStream | undefined;
    try {
      permissionStream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });
      permissionStream.getTracks().forEach((track) => track.stop());
      if (
        permissionRequestId !== permissionRequestIdRef.current ||
        activeChallengeIdRef.current !== challenge.id
      ) {
        return;
      }
    } catch {
      if (permissionRequestId === permissionRequestIdRef.current) {
        setRequestingMicId(null);
        setMicMessage(en.speech.allowMicrophone);
      }
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = true;
    recognition.continuous = true;
    recognition.onresult = (event) => {
      if (activeChallengeIdRef.current !== challenge.id) return;
      let words = "";
      for (let index = 0; index < event.results.length; index += 1)
        words += `${event.results[index][0].transcript} `;
      setTranscriptValue(words.trim());
    };
    recognition.onstart = () => {
      if (activeChallengeIdRef.current !== challenge.id) {
        recognition.stop();
        return;
      }
      setRequestingMicId(null);
      setRecordingId(challenge.id);
    };
    recognition.onend = () => {
      if (recognitionRef.current === recognition) {
        recognitionRef.current = null;
        recognitionChallengeIdRef.current = null;
        setRecordingId((current) =>
          current === challenge.id ? null : current,
        );
      }
    };
    recognition.onerror = (event) => {
      setRequestingMicId(null);
      setRecordingId((current) => (current === challenge.id ? null : current));
      setMicMessage(
        event.error === "not-allowed"
          ? en.speech.allowInBrowser
          : event.error === "no-speech"
            ? en.speech.noSpeech
            : en.speech.couldNotStart,
      );
    };
    recognitionRef.current = recognition;
    recognitionChallengeIdRef.current = challenge.id;
    try {
      recognition.start();
    } catch {
      recognitionRef.current = null;
      recognitionChallengeIdRef.current = null;
      setRequestingMicId(null);
      setMicMessage(en.speech.couldNotStart);
    }
  }

  async function stopRecording(challenge: Challenge) {
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    setRecordingId(null);
    if (!transcriptRef.current.trim()) {
      setEditingTranscript(true);
      return;
    }
    await submitTranscript(challenge, transcriptRef.current.trim());
  }

  async function submitTranscript(challenge: Challenge, spokenText: string) {
    if (!spokenText.trim()) return;
    if (challenge.format === "join") {
      setTurns((existing) => [
        ...existing,
        { speaker: en.join.yourTurn, text: spokenText, you: true },
      ]);
    }
    setWorking(true);
    setFeedbackError("");
    try {
      const history =
        challenge.format === "join" ? buildJoinHistory(challenge, turns) : "";
      const result = await generateFeedback({
        mode,
        format: challenge.format,
        level,
        context: challenge.context,
        question: challenge.title,
        transcript: spokenText,
        history,
        characters: challenge.characters?.map(({ id, name, personality }) => ({
          id,
          name,
          personality,
        })),
      });
      setFeedback(result.feedback);
      setFeedbackSource(result.source);
      const seconds = speakingSeconds || 1;
      const total = Number(
        localStorage.getItem("speakloop-speaking-seconds") ?? 0,
      );
      localStorage.setItem(
        "speakloop-speaking-seconds",
        String(total + seconds),
      );
      const count = Number(
        localStorage.getItem("speakloop-practice-count") ?? 0,
      );
      localStorage.setItem("speakloop-practice-count", String(count + 1));
      if (challenge.format === "join") {
        const replies = result.feedback.replies.length
          ? result.feedback.replies
          : result.feedback.conversationReply
            ? [
                {
                  speaker: result.feedback.nextSpeaker ?? "alex",
                  text: result.feedback.conversationReply,
                },
              ]
            : [];
        const namedReplies = replies.map((reply) => {
          const character = challenge.characters?.find(
            (person) =>
              person.id === reply.speaker ||
              person.name.toLowerCase() === reply.speaker.toLowerCase(),
          );
          return {
            speaker: character?.name ?? en.join.defaultFriend,
            speakerId: character?.id,
            text: reply.text,
          };
        });
        setTurns((existing) => [...existing, ...namedReplies]);
        setReviewItems((existing) => [...existing, result.feedback]);
        setFeedback(null);
        namedReplies.forEach((reply) => speakAsFriend(reply, challenge));
      }
    } catch (error) {
      setFeedbackError(
        error instanceof Error ? error.message : en.feedback.unavailable,
      );
    } finally {
      setWorking(false);
    }
  }

  function speakAsFriend(reply: Turn, challenge: Challenge) {
    if (!("speechSynthesis" in window)) return;
    const character = challenge.characters?.find(
      (person) => person.id === reply.speakerId,
    );
    const utterance = new SpeechSynthesisUtterance(reply.text);
    utterance.lang = "en-US";
    utterance.pitch = character?.voice.pitch ?? 1;
    utterance.rate = character?.voice.rate ?? 1;
    const englishVoices = availableVoices.filter((voice) =>
      voice.lang.toLowerCase().startsWith("en"),
    );
    const voicePattern =
      character?.voice.gender === "female"
        ? /female|woman|samantha|victoria|karen|moira|tessa|zira|jenny|aria|emma|ava|allison|susan|fiona|serena|kate|natasha|olivia/i
        : /male|man|alex|daniel|david|fred|george|james|mark|guy|andrew|brian|tom|oliver|aaron|lee/i;
    const matchingVoice = englishVoices.find((voice) =>
      voicePattern.test(voice.name),
    );
    if (matchingVoice) utterance.voice = matchingVoice;
    utterance.onstart = () => setSpeakingCharacterId(reply.speakerId ?? null);
    utterance.onend = () => setSpeakingCharacterId(null);
    utterance.onerror = () => setSpeakingCharacterId(null);
    window.speechSynthesis.speak(utterance);
  }

  function openHelp(challenge: Challenge) {
    if (hintOpenId === challenge.id) {
      setHintOpenId(null);
      return;
    }
    setHintOpenId(challenge.id);
    setJoinSuggestions(null);
    if (challenge.format !== "join") return;

    const fallback = {
      simple: challenge.hint,
      natural: en.join.defaultNatural,
      keepGoing: en.join.defaultKeepGoing,
    };
    if (!firebaseReady || !appCheckConfigured) {
      setJoinSuggestions(fallback);
      return;
    }

    setHelpLoadingId(challenge.id);
    const history = buildJoinHistory(challenge, turns);
    void generateHelp({
      mode,
      level,
      context: challenge.context,
      question: challenge.title,
      history,
    })
      .then(({ suggestions }) => setJoinSuggestions(suggestions))
      .catch(() => setJoinSuggestions(fallback))
      .finally(() => setHelpLoadingId(null));
  }

  function toggleMic(challenge: Challenge) {
    if (recordingId === challenge.id) void stopRecording(challenge);
    else if (requestingMicId !== challenge.id) void beginRecording(challenge);
  }

  function updateActiveCard() {
    const feed = feedRef.current;
    if (!feed) return;
    const nextIndex = Math.max(
      0,
      Math.min(
        visibleChallenges.length - 1,
        Math.round(feed.scrollTop / feed.clientHeight),
      ),
    );
    setActiveIndex(nextIndex);
  }

  function skipToNext() {
    const next =
      visibleChallenges[(activeIndex + 1) % visibleChallenges.length];
    cardRefs.current
      .get(next.id)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="app-shell" data-theme={theme}>
      <header className="topbar">
        <a className="wordmark" href="#top" aria-label={en.nav.home}>
          speakloop<span>.</span>
        </a>
        <nav className="format-tabs" aria-label={en.nav.chooseFeed}>
          {(Object.keys(formatLabels) as Filter[]).map((key) => (
            <button
              key={key}
              className={filter === key ? "tab active" : "tab"}
              onClick={() => {
                setFilter(key);
                setActiveIndex(0);
              }}
            >
              {formatLabels[key]}
            </button>
          ))}
        </nav>
        <div className="top-actions">
          <button
            className="icon-button theme-toggle"
            aria-label={theme === "dark" ? en.nav.lightTheme : en.nav.darkTheme}
            title={theme === "dark" ? en.nav.lightTheme : en.nav.darkTheme}
            onClick={() =>
              setTheme((current) => (current === "dark" ? "light" : "dark"))
            }
          >
            {theme === "dark" ? <Sun size={19} /> : <Moon size={18} />}
          </button>
          <button
            className="icon-button"
            aria-label={en.nav.settings}
            onClick={() => setSettingsOpen(true)}
          >
            <Settings2 size={20} />
          </button>
        </div>
      </header>
      <main className="main-layout" id="top">
        <section className="feed-column" aria-label={en.nav.speakingFeed}>
          <div
            className="feed-scroll"
            key={filter}
            ref={feedRef}
            onScroll={updateActiveCard}
          >
            {visibleChallenges.map((challenge, index) => {
              const isActive = index === activeIndex;
              const videoSrc =
                challenge.format !== "join" && challenge.videoUrl && isActive
                  ? getYoutubeEmbedUrl(challenge.videoUrl, activeIndex > 0)
                  : undefined;
              return (
                <article
                  className="challenge-card"
                  key={challenge.id}
                  ref={(element) => {
                    if (element) cardRefs.current.set(challenge.id, element);
                    else cardRefs.current.delete(challenge.id);
                  }}
                  data-index={index}
                >
                  <div
                    className="media-stage"
                    style={{
                      backgroundImage: `url("${challenge.image}")`,
                    }}
                  >
                    {videoSrc ? (
                      <YouTubeFrame
                        src={videoSrc}
                        title={challenge.title}
                        aspect={
                          challenge.videoAspect ??
                          getYoutubeVideoAspect(challenge.videoUrl ?? "")
                        }
                        ducked={recordingId === challenge.id}
                      />
                    ) : null}
                    <div className="media-top">
                      {challenge.format === "join" && (
                        <span className="live-tag">{en.join.label}</span>
                      )}
                      <button
                        className={
                          saved.includes(challenge.id)
                            ? "media-icon saved"
                            : "media-icon"
                        }
                        aria-label={en.action.savePrompt}
                        onClick={() =>
                          setSaved((items) =>
                            items.includes(challenge.id)
                              ? items.filter((id) => id !== challenge.id)
                              : [...items, challenge.id],
                          )
                        }
                      >
                        <Bookmark
                          size={18}
                          fill={
                            saved.includes(challenge.id)
                              ? "currentColor"
                              : "none"
                          }
                        />
                      </button>
                    </div>
                    <div className="media-caption">
                      <span className="topic-tag">{challenge.topic}</span>
                    </div>
                  </div>
                  <div className="challenge-content">
                    <div className="challenge-heading">
                      <div className="prompt-copy">
                        <div className="format-label">
                          <span className={`format-dot ${challenge.format}`} />
                          {challenge.format === "join"
                            ? en.join.label
                            : challenge.format.toUpperCase()}{" "}
                          <i>·</i> {challenge.level}
                        </div>
                        <h3>{challenge.title}</h3>
                        {challenge.format !== "join" && (
                          <p>{challenge.prompt}</p>
                        )}
                      </div>
                    </div>
                    {challenge.format === "join" && (
                      <JoinConversation
                        challenge={challenge}
                        turns={turns}
                        activeSpeakerId={speakingCharacterId}
                        working={working}
                        liveTranscript={
                          recordingId === challenge.id ? transcript : ""
                        }
                      />
                    )}
                    <div className="practice-controls">
                      <button
                        className="hint-button"
                        onClick={() => openHelp(challenge)}
                        aria-label={en.action.help}
                      >
                        <Lightbulb size={20} />
                        <span>{en.action.helpShort}</span>
                      </button>
                      <button
                        className={`mic-button ${recordingId === challenge.id ? "recording" : ""}`}
                        onClick={() => toggleMic(challenge)}
                        aria-label={
                          recordingId === challenge.id
                            ? en.action.finishSpeaking
                            : en.action.startSpeaking
                        }
                        disabled={working || requestingMicId !== null}
                      >
                        {working || requestingMicId === challenge.id ? (
                          <LoaderCircle className="spin" size={25} />
                        ) : recordingId === challenge.id ? (
                          <Pause size={24} fill="currentColor" />
                        ) : (
                          <Mic size={25} />
                        )}
                      </button>
                      {challenge.format === "join" && (
                        <button
                          className="review-link"
                          onClick={() => setJoinReviewOpen(true)}
                        >
                          End &amp; review
                        </button>
                      )}
                    </div>
                    <div className="mic-caption">
                      {recordingId === challenge.id
                        ? en.speech.listening(
                            String(speakingSeconds).padStart(2, "0"),
                          )
                        : requestingMicId === challenge.id
                          ? en.speech.waiting
                          : working && challenge.format === "join"
                            ? en.speech.replying
                            : challenge.format === "join"
                              ? en.speech.joinPrompt
                              : manualEntryId === challenge.id
                                ? en.speech.typeResponse
                                : en.speech.tapSpeak}
                    </div>
                    {micMessage && activeChallenge.id === challenge.id && (
                      <div className="mic-message" role="status">
                        {micMessage}
                      </div>
                    )}
                    {modelProgress !== null && (
                      <div className="model-status">
                        <span className="status-dot" />
                        {modelProgress === 100
                          ? en.speech.deviceReady
                          : en.speech.preparingDevice(
                              modelProgress ?? undefined,
                            )}
                      </div>
                    )}
                    {hintOpenId === challenge.id &&
                      (challenge.format === "join" ? (
                        <div className="hint-card join-help-card">
                          <span className="hint-kicker">
                            {en.join.helpTitle}
                          </span>
                          {helpLoadingId === challenge.id ? (
                            <p>{en.join.findingHelp}</p>
                          ) : (
                            <div className="help-suggestions">
                              <p>
                                <small>{en.join.simple}</small>
                                <span>
                                  {joinSuggestions?.simple ?? challenge.hint}
                                </span>
                              </p>
                              <p>
                                <small>{en.join.natural}</small>
                                <span>
                                  {joinSuggestions?.natural ??
                                    en.join.defaultNatural}
                                </span>
                              </p>
                              <p>
                                <small>{en.join.keepGoing}</small>
                                <span>
                                  {joinSuggestions?.keepGoing ??
                                    en.join.defaultKeepGoing}
                                </span>
                              </p>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="hint-card">
                          <span className="hint-kicker">
                            {en.action.helpShort}
                          </span>
                          <p>{challenge.hint}</p>
                        </div>
                      ))}
                    {editingTranscript &&
                      (recordingId === challenge.id ||
                        manualEntryId === challenge.id) && (
                        <div className="transcript-editor">
                          <label htmlFor={`transcript-${challenge.id}`}>
                            Your words
                          </label>
                          <textarea
                            id={`transcript-${challenge.id}`}
                            value={transcript}
                            onChange={(event) =>
                              setTranscriptValue(event.target.value)
                            }
                            placeholder={en.action.typePlaceholder}
                            rows={3}
                          />
                          <div className="editor-actions">
                            <button
                              className="text-button"
                              onClick={() => {
                                setRecordingId(null);
                                setManualEntryId(null);
                                setEditingTranscript(false);
                              }}
                            >
                              {en.action.cancel}
                            </button>
                            <button
                              className="small-primary"
                              onClick={() => {
                                setRecordingId(null);
                                setManualEntryId(null);
                                setEditingTranscript(false);
                                void submitTranscript(
                                  challenge,
                                  transcriptRef.current,
                                );
                              }}
                            >
                              {en.action.getFeedback}
                            </button>
                          </div>
                        </div>
                      )}
                    {feedbackError && activeChallenge.id === challenge.id && (
                      <div className="inline-error">
                        <CircleHelp size={16} />
                        {feedbackError}
                        <button onClick={() => setFeedbackError("")}>
                          {en.action.dismiss}
                        </button>
                      </div>
                    )}
                    {feedback &&
                      activeChallenge.id === challenge.id &&
                      challenge.format !== "join" && (
                        <FeedbackSheet
                          feedback={feedback}
                          source={feedbackSource}
                          onRetry={() => {
                            setFeedback(null);
                            void beginRecording(challenge);
                          }}
                          onContinue={skipToNext}
                        />
                      )}
                  </div>
                </article>
              );
            })}
            <div className="end-of-feed">
              <span className="end-mark">↗</span>
              <strong>{en.endOfFeed.title}</strong>
              <p>{en.endOfFeed.prompt}</p>
              <button
                className="text-button"
                onClick={() =>
                  cardRefs.current
                    .get(visibleChallenges[0].id)
                    ?.scrollIntoView({ behavior: "smooth" })
                }
              >
                {en.action.backToBeginning}
              </button>
            </div>
          </div>
        </section>
      </main>
      {settingsOpen && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSettingsOpen(false);
          }}
        >
          <section
            className="settings-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="settings-title"
          >
            <div className="modal-head">
              <div>
                <h2 id="settings-title">{en.preferences.title}</h2>
              </div>
              <button
                className="icon-button"
                onClick={() => setSettingsOpen(false)}
                aria-label={en.action.closeSettings}
              >
                <X size={20} />
              </button>
            </div>
            <label className="setting-label">{en.preferences.level}</label>
            <div className="level-options">
              {["A1", "A2", "B1", "B2"].map((value) => (
                <button
                  key={value}
                  className={
                    level === value ? "level-option chosen" : "level-option"
                  }
                  onClick={() => setLevel(value)}
                >
                  {value}
                </button>
              ))}
            </div>
            <label className="setting-label">{en.preferences.feedback}</label>
            <div className="mode-options">
              {modes.map((item) => (
                <button
                  key={item.id}
                  className={
                    mode === item.id ? "mode-option chosen" : "mode-option"
                  }
                  onClick={() => setMode(item.id)}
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
            <button
              className="modal-done"
              onClick={() => setSettingsOpen(false)}
            >
              {en.action.done}
            </button>
          </section>
        </div>
      )}
      {joinReviewOpen && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setJoinReviewOpen(false);
          }}
        >
          <section
            className="settings-modal review-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="review-title"
          >
            <div className="modal-head">
              <div>
                <span className="eyebrow">{en.recap.eyebrow}</span>
                <h2 id="review-title">{en.recap.title}</h2>
              </div>
              <button
                className="icon-button"
                onClick={() => setJoinReviewOpen(false)}
                aria-label={en.action.closeRecap}
              >
                <X size={20} />
              </button>
            </div>
            <p className="review-intro">{en.recap.intro}</p>
            {reviewItems.length ? (
              reviewItems.slice(-2).map((item, index) => (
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
            {reviewItems.at(-1)?.newExpression && (
              <div className="expression-card">
                <span className="eyebrow">{en.recap.expression}</span>
                <strong>{reviewItems.at(-1)?.newExpression}</strong>
                <p>{reviewItems.at(-1)?.expressionMeaning}</p>
              </div>
            )}
            <button
              className="modal-done"
              onClick={() => setJoinReviewOpen(false)}
            >
              {en.action.backConversation}
            </button>
          </section>
        </div>
      )}
    </div>
  );
}

export default App;
