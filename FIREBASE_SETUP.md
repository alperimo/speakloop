# Firebase setup for Speakloop

This is the one-time setup needed to turn on live speaking feedback. You do not need to send a Gemini API key, a service-account file, a reCAPTCHA secret key, or an App Check debug token. Keep private values in Firebase Console or your local browser. The short list of anything still needed from you lives in [SETUP_CHECKLIST.md](SETUP_CHECKLIST.md).

## 1. Confirm the Firebase web app

The Speakloop Firebase project and Web app already exist. The project display name is **Speakloop** and its internal project ID is `speakloop-hybrid-2026`. The web app configuration is already stored in the ignored `.env.local` file.

In the existing Firebase project, open **AI Logic** and confirm the **Gemini Developer API** provider is enabled. For a fresh clone or a different project, copy that project's Web app configuration into `.env.local` using `.env.example` as a template.

```dotenv
VITE_FIREBASE_API_KEY=your-web-app-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_APP_ID=your-web-app-id
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.firebasestorage.app
VITE_FIREBASE_RECAPTCHA_ENTERPRISE_SITE_KEY=your-recaptcha-enterprise-site-key
VITE_FIREBASE_AI_MODEL=gemini-3.5-flash-lite
VITE_FIREBASE_APPCHECK_DEBUG=true
```

`VITE_FIREBASE_AI_MODEL` is optional and can select a different supported Firebase AI Logic model. If omitted, Speakloop uses `gemini-3.5-flash-lite`. Do not replace `.env.example`; `.env.local` stays on this computer and is ignored by Git. Restart the dev server after changing it.

## 2. Set up App Check

Firebase AI Logic needs App Check. The app uses the reCAPTCHA Enterprise web provider.

1. In the [Google Cloud reCAPTCHA page](https://console.cloud.google.com/security/recaptcha), select the Speakloop project (`speakloop-hybrid-2026`). If asked, enable the reCAPTCHA Enterprise API.
2. Confirm the key is a **score-based Web** key with “Use checkbox challenge” off. App Check only supports score-based reCAPTCHA keys. Its **Domain list** should include these hostnames (hostname only, with no `https://` or path):
   - `speakloop.web.app` — the primary app address.

   Never add `localhost` to this production key. Add another hostname only if the app is deployed there too.
3. The site key is already in `VITE_FIREBASE_RECAPTCHA_ENTERPRISE_SITE_KEY` in `.env.local`; keep it there and do not paste it into chat or commit it.
4. In Firebase Console, open **App Check → Apps**, choose the Speakloop web app, and register it with the same reCAPTCHA Enterprise key.
5. For local development, set `VITE_FIREBASE_APPCHECK_DEBUG=true` in ignored `.env.development.local` and open the Vite dev URL shown in the terminal (this workspace currently uses `http://localhost:4173`). If `VITE_FIREBASE_APPCHECK_DEBUG_TOKEN` is set, add that exact value under **App Check → Apps → Speakloop Web → Manage debug tokens**. This workspace currently uses a fixed local token, so every browser profile using this same localhost build sends that same token. If the variable is omitted, Firebase generates a token per browser profile and prints it in that browser's console instead. Keep tokens private and out of Git.
6. **AI monitoring is optional.** It helps inspect cloud request metrics, but it is not required for requests to work. Firebase AI Logic now requires App Check, so the production provider must validate successfully.

### If AI returns `401` with “Firebase App Check token is invalid”

This is an App Check validation failure, not a Gemini API key or model error. The current local server at `http://localhost:4173` runs the Vite development build with App Check debug mode enabled. Because `VITE_FIREBASE_APPCHECK_DEBUG_TOKEN` is set in ignored `.env.development.local`, this app sends that fixed token; allowlist that exact value under **App Check → Apps → Speakloop Web → Manage debug tokens**. The browser console log identifies which token the current build sends. Refresh the local app after registering it.

For `https://speakloop.web.app`, use the score-based reCAPTCHA Enterprise provider registered to the production domain. Do not add `localhost` to the production reCAPTCHA key, disable App Check, or ship a debug token.

For a deployed app, set `VITE_FIREBASE_APPCHECK_DEBUG=false`, register the production domain with the matching provider, and use the production site key. Never ship a debug token. The Firebase project ID remains `speakloop-hybrid-2026`; Firebase uses it internally even though the public Hosting address and product name say Speakloop.

## 3. Current verification status

The reCAPTCHA Enterprise site key is now present in the ignored `.env.local` file. Its value stays private and should not be pasted into chat or committed. The app loads locally and detects that App Check is configured, but that alone does not prove that Firebase accepts an App Check token.

The local dev server has `VITE_FIREBASE_APPCHECK_DEBUG=true` and a fixed token in ignored `.env.development.local`. On 2026-11-30, the browser logged that configured token, then Firebase App Check's token exchange returned HTTP 403 while testing a cloud request. This means Firebase did not accept the debug token. Add the exact token shown in that browser's console under **App Check → Apps → Speakloop Web → Manage debug tokens** in project `speakloop-hybrid-2026`, then reload and retry. A token registered under a different Firebase web app or project will not work. The production Cloud request had succeeded earlier with the registered reCAPTCHA Enterprise provider.

The original Enterprise key was owned by a different Google Cloud project, and the first replacement used an unsupported challenge-key type. Both issues are corrected: the reCAPTCHA Enterprise API is enabled in `speakloop-hybrid-2026`, a score-based Web key restricted to `speakloop.web.app` is registered for the Speakloop Web app, and the same key is stored in `.env.local`. A production Cloud mode request now passed App Check and returned generated Join In suggestions.

The user confirmed that **Gemini Developer API** is enabled, matching the app's `GoogleAIBackend`. The last recorded project setup is Spark with no Cloud Billing account linked. I could not freshly inspect the billing page in the current browser session, so re-check it before inviting a large public audience. The Gemini Developer API free tier can run without a payment method for eligible models/features, within its limited quota; AI monitoring is not a prerequisite. If billing is later linked, Developer API usage becomes pay-as-you-go. **Agent Platform Gemini API** requires billing. See [Firebase AI Logic pricing](https://firebase.google.com/docs/ai-logic/pricing).

### Cost guardrail

Keep this Firebase project on the no-cost **Spark** plan and do not attach a Cloud Billing account while we want to avoid charges. Enabling the Gemini Developer API or reCAPTCHA Enterprise API does not by itself attach billing. With billing disabled, reCAPTCHA Essentials includes up to **10,000 assessments per organization per calendar month**; requests above that limit return a quota error until the next month, rather than being billed. Gemini Developer API use on Spark has model-specific free quotas and rate limits; when those limits are reached, requests can fail or be throttled. Do not switch to Agent Platform Gemini API, which requires billing. See Google's current [reCAPTCHA billing limits](https://docs.cloud.google.com/recaptcha/docs/billing-information?hl=en) and [Firebase AI Logic pricing](https://firebase.google.com/docs/ai-logic/pricing). This protects these AI/App Check paths from billing; other Google Cloud projects or services must be considered separately.

### Public access and abuse limits

- Speakloop currently has **no sign-in**. Anyone who can reach the deployed site can try its AI features; Firebase Authentication is not required by the app. That keeps the hackathon demo easy to try.
- Firebase App Check is initialized in the client and the production Cloud request was previously verified. App Check helps ensure calls come through an attested app, but it is not user identity and does not provide a daily allowance per person.
- There is no app-level daily request limit. Firebase AI Logic's Cloud quota has a default **100 generate-content requests per user per minute**. Before a public test, open [Firebase AI Logic API quotas](https://console.cloud.google.com/apis/api/firebasevertexai.googleapis.com/quotas?project=speakloop-hybrid-2026) and lower **Generate content requests per user per region per minute** to a value appropriate for speaking practice (a starting point of **10 RPM** is reasonable). This is a burst limit, not a daily per-person limit; Gemini Developer API RPM/RPD/TPM/TPD quotas also apply project-wide and vary by model and current tier. Exceeding quotas should reject requests, but one user may still exhaust shared free quota for other visitors.
- A Google sign-in button alone would not create a trustworthy daily cap. For the demo, keep sign-in optional and the project on Spark. If we later need individual daily allowances or attach billing, add Firebase Authentication plus a trusted server-side quota check before model requests; do not rely on a browser counter or local storage for enforcement.
- App Check replay protection is a separate, optional hardening step. The web SDK in this workspace is `firebase@12.19.0`, which supports limited-use App Check tokens. Enabling it in the client and enforcing Replay protection in **Firebase Console → App Check → APIs → Firebase AI Logic** must be done together; otherwise do not claim replay protection is active. See the [Firebase AI Logic App Check guide](https://firebase.google.com/docs/ai-logic/app-check).

**Current audit result (2026-11-30):** The app is public and anonymous, App Check is wired, and a previous production AI request succeeded. The live Hosting URL returned HTTP 200 with HSTS, `X-Content-Type-Options: nosniff`, a strict referrer policy, and a microphone-only Permissions Policy. The production dependency audit (`npm audit --omit=dev`) found no known vulnerabilities. Hosting does not currently return a Content-Security-Policy header. The exact live Cloud Billing attachment and custom quota values were not readable from this browser session, and no daily per-person AI cap is implemented. Do not describe the current setup as abuse-proof or unlimited.

On-device Gemini Nano testing needs Firebase AI Logic SDK 12.5+, desktop Chrome 139+, and a downloaded, available Chrome model. Chrome downloads and keeps this model in the local Chrome profile; generation happens on the device. Google currently requires macOS 13+, 16 GB RAM and 4 CPU cores (or a supported GPU), plus 22 GB free on the volume containing the Chrome profile. The exact model download size changes and is shown in `chrome://on-device-internals`. M4 Pro performance is likely suitable if the Mac meets those RAM and storage requirements, but model availability must be checked in that Chrome profile. **Smart mode** tries local first and falls back to cloud, so a fallback can use cloud quota; choose **On-device only** for local generation. Nano is useful for short feedback and suggestions, but it is smaller and less capable than the cloud Gemini model. It does not power the Join In group chat as a multi-turn chat; that path uses cloud fallback when available.

For **Join In**, do not send a YouTube link. Send a short situation or topic only if you want more group scenarios. Emma, Alex, and Sophie use natural-looking fictional portraits stored with the app; no portrait files are needed from you. Their replies are generated during the conversation, shown in the transcript, and spoken with character-matched browser voices. The active friend is highlighted. The starter lines are sample chat context, not prerecorded audio.

## 4. What is already wired up

- **Smart mode:** Firebase AI Logic tries on-device text generation first and can fall back to `gemini-3.5-flash-lite` in the cloud.
- **On-device only:** requires Gemini Nano through Firebase AI Logic.
- **Cloud mode:** sends the recognized transcript to Firebase AI Logic for feedback.
- **App Check:** cloud requests require a valid App Check token. A successful client-side setup flag only confirms initialization. Local debug tokens differ across browser profiles. Production Cloud mode has been exercised successfully after registering the score-based key.
- **Speech input:** browser speech recognition supplies text to Speakloop; some browsers process recognition remotely. The app does not store raw audio.
- **Video sound while speaking:** the video keeps playing. Once speech recognition actually starts, an audible YouTube clip fades to 20% of its previous volume, then fades back when speaking ends. A muted clip stays muted. Waiting for microphone permission does not start the timer or lower video sound.
- **Join In voices:** generated reply text is read aloud by the browser's built-in speech voices. Speakloop prefers English voices that match the character's voice profile and adjusts pitch and pace. Available voices vary by device; there are no prerecorded voice clips.

See the [official Firebase Hybrid AI Logic web guide](https://firebase.google.com/docs/ai-logic/hybrid/web/get-started), [App Check reCAPTCHA Enterprise guide](https://firebase.google.com/docs/app-check/web/recaptcha-enterprise-provider), and [local debug-token guide](https://firebase.google.com/docs/app-check/web/debug-provider) for the current console steps.
