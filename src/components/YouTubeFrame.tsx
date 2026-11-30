import { useEffect, useRef } from "react";
import { en } from "../content/locales/en";

type YouTubePlayer = {
  getVolume: () => number;
  isMuted: () => boolean;
  setVolume: (volume: number) => void;
  unMute: () => void;
  mute: () => void;
  destroy: () => void;
};
type YouTubePlayerEvent = { target: YouTubePlayer };
type YouTubeIframeApi = {
  Player: new (
    iframe: HTMLIFrameElement,
    options: { events: { onReady: (event: YouTubePlayerEvent) => void } },
  ) => YouTubePlayer;
};

declare global {
  interface Window {
    YT?: YouTubeIframeApi;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let apiPromise: Promise<void> | null = null;

function loadYouTubeIframeApi() {
  if (window.YT?.Player) return Promise.resolve();
  if (apiPromise) return apiPromise;

  apiPromise = new Promise<void>((resolve, reject) => {
    const previousCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previousCallback?.();
      resolve();
    };

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src="https://www.youtube.com/iframe_api"]',
    );
    if (existingScript) {
      existingScript.addEventListener("error", () => reject(new Error(en.errors.youtube)), {
        once: true,
      });
      return;
    }

    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    script.onerror = () => reject(new Error(en.errors.youtube));
    document.head.append(script);
  }).catch((error: unknown) => {
    apiPromise = null;
    throw error;
  });

  return apiPromise;
}

export function YouTubeFrame({
  src,
  title,
  aspect,
  ducked,
}: {
  src: string;
  title: string;
  aspect: "portrait" | "landscape";
  ducked: boolean;
}) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const playerRef = useRef<YouTubePlayer | null>(null);
  const duckedRef = useRef(ducked);
  const savedAudioRef = useRef<{ volume: number; muted: boolean } | null>(null);

  function syncVolume(player: YouTubePlayer, shouldDuck: boolean) {
    if (shouldDuck && !savedAudioRef.current) {
      const audio = { volume: player.getVolume(), muted: player.isMuted() };
      savedAudioRef.current = audio;
      if (!audio.muted) player.setVolume(Math.round(audio.volume * 0.24));
      return;
    }

    if (!shouldDuck && savedAudioRef.current) {
      const audio = savedAudioRef.current;
      player.setVolume(audio.volume);
      if (audio.muted) player.mute();
      savedAudioRef.current = null;
    }
  }

  useEffect(() => {
    duckedRef.current = ducked;
    if (playerRef.current) syncVolume(playerRef.current, ducked);
  }, [ducked]);

  useEffect(() => {
    let mounted = true;
    void loadYouTubeIframeApi()
      .then(() => {
        if (!mounted || !iframeRef.current || !window.YT?.Player) return;
        const player = new window.YT.Player(iframeRef.current, {
          events: {
            onReady: (event) => {
              if (!mounted) {
                event.target.destroy();
                return;
              }
              playerRef.current = event.target;
              syncVolume(event.target, duckedRef.current);
            },
          },
        });
        playerRef.current = player;
      })
      .catch(() => undefined);

    return () => {
      mounted = false;
      playerRef.current?.destroy();
      playerRef.current = null;
      savedAudioRef.current = null;
    };
  }, [src]);

  return (
    <iframe
      ref={iframeRef}
      className={`youtube-frame ${aspect}`}
      src={src}
      title={title}
      allow="autoplay; encrypted-media; picture-in-picture"
      allowFullScreen
    />
  );
}
