import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bookmark,
  CircleHelp,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  LoaderCircle,
  Mic,
  Pause,
  Settings2,
  Moon,
  Sun,
} from "lucide-react";
import {
  challenges,
  getYoutubeEmbedUrl,
  getYoutubeVideoAspect,
  type Challenge,
  type Format,
} from "./content/catalog";
import {
  learnerLevels,
  learningConfig,
  type LearnerLevel,
  type LevelPreference,
} from "./content/config";
import { en, formatLabels } from "./content/locales/en";
import {
  appCheckConfigured,
  firebaseReady,
  generateFeedback,
  generateHelp,
  warmDeviceModel,
  synthesizeSpeech,
  type Feedback,
  type HelpSuggestions,
  type InferenceModeName,
} from "./lib/firebase";
import { YouTubeFrame } from "./components/YouTubeFrame";
import { JoinConversation } from "./components/JoinConversation";
import { FeedbackSheet } from "./components/FeedbackSheet";
import { SettingsModal } from "./components/SettingsModal";
import { ConversationReviewModal } from "./components/ConversationReviewModal";
import type { Turn } from "./types/conversation";

type Filter = "all" | Format;
type Mode = InferenceModeName;
type Theme = "dark" | "light";
type BrowserRecognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  processLocally?: boolean;
  maxAlternatives?: number;
  unspokenPunctuation?: boolean;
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
  SpeechRecognition?: BrowserRecognitionConstructor;
  webkitSpeechRecognition?: BrowserRecognitionConstructor;
};
type BrowserRecognitionConstructor = {
  new (): BrowserRecognition;
  available?: (options: {
    langs: string[];
    processLocally: boolean;
  }) => Promise<string>;
};

const levelRank = (value: LearnerLevel) => learnerLevels.indexOf(value);
function shiftLevel(value: LearnerLevel, amount: number): LearnerLevel {
  return learnerLevels[
    Math.max(0, Math.min(learnerLevels.length - 1, levelRank(value) + amount))
  ];
}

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
  const [level, setLevel] = useState<LevelPreference>(() => {
    const saved = localStorage.getItem("speakloop-level-preference");
    return saved === "auto" || learnerLevels.includes(saved as LearnerLevel)
      ? (saved as LevelPreference)
      : learningConfig.defaultLevel;
  });
  const [autoLevel, setAutoLevel] = useState<LearnerLevel>(() => {
    const saved = localStorage.getItem("speakloop-auto-level");
    return learnerLevels.includes(saved as LearnerLevel)
      ? (saved as LearnerLevel)
      : learningConfig.autoStartingLevel;
  });
  const [mode, setMode] = useState<Mode>(
    () => (localStorage.getItem("speakloop-mode") as Mode) || "hybrid",
  );
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [theme, setTheme] = useState<Theme>(
    () => (localStorage.getItem("speakloop-theme") as Theme) || "dark",
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [feedCycles, setFeedCycles] = useState(1);
  const [collapsedPromptIds, setCollapsedPromptIds] = useState(
    () => new Set<string>(),
  );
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
  const [saved, setSaved] = useState<string[]>(() => {
    try {
      const value: unknown = JSON.parse(
        localStorage.getItem("speakloop-saved-prompts") ?? "[]",
      );
      const challengeIds = new Set(challenges.map((challenge) => challenge.id));
      return Array.isArray(value)
        ? value.filter(
            (id): id is string =>
              typeof id === "string" && challengeIds.has(id),
          )
        : [];
    } catch {
      return [];
    }
  });
  const [turns, setTurns] = useState<Turn[]>([]);
  const [speakingCharacterId, setSpeakingCharacterId] = useState<string | null>(
    null,
  );
  const [availableVoices, setAvailableVoices] = useState<
    SpeechSynthesisVoice[]
  >([]);
  const [joinReviewOpen, setJoinReviewOpen] = useState(false);
  const [reviewItems, setReviewItems] = useState<Feedback[]>([]);
  const [joinSpeakingSeconds, setJoinSpeakingSeconds] = useState(0);
  const [speakingSeconds, setSpeakingSeconds] = useState(0);
  const cardRefs = useRef(new Map<number, HTMLElement>());
  const feedRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<BrowserRecognition | null>(null);
  const friendAudioRef = useRef<HTMLAudioElement | null>(null);
  const friendAudioCancelRef = useRef<(() => void) | null>(null);
  const friendSpeechRunRef = useRef(0);
  const playedOpeningIdsRef = useRef(new Set<string>());
  const hasScrolledFeedRef = useRef(false);
  const previousActiveIndexRef = useRef(0);
  const answeredChallengeIdsRef = useRef(new Set<string>());
  const skipStreakRef = useRef(0);
  const successStreakRef = useRef(0);
  const correctionStreakRef = useRef(0);

  const visibleChallenges = useMemo(() => {
    const byFormat =
      filter === "all"
        ? challenges
        : challenges.filter((item) => item.format === filter);
    const targetLevel = level === "auto" ? autoLevel : level;
    const adapted = byFormat.filter(
      (item) => levelRank(item.level) <= levelRank(targetLevel),
    );
    if (adapted.length) return adapted;

    const easiestLevel = byFormat.reduce(
      (easiest, item) =>
        levelRank(item.level) < levelRank(easiest) ? item.level : easiest,
      byFormat[0]?.level ?? targetLevel,
    );
    return byFormat.filter((item) => item.level === easiestLevel);
  }, [filter, level, autoLevel]);
  const feedChallenges = useMemo(
    () => Array.from({ length: feedCycles }, () => visibleChallenges).flat(),
    [feedCycles, visibleChallenges],
  );
  const previousVisibleChallengesRef = useRef(visibleChallenges);
  const activeChallenge =
    visibleChallenges[activeIndex % visibleChallenges.length];
  const activeChallengeIdRef = useRef<string | null>(
    activeChallenge?.id ?? null,
  );
  const permissionRequestIdRef = useRef(0);
  const recognitionChallengeIdRef = useRef<string | null>(null);

  useEffect(() => {
    localStorage.setItem("speakloop-level-preference", level);
  }, [level]);
  useEffect(() => {
    localStorage.setItem("speakloop-auto-level", autoLevel);
  }, [autoLevel]);
  useEffect(() => {
    const activeId = activeChallengeIdRef.current;
    const previousDeckLength = Math.max(
      previousVisibleChallengesRef.current.length,
      1,
    );
    const currentCycle = Math.floor(activeIndex / previousDeckLength);
    const matchingIndex = visibleChallenges.findIndex(
      (challenge) => challenge.id === activeId,
    );

    let deckIndex = matchingIndex;
    if (deckIndex < 0) {
      const previousChallenge = challenges.find(
        (challenge) => challenge.id === activeId,
      );
      deckIndex = previousChallenge
        ? visibleChallenges.reduce(
            (closestIndex, challenge, index) =>
              Math.abs(
                levelRank(challenge.level) - levelRank(previousChallenge.level),
              ) <
              Math.abs(
                levelRank(visibleChallenges[closestIndex].level) -
                  levelRank(previousChallenge.level),
              )
                ? index
                : closestIndex,
            0,
          )
        : 0;
    }

    const nextIndex = currentCycle * visibleChallenges.length + deckIndex;
    previousVisibleChallengesRef.current = visibleChallenges;
    setFeedCycles((cycles) =>
      Math.max(cycles, Math.floor(nextIndex / visibleChallenges.length) + 1),
    );
    previousActiveIndexRef.current = nextIndex;
    setActiveIndex(nextIndex);
    const nextChallenge = visibleChallenges[nextIndex];
    if (nextChallenge) {
      requestAnimationFrame(() =>
        cardRefs.current
          .get(nextIndex)
          ?.scrollIntoView({ behavior: "instant", block: "start" }),
      );
    }
  }, [autoLevel, filter, level]);
  useEffect(() => {
    localStorage.setItem("speakloop-mode", mode);
  }, [mode]);
  useEffect(() => {
    localStorage.setItem("speakloop-theme", theme);
  }, [theme]);
  useEffect(() => {
    localStorage.setItem("speakloop-saved-prompts", JSON.stringify(saved));
  }, [saved]);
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

  function lowerAutoLevel() {
    if (level !== "auto") return;
    setAutoLevel((current) => shiftLevel(current, -1));
  }

  function raiseAutoLevel() {
    if (level !== "auto") return;
    setAutoLevel((current) => shiftLevel(current, 1));
  }
  useEffect(() => {
    if (activeChallengeIdRef.current === (activeChallenge?.id ?? null)) return;
    activeChallengeIdRef.current = activeChallenge?.id ?? null;
    cancelFriendSpeech();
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
    setJoinSpeakingSeconds(0);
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

  useEffect(() => {
    if (
      activeChallenge?.format !== "join" ||
      !activeChallenge.openingDialogue?.length
    )
      return;
    const visitId = `${activeChallenge.id}:${activeIndex}`;
    if (playedOpeningIdsRef.current.has(visitId)) return;
    playedOpeningIdsRef.current.add(visitId);
    const openingTurns = activeChallenge.openingDialogue.map((line) => {
      const character = activeChallenge.characters?.find(
        (person) => person.id === line.speaker || person.name === line.speaker,
      );
      return {
        speaker: character?.name ?? line.speaker,
        speakerId: character?.id,
        text: line.text,
      };
    });
    void playFriendReplies(openingTurns, activeChallenge);
  }, [activeChallenge?.id, activeIndex]);

  function setTranscriptValue(value: string) {
    transcriptRef.current = value;
    setTranscript(value);
  }

  async function beginRecording(challenge: Challenge) {
    if (requestingMicId) return;
    cancelFriendSpeech();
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
    recognition.lang = learningConfig.speechRecognitionLanguage;
    recognition.interimResults = true;
    recognition.continuous = true;
    recognition.maxAlternatives = 1;
    recognition.unspokenPunctuation = false;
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
      if (
        typeof SpeechRecognition.available === "function" &&
        "processLocally" in recognition
      ) {
        try {
          const localAvailability = await SpeechRecognition.available({
            langs: [learningConfig.speechRecognitionLanguage],
            processLocally: true,
          });
          if (
            localAvailability === "available" &&
            activeChallengeIdRef.current === challenge.id &&
            permissionRequestId === permissionRequestIdRef.current
          ) {
            recognition.processLocally = true;
          }
        } catch {
          // Keep the browser's normal recognizer when its local pack check fails.
        }
      }
      if (
        activeChallengeIdRef.current !== challenge.id ||
        permissionRequestId !== permissionRequestIdRef.current
      ) {
        recognitionRef.current = null;
        recognitionChallengeIdRef.current = null;
        return;
      }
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
    if (challenge.format === "join")
      setJoinSpeakingSeconds((total) => total + (speakingSeconds || 1));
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
        level: level === "auto" ? autoLevel : level,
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
      if (activeChallengeIdRef.current !== challenge.id) return;
      setFeedback({
        ...result.feedback,
        original: spokenText,
      });
      setFeedbackSource(result.source);
      answeredChallengeIdsRef.current.add(challenge.id);
      skipStreakRef.current = 0;
      if (level === "auto") {
        if (result.feedback.hasError) {
          correctionStreakRef.current += 1;
          successStreakRef.current = 0;
          if (correctionStreakRef.current >= 2) {
            correctionStreakRef.current = 0;
            lowerAutoLevel();
          }
        } else {
          successStreakRef.current += 1;
          correctionStreakRef.current = 0;
          if (successStreakRef.current >= 2) {
            successStreakRef.current = 0;
            raiseAutoLevel();
          }
        }
      }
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
        void playFriendReplies(namedReplies, challenge);
      }
    } catch (error) {
      if (activeChallengeIdRef.current !== challenge.id) return;
      setFeedbackError(
        error instanceof Error &&
          /app check|appcheck|invalid.*token/i.test(error.message)
          ? import.meta.env.DEV
            ? en.errors.appCheckLocal
            : en.errors.appCheck
          : error instanceof Error
            ? error.message
            : en.feedback.unavailable,
      );
    } finally {
      setWorking(false);
    }
  }

  function cancelFriendSpeech() {
    friendSpeechRunRef.current += 1;
    friendAudioCancelRef.current?.();
    friendAudioCancelRef.current = null;
    friendAudioRef.current?.pause();
    friendAudioRef.current = null;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setSpeakingCharacterId(null);
  }

  async function playFriendReplies(replies: Turn[], challenge: Challenge) {
    cancelFriendSpeech();
    const runId = friendSpeechRunRef.current;
    for (const reply of replies) {
      if (friendSpeechRunRef.current !== runId) return;
      const character = challenge.characters?.find(
        (person) => person.id === reply.speakerId,
      );
      try {
        if (mode === "device" || !character)
          throw new Error("Use device voice");
        const audioUrl = await synthesizeSpeech(
          reply.text,
          character.voice.modelVoice,
          character.voice.style,
        );
        if (friendSpeechRunRef.current !== runId) return;
        const audio = new Audio(audioUrl);
        friendAudioRef.current = audio;
        await new Promise<void>((resolve, reject) => {
          const finish = () => {
            window.clearTimeout(timeout);
            if (friendAudioCancelRef.current === finish)
              friendAudioCancelRef.current = null;
            resolve();
          };
          const timeout = window.setTimeout(
            () => reject(new Error("Speech playback timed out.")),
            30_000,
          );
          friendAudioCancelRef.current = finish;
          audio.onplay = () => setSpeakingCharacterId(reply.speakerId ?? null);
          audio.onended = finish;
          audio.onerror = () => {
            window.clearTimeout(timeout);
            reject(new Error("Speech playback failed."));
          };
          void audio.play().catch((error: unknown) => {
            window.clearTimeout(timeout);
            reject(error);
          });
        });
        if (friendAudioRef.current === audio) friendAudioRef.current = null;
        if (friendSpeechRunRef.current === runId) setSpeakingCharacterId(null);
      } catch {
        if (friendSpeechRunRef.current !== runId) return;
        friendAudioCancelRef.current = null;
        friendAudioRef.current?.pause();
        friendAudioRef.current = null;
        await speakAsFriend(reply, challenge);
      }
    }
  }

  function speakAsFriend(reply: Turn, challenge: Challenge): Promise<void> {
    if (!("speechSynthesis" in window)) return Promise.resolve();
    const character = challenge.characters?.find(
      (person) => person.id === reply.speakerId,
    );
    const utterance = new SpeechSynthesisUtterance(reply.text);
    utterance.lang = learningConfig.speechSynthesisLanguage;
    utterance.pitch = character?.voice.pitch ?? 1;
    utterance.rate = character?.voice.rate ?? 1;
    const voiceLanguage = learningConfig.speechSynthesisLanguage
      .split("-")[0]
      .toLowerCase();
    const languageVoices = availableVoices.filter((voice) =>
      voice.lang.toLowerCase().startsWith(voiceLanguage),
    );
    const voicePattern =
      character?.voice.gender === "female"
        ? /female|woman|samantha|victoria|karen|moira|tessa|zira|jenny|aria|emma|ava|allison|susan|fiona|serena|kate|natasha|olivia/i
        : /male|man|alex|daniel|david|fred|george|james|mark|guy|andrew|brian|tom|oliver|aaron|lee/i;
    const matchingVoice = languageVoices.find((voice) =>
      voicePattern.test(voice.name),
    );
    if (matchingVoice) utterance.voice = matchingVoice;
    return new Promise((resolve) => {
      utterance.onstart = () => setSpeakingCharacterId(reply.speakerId ?? null);
      utterance.onend = () => {
        setSpeakingCharacterId(null);
        resolve();
      };
      utterance.onerror = () => {
        setSpeakingCharacterId(null);
        resolve();
      };
      window.speechSynthesis.speak(utterance);
    });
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
      level: level === "auto" ? autoLevel : level,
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
    hasScrolledFeedRef.current = true;
    const feedTop = feed.getBoundingClientRect().top;
    let nextIndex = activeIndex;
    let nearestDistance = Number.POSITIVE_INFINITY;
    for (const [index, card] of cardRefs.current) {
      const distance = Math.abs(card.getBoundingClientRect().top - feedTop);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nextIndex = index;
      }
    }
    const previousIndex = previousActiveIndexRef.current;
    if (nextIndex !== previousIndex) {
      const previousChallenge =
        visibleChallenges[previousIndex % visibleChallenges.length];
      if (
        previousChallenge &&
        !answeredChallengeIdsRef.current.has(previousChallenge.id)
      ) {
        successStreakRef.current = 0;
        if (
          level === "auto" &&
          levelRank(previousChallenge.level) >= levelRank(autoLevel)
        ) {
          skipStreakRef.current += 1;
          if (skipStreakRef.current >= 2) {
            skipStreakRef.current = 0;
            correctionStreakRef.current = 0;
            lowerAutoLevel();
          }
        }
      }
      previousActiveIndexRef.current = nextIndex;
    }
    setActiveIndex(nextIndex);
    const appendThreshold =
      feedChallenges.length -
      Math.min(3, Math.max(1, Math.floor(feedChallenges.length / 2)));
    if (nextIndex >= appendThreshold) {
      setFeedCycles((cycles) => cycles + 1);
    }
  }

  function skipToNext() {
    const nextIndex = activeIndex + 1;
    requestAnimationFrame(() =>
      cardRefs.current
        .get(nextIndex)
        ?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );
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
              aria-pressed={filter === key}
              onClick={() => {
                activeChallengeIdRef.current = null;
                setFilter(key);
                setActiveIndex(0);
                setFeedCycles(1);
                previousActiveIndexRef.current = 0;
                skipStreakRef.current = 0;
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
            {feedChallenges.map((challenge, index) => {
              const isActive = index === activeIndex;
              const isPromptCollapsed =
                challenge.format !== "join" &&
                collapsedPromptIds.has(challenge.id);
              const videoSrc =
                challenge.format !== "join" && challenge.videoUrl && isActive
                  ? getYoutubeEmbedUrl(
                      challenge.videoUrl,
                      hasScrolledFeedRef.current,
                    )
                  : undefined;
              const videoAspect =
                challenge.videoAspect ??
                getYoutubeVideoAspect(challenge.videoUrl ?? "");
              const hasVideo = Boolean(
                challenge.videoUrl && challenge.format !== "join",
              );
              const shouldLoadPoster =
                challenge.format !== "join" &&
                !hasVideo &&
                Math.abs(index - activeIndex) <= 2;
              return (
                <article
                  className="challenge-card"
                  key={`${challenge.id}-${index}`}
                  ref={(element) => {
                    if (element) cardRefs.current.set(index, element);
                    else cardRefs.current.delete(index);
                  }}
                  data-index={index}
                >
                  <div
                    className="media-stage"
                    style={{
                      backgroundColor: hasVideo ? "#111" : undefined,
                      backgroundImage: shouldLoadPoster
                        ? `url("${challenge.image}")`
                        : "none",
                    }}
                  >
                    {videoSrc ? (
                      <YouTubeFrame
                        src={videoSrc}
                        title={challenge.title}
                        aspect={videoAspect}
                        ducked={recordingId === challenge.id}
                      />
                    ) : null}
                    <div className="media-top">
                      {challenge.format === "join" && (
                        <span className="live-tag">{en.join.label}</span>
                      )}
                    </div>
                    <div className="media-caption">
                      <span className="topic-tag">{challenge.topic}</span>
                    </div>
                  </div>
                  <div className="challenge-content">
                    <div className="challenge-heading">
                      <div
                        id={`prompt-copy-${index}`}
                        className={
                          isPromptCollapsed
                            ? "prompt-copy prompt-copy-hidden"
                            : "prompt-copy"
                        }
                      >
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
                      <div className="prompt-actions">
                        {challenge.format !== "join" && (
                          <button
                            className="prompt-toggle"
                            aria-label={
                              isPromptCollapsed
                                ? en.action.showPrompt
                                : en.action.hidePrompt
                            }
                            aria-expanded={!isPromptCollapsed}
                            aria-controls={`prompt-copy-${index}`}
                            title={
                              isPromptCollapsed
                                ? en.action.showPrompt
                                : en.action.hidePrompt
                            }
                            onClick={() =>
                              setCollapsedPromptIds((current) => {
                                const next = new Set(current);
                                if (next.has(challenge.id))
                                  next.delete(challenge.id);
                                else next.add(challenge.id);
                                return next;
                              })
                            }
                          >
                            {isPromptCollapsed ? (
                              <ChevronUp size={16} />
                            ) : (
                              <ChevronDown size={16} />
                            )}
                          </button>
                        )}
                        <button
                          className={
                            saved.includes(challenge.id)
                              ? "media-icon prompt-save-control saved"
                              : "media-icon prompt-save-control"
                          }
                          aria-label={
                            saved.includes(challenge.id)
                              ? en.action.removeSavedPrompt
                              : en.action.savePrompt
                          }
                          aria-pressed={saved.includes(challenge.id)}
                          onClick={() =>
                            setSaved((items) =>
                              items.includes(challenge.id)
                                ? items.filter((id) => id !== challenge.id)
                                : [...items, challenge.id],
                            )
                          }
                        >
                          <Bookmark
                            size={16}
                            fill={
                              saved.includes(challenge.id)
                                ? "currentColor"
                                : "none"
                            }
                          />
                        </button>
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
                    {challenge.format !== "join" &&
                      recordingId === challenge.id &&
                      transcript.trim() && (
                        <div className="live-transcript" aria-live="polite">
                          <span>{en.transcript.you}</span>
                          <p>{transcript}</p>
                        </div>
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
                          {en.action.endReview}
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
                            {en.transcript.label}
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
          </div>
        </section>
      </main>
      {settingsOpen && (
        <SettingsModal
          level={level}
          autoLevel={autoLevel}
          mode={mode}
          onLevelChange={setLevel}
          onModeChange={setMode}
          onClose={() => setSettingsOpen(false)}
        />
      )}
      {joinReviewOpen && (
        <ConversationReviewModal
          items={reviewItems}
          speakingSeconds={joinSpeakingSeconds}
          responseCount={turns.filter((turn) => turn.you).length}
          onClose={() => setJoinReviewOpen(false)}
        />
      )}
    </div>
  );
}

export default App;
