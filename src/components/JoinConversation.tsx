import { useEffect, useRef, type CSSProperties } from "react";
import type { Challenge } from "../content/catalog";
import { en } from "../content/locales/en";
import type { Turn } from "../types/conversation";

export function JoinConversation({
  challenge,
  turns,
  activeSpeakerId,
  working,
  liveTranscript,
}: {
  challenge: Challenge;
  turns: Turn[];
  activeSpeakerId: string | null;
  working: boolean;
  liveTranscript: string;
}) {
  const chatRef = useRef<HTMLDivElement | null>(null);
  const lines: Turn[] = [
    ...(challenge.openingDialogue ?? []).map((line) => {
      const character = challenge.characters?.find(
        (person) => person.id === line.speaker || person.name === line.speaker,
      );
      return {
        ...line,
        speaker: character?.name ?? line.speaker,
        speakerId: character?.id,
      };
    }),
    ...turns,
  ];

  useEffect(() => {
    chatRef.current?.scrollTo({
      top: chatRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [lines.length, working, liveTranscript]);

  return (
    <div className="join-chat">
      <div className="friend-row" aria-label={en.join.yourFriends}>
        {challenge.characters?.map((person) => (
          <div
            key={person.id}
            className={`friend ${activeSpeakerId === person.id ? "speaking" : ""}`}
          >
            <CharacterAvatar person={person} />
            <span>{person.name}</span>
            {activeSpeakerId === person.id && <small>{en.join.speaking}</small>}
          </div>
        ))}
      </div>
      <div className="chat-lines" ref={chatRef} aria-live="polite">
        {lines.map((line, index) => (
          <div
            className={`chat-line ${line.you ? "you" : ""}`}
            key={`${line.speaker}-${index}`}
          >
            {!line.you && (
              <CharacterAvatar
                person={challenge.characters?.find(
                  (person) => person.id === line.speakerId,
                )}
                compact
              />
            )}
            <div className="chat-message">
              <span
                className="speaker-name"
                style={
                  {
                    "--speaker-color": line.you
                      ? "#bdf567"
                      : (challenge.characters?.find(
                          (person) => person.id === line.speakerId,
                        )?.tone ?? "#bdf567"),
                  } as CSSProperties
                }
              >
                {line.you ? en.join.yourTurn : line.speaker}
              </span>
              <p>{line.text}</p>
            </div>
          </div>
        ))}
        {liveTranscript.trim() && (
          <div className="chat-line you live-draft" aria-live="polite">
            <div className="chat-message">
              <span className="speaker-name">{en.join.yourTurn}</span>
              <p>{liveTranscript}</p>
            </div>
          </div>
        )}
        {working && (
          <div className="chat-thinking" role="status">
            {en.join.thinking}
          </div>
        )}
      </div>
    </div>
  );
}

function CharacterAvatar({
  person,
  compact = false,
}: {
  person?: NonNullable<Challenge["characters"]>[number];
  compact?: boolean;
}) {
  const style: CSSProperties = {
    "--avatar-skin": person?.skin ?? "#e2ad8b",
    "--avatar-hair": person?.hair ?? "#45352e",
    "--avatar-shirt": person?.shirt ?? "#718e75",
    "--avatar-tone": person?.tone ?? "#bdf567",
  } as CSSProperties;
  return (
    <span
      className={`character-avatar ${compact ? "compact" : ""}`}
      style={style}
      aria-hidden="true"
    >
      {person?.avatar ? (
        <img src={person.avatar} alt="" loading="lazy" />
      ) : (
        <>
          <span className="avatar-hair" />
          <span className="avatar-face">
            <i />
            <i />
          </span>
          <span className="avatar-body" />
        </>
      )}
    </span>
  );
}
