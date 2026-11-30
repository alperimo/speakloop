# Firebase setup for Speakloop

This is the one-time setup needed to turn on live speaking feedback. You do not need to send a Gemini API key, a service-account file, or the reCAPTCHA secret key. Keep the secret key in Firebase Console.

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
VITE_FIREBASE_RECAPTCHA_SITE_KEY=your-recaptcha-site-key
VITE_FIREBASE_APPCHECK_DEBUG=true
```

Do not replace `.env.example`; `.env.local` stays on this computer and is ignored by Git. Restart the dev server after changing it.

## 2. Set up App Check

Firebase AI Logic needs App Check. The app uses the reCAPTCHA v3 web provider.

1. In the [reCAPTCHA Admin Console](https://www.google.com/recaptcha/admin/), create a **reCAPTCHA v3** site for the production domain you plan to use.
2. Put its **site key** in `VITE_FIREBASE_RECAPTCHA_SITE_KEY`.
3. In Firebase Console, open **App Check → Apps**, choose the Speakloop web app, and register the matching reCAPTCHA provider with its **secret key**. Keep that secret in the console; do not put it in `.env.local` or send it here.
4. For local development, leave `VITE_FIREBASE_APPCHECK_DEBUG=true`. Open the app and copy the **App Check debug token** shown in the browser console. Add that token under **App Check → Apps → Speakloop → Manage debug tokens**.
5. Do not add `localhost` as a reCAPTCHA allowed domain. The debug token is the local-development path. Keep it private and never commit it.
6. In **App Check → APIs**, verify that Firebase AI Logic enforcement is enabled before relying on the protected cloud fallback.

For a deployed app, set `VITE_FIREBASE_APPCHECK_DEBUG=false`, register the production domain with the matching provider, and use the production site key. Never ship a debug token.

## 3. What to send me

You can either fill `.env.local` yourself and tell me when it is ready, or send the **Firebase web app config values** and the **reCAPTCHA site key** so I can put them in the local file. Do not send the reCAPTCHA secret key, a service-account JSON file, a private key, or a debug token.

Then I can check the protected AI request in the app. On-device Gemini Nano testing needs desktop Chrome 139 or later with the on-device model available. On unsupported devices, **Smart mode** should use the cloud fallback; **On-device only** needs a supported device and downloaded model.

For **Join In**, do not send a YouTube link. Send a short situation or topic only if you want more group scenarios. The friends are fictional characters drawn directly by the app, so no portrait files or image licenses are needed. Their replies are generated during the conversation; the browser speaks each reply with a synthetic voice, and the active friend is highlighted. The starter lines are sample chat context, not prerecorded audio.

## 4. What is already wired up

- **Smart mode:** Firebase AI Logic tries on-device text generation first and can fall back to the cloud model.
- **On-device only:** requires Gemini Nano through Firebase AI Logic.
- **Cloud mode:** sends the recognized transcript to Firebase AI Logic for feedback.
- **App Check:** requests are not made until the Firebase app and App Check are configured.
- **Speech input:** browser speech recognition supplies text to Speakloop; some browsers process recognition remotely. The app does not store raw audio.
- **Video sound while speaking:** the video keeps playing. Once speech recognition actually starts, an audible YouTube clip is turned down to about one quarter volume, then restored when speaking ends. A muted clip stays muted. Waiting for microphone permission does not start the timer or lower video sound.
- **Join In voices:** generated replies are spoken by the browser's built-in text-to-speech voices. Voice choice and availability vary by device; there are no prerecorded voice clips.

See the [official Firebase Hybrid AI Logic web guide](https://firebase.google.com/docs/ai-logic/hybrid/web/get-started) and [App Check reCAPTCHA v3 guide](https://firebase.google.com/docs/app-check/web/recaptcha-provider) if you want the console steps with screenshots.
