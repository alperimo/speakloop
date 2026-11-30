# Speakloop

Turn your doomscrolling into speaking practice. Speakloop is a mobile-first English speaking feed built with React, TypeScript, Firebase AI Logic hybrid inference, and Firebase App Check.

## Run locally

```sh
npm install
cp .env.example .env.local
npm run dev
```

The feed and conversation UI work without a Firebase project. Add the Firebase web app values and a reCAPTCHA Enterprise site key in `.env.local` to enable model feedback. Use a separate Firebase project for Speakloop.

## Firebase AI Logic setup

1. Create/register a Firebase web app in a separate project and enable Firebase AI Logic with the Gemini Developer API.
2. Add the web app config to `.env.local` using `.env.example` as a template.
3. Register a reCAPTCHA Enterprise key for Firebase App Check and set `VITE_FIREBASE_RECAPTCHA_ENTERPRISE_SITE_KEY`.
4. In Firebase Console, confirm App Check enforcement for Firebase AI Logic. Never commit debug tokens or `.env.local`.
5. For local development only, set `VITE_FIREBASE_APPCHECK_DEBUG=true`, start the app, copy the generated debug token from the browser console, and allowlist it for the Firebase app.
6. Use desktop Chrome 139+ with the Prompt API and Gemini Nano model available to exercise on-device inference. The first model download may take several minutes. Select Smart mode to try on-device first with cloud fallback, On-device only to require local inference, or Cloud mode to require cloud inference.

The mic tap starts device-model preparation directly from the user's interaction, before the asynchronous microphone permission flow. The speaking timer still waits until speech recognition actually starts. Hybrid mode can fall back to cloud inference when the local model is unavailable or not ready; the app displays the inference source reported by Firebase AI Logic. It does not claim local speech recognition: browsers may process speech recognition remotely. The browser only returns recognized text to the app; raw recordings are not stored.

## Content

The feed is driven by `src/content/catalog.ts`. Each item has context, a prompt, a poster image, and an optional YouTube URL. Two Shorts are connected as examples: a Describe prompt about Positano and a Respond prompt from a New York street interview. Their poster images stay in the catalog as fallbacks. Shorts use portrait framing; regular YouTube links use centered 16:9 framing. Only the active card autoplays, muted. Do not download or rehost YouTube videos.

English interface copy and feed labels live in `src/content/locales/en.ts`, separately from interaction and rendering code. To add another language, create a matching locale module and connect it to the locale choice. Feed challenge text remains in the content catalog so the video, prompt, level, context, and hint stay together.

The launch plan for 24 clips and a link-submission template is in [CONTENT_PLAN.md](CONTENT_PLAN.md). Current poster photos are remote Unsplash images served through images.unsplash.com. The Unsplash License allows broad use, including commercial use, without required attribution, but separate rights may still matter for recognizable people, brands, or other material shown in a photo. Attribution is appreciated. See the [Unsplash License](https://unsplash.com/license) and [Unsplash guidance on people, brands, and other rights](https://help.unsplash.com/en/articles/2646379-what-if-there-s-a-brand-logo-or-identifiable-person-depicted-in-an-image-that-i-download).

The hackathon entry draft and demo outline are in [SUBMISSION.md](SUBMISSION.md).

## Deployment

```sh
npm run build
npx firebase-tools deploy --only hosting
```

Configure a production App Check attestation provider for the deployed domain before sharing the app. The debug provider is for local development only.

## License

Original application code is licensed under Apache-2.0. Third-party packages and media remain under their respective licenses.
