# Firebase setup for Speakloop

This is the one-time setup needed to turn on live speaking feedback. You do not need to send a Gemini API key, a service-account file, a reCAPTCHA secret key, or an App Check debug token. Keep private values in Firebase Console or your local browser. The short list of anything still needed from you lives in [SETUP_CHECKLIST.md](SETUP_CHECKLIST.md).

## 1. Create the Firebase web app

1. Open the [Firebase Console](https://console.firebase.google.com/) and create or choose the project for Speakloop.
2. In **Project settings → General → Your apps**, add a **Web app** and copy its Firebase configuration.
3. In **AI Logic**, choose **Get started** and select the **Gemini Developer API** provider.

The web app values are client configuration. Add them to a local `.env.local` file in the Speakloop project root, using the names below. The app only needs `API_KEY`, `PROJECT_ID`, and `APP_ID` to initialize, but copy the full web config when Firebase provides it.

```dotenv
VITE_FIREBASE_API_KEY=your-web-app-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_APP_ID=your-web-app-id
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.firebasestorage.app
VITE_FIREBASE_RECAPTCHA_ENTERPRISE_SITE_KEY=your-recaptcha-enterprise-site-key
VITE_FIREBASE_APPCHECK_DEBUG=true
```

Do not replace `.env.example`; `.env.local` stays on this computer and is ignored by Git. Restart the dev server after changing it.

## 2. Set up App Check

Firebase AI Logic needs App Check. The app uses the reCAPTCHA Enterprise web provider.

1. In the [Google Cloud reCAPTCHA page](https://console.cloud.google.com/security/recaptcha), select the Speakloop project. If asked, enable the reCAPTCHA Enterprise API.
2. Create a **Web** key for the production domain. Leave “Use checkbox challenge” off. Never add `localhost` to this production key.
3. Put its **site key** in `VITE_FIREBASE_RECAPTCHA_ENTERPRISE_SITE_KEY` in `.env.local`.
4. In Firebase Console, open **App Check → Apps**, choose the Speakloop web app, and register it with the same reCAPTCHA Enterprise key.
5. For local development, leave `VITE_FIREBASE_APPCHECK_DEBUG=true`. Open the app and add the debug token shown in the browser console under **App Check → Apps → Speakloop → Manage debug tokens**. Never send or commit this token.
6. In **App Check → APIs**, check Firebase AI Logic request metrics first, then enable enforcement once requests are valid.

For a deployed app, set `VITE_FIREBASE_APPCHECK_DEBUG=false`, register the production domain with the matching provider, and use the production site key. Never ship a debug token.

## 3. What to send me

You can either fill `.env.local` yourself and tell me when it is ready, or send the **Firebase web app config values** and the **reCAPTCHA Enterprise site key** so I can put them in the local file. Do not send a reCAPTCHA secret key, service-account JSON file, private key, or debug token.

Then I can check the protected AI request in the app. On-device Gemini Nano testing needs desktop Chrome 139 or later with the on-device model available. On unsupported devices, **Smart mode** should use the cloud fallback; **On-device only** needs a supported device and downloaded model.

For **Join In**, do not send a YouTube link. Send a short situation or topic only if you want more group scenarios. Emma, Alex, and Sophie use natural-looking fictional portraits stored with the app; no portrait files are needed from you. Their replies are generated during the conversation, shown in the transcript, and spoken with character-matched browser voices. The active friend is highlighted. The starter lines are sample chat context, not prerecorded audio.

## 4. What is already wired up

- **Smart mode:** Firebase AI Logic tries on-device text generation first and can fall back to the cloud model.
- **On-device only:** requires Gemini Nano through Firebase AI Logic.
- **Cloud mode:** sends the recognized transcript to Firebase AI Logic for feedback.
- **App Check:** requests are not made until the Firebase app and App Check are configured.
- **Speech input:** browser speech recognition supplies text to Speakloop; some browsers process recognition remotely. The app does not store raw audio.
- **Video sound while speaking:** the video keeps playing. Once speech recognition actually starts, an audible YouTube clip fades to 20% of its previous volume, then fades back when speaking ends. A muted clip stays muted. Waiting for microphone permission does not start the timer or lower video sound.
- **Join In voices:** generated reply text is read aloud by the browser's built-in speech voices. Speakloop prefers English voices that match the character's voice profile and adjusts pitch and pace. Available voices vary by device; there are no prerecorded voice clips.

See the [official Firebase Hybrid AI Logic web guide](https://firebase.google.com/docs/ai-logic/hybrid/web/get-started), [App Check reCAPTCHA Enterprise guide](https://firebase.google.com/docs/app-check/web/recaptcha-enterprise-provider), and [local debug-token guide](https://firebase.google.com/docs/app-check/web/debug-provider) for the current console steps.
