# Speakloop

Turn your doomscrolling into speaking practice. Speakloop is a mobile-first English speaking feed built with React, TypeScript, Firebase AI Logic hybrid inference, and Firebase App Check.

## Run locally

```sh
npm install
test -f .env.local || cp .env.example .env.local
npm run dev
```

The feed and conversation UI work without Firebase. This workspace has Speakloop's Firebase Web app configuration and reCAPTCHA Enterprise site key in the ignored `.env.local`; their values are kept private. For a fresh clone, copy `.env.example` only if `.env.local` does not exist, then add the Web app values and site key. Use Speakloop's dedicated Firebase project.

## Firebase AI Logic setup

1. In the existing Speakloop Firebase project, enable Firebase AI Logic with the Gemini Developer API.
2. Create a score-based reCAPTCHA Enterprise Web key restricted to `speakloop.web.app`, add its public site key to `.env.local`, and register that same key for the Speakloop Web app under App Check.
3. For local development only, keep `VITE_FIREBASE_APPCHECK_DEBUG=true`, start the app, and allowlist that browser profile's debug token in Firebase Console. This workspace generates a separate token for each browser profile. Never commit a token or `.env.local`.
4. AI monitoring is optional. Firebase AI Logic requires App Check, so the production provider must validate before cloud requests can work.
5. Use desktop Chrome 139+ with the Prompt API and Gemini Nano model available to exercise on-device inference. The first model download may take several minutes. Select Smart mode to try on-device first with cloud fallback, On-device only to require local inference, or Cloud mode to require cloud inference.

The mic tap starts device-model preparation directly from the user's interaction, before the asynchronous microphone permission flow. The speaking timer still waits until speech recognition actually starts. Hybrid mode can fall back to cloud inference when the local model is unavailable or not ready; the app displays the inference source reported by Firebase AI Logic. It does not claim local speech recognition: browsers may process speech recognition remotely. The browser only returns recognized text to the app; raw recordings are not stored.

Join In opening lines and AI replies use Firebase AI Logic's Gemini Flash Lite TTS model in Smart and Cloud modes. Each character has a consistent prebuilt voice and a short delivery style; generated audio is cached in memory during the session. On-device-only mode uses the browser's built-in speech engine instead of Firebase TTS. TTS is a cloud request and requires valid App Check, so it falls back to browser speech if the request or audio autoplay is unavailable. Firebase currently marks TTS as Preview; free-tier availability and usage limits depend on the Gemini Developer API project. No separate Gemini API key is added to the app.

## Content

The feed is driven by `src/content/catalog.ts`. Each item has context, a prompt, a poster image, and an optional YouTube URL. The current catalog contains 24 video practice cards across Describe, Opinions (React), and Respond, plus six video-free Join In conversations. Shorts use portrait framing; regular YouTube links use centered 16:9 framing. The first video waits for a user tap; after the first feed scroll, active videos autoplay with sound. Use the YouTube player’s built-in controls to mute or unmute the active clip. Browser autoplay policies can still require a first user interaction before sound plays. Do not download or rehost YouTube videos.

Photo sources, usage notes, and portrait provenance are listed in [ASSET_CREDITS.md](ASSET_CREDITS.md).

English interface copy and feed labels live in `src/content/locales/en.ts`, separately from interaction and rendering code. Learning levels and speech recognition/synthesis language tags live in `src/content/config.ts`. Auto is the default level preference: after two skipped items at the current level or above, it lowers the feed one CEFR step; two clean speaking responses raise it one step. A1–C2 remain available as manual choices. Feed challenge text stays with its content item, and level tags are lightweight estimates used to pace the feed and AI responses. To add another interface language, create a matching locale module and connect it to a language choice; no language picker is exposed yet.

The current 24 clips, and a link-submission template are in [CONTENT_PLAN.md](CONTENT_PLAN.md). Current poster photos are remote Unsplash images served through images.unsplash.com. The Unsplash License allows broad use, including commercial use, without required attribution, but separate rights may still matter for recognizable people, brands, or other material shown in a photo. Attribution is appreciated. See the [Unsplash License](https://unsplash.com/license) and [Unsplash guidance on people, brands, and other rights](https://help.unsplash.com/en/articles/2646379-what-if-there-s-a-brand-logo-or-identifiable-person-depicted-in-an-image-that-i-download).

The hackathon entry draft and demo outline are in [SUBMISSION.md](SUBMISSION.md).

## Deployment

The primary Hosting deployment target is [speakloop.web.app](https://speakloop.web.app). The Firebase project ID remains `speakloop-hybrid-2026` for internal configuration.

```sh
npm run build
npx firebase-tools deploy --only hosting
```

The deployed app loads and a production Cloud mode AI request has succeeded after App Check was configured with the correct score-based key. Debug tokens are for local development only.

## License

Original application code is licensed under the [Apache License 2.0](LICENSE). Third-party packages and media remain under their respective licenses.
