# What Speakloop still needs

This is the shared checklist for the few things that need your account, a decision, or content from you. Update the boxes here as we go.

## Firebase and App Check

- [x] A separate Firebase project and Speakloop Web app exist. The web app configuration is already in the private, ignored `.env.local` file.
- [x] The reCAPTCHA Enterprise site key is present in the ignored `.env.local` file. Its value stays private and is not printed or committed.
- [x] A score-based reCAPTCHA Enterprise Web key is restricted to `speakloop.web.app`, registered to Speakloop Web in the correct Firebase project, and matches the private key in `.env.local`.
- [ ] For local testing at `http://localhost:4173`, ensure the fixed debug token from ignored `.env.development.local` is listed under **App Check → Apps → Speakloop Web → Manage debug tokens** in project `speakloop-hybrid-2026`. The user reports registering a token, but a live cloud request still received HTTP 403 from App Check. Confirm the entry matches the exact value logged by this local app and is attached to the correct Firebase web app. Refresh after registering it. Do not commit tokens.
- [x] Gemini Developer API is enabled (confirmed by the user).
- [x] Keep the Firebase project on Spark with no Cloud Billing account attached for the no-charge setup. reCAPTCHA Essentials is free up to 10,000 assessments per organization per month; over quota, requests fail until reset. Gemini Developer API quotas are limited and model-specific. Do not switch to Agent Platform Gemini API if billing must stay off.
- [x] AI monitoring is optional; it is not required for the successful test request.
- [x] Firebase Hosting at `https://speakloop.web.app` loads.
- [x] Production Cloud mode completed a Firebase AI Logic Join In suggestion request after App Check was corrected.
- [x] On 2026-11-30, production Hosting returned HTTP 200 with HSTS, `nosniff`, strict referrer, and microphone-only Permissions Policy headers; `npm audit --omit=dev` reported no known vulnerabilities. Content-Security-Policy is not currently configured.
- [ ] Before inviting a broad public audience, verify the project is still on Spark with no Cloud Billing account attached, then lower Firebase AI Logic API's **Generate content requests per user per region per minute** quota from its 100 RPM default (suggested starting point: 10 RPM). This is a burst limit, not a daily user limit.
- [ ] If adding individual daily allowances or attaching billing later, add Firebase Authentication and enforce per-account limits on a trusted server. There is no sign-in or daily AI cap in the current app. A Google sign-in button alone is not rate limiting.
- [ ] Optional replay hardening: enable limited-use App Check tokens in the web SDK and then enforce Replay protection for Firebase AI Logic in App Check. Do not enforce Replay protection until the client is deployed with limited-use tokens.

You do **not** need to create or send a Gemini API key. Firebase AI Logic uses the Firebase project. Never share a service-account file, private key, reCAPTCHA secret, or App Check debug token. The reCAPTCHA Enterprise site key is the only new key the app needs from you.

Firebase Console: [console.firebase.google.com](https://console.firebase.google.com/)

Google Cloud reCAPTCHA: [console.cloud.google.com/security/recaptcha](https://console.cloud.google.com/security/recaptcha)

Step-by-step details: [FIREBASE_SETUP.md](FIREBASE_SETUP.md).

## Video links

- [x] The 18 core video prompts and six additional video prompts are connected to YouTube: 23 Shorts plus the supplied 2:56 landscape New York interview.
- [x] The five added slots use the supplied alternative hiking, tiny-home and adventure clips, the earlier Easy Languages video, and a short food “would you rather” clip.
- [x] The video titles and descriptions were reviewed and the speaking prompts were adapted to the clip topics. Some clips do not have captions, so their prompts avoid relying on unverified dialogue or fine visual details.
- [ ] During content review, confirm each creator allows embedding and check that its visuals match the prompt. Any clip with embedding disabled or a mismatch should be replaced or retitled.

For future clips, use this format (a numbered list is fine):

```text
YouTube link:
What happens in the clip:
Format (optional):
Level (optional):
Speaking question (optional):
```

Full video map, selected alternatives, and topic notes: [CONTENT_PLAN.md](CONTENT_PLAN.md).

## Join In

- [x] Join In is a video-free group voice room. No YouTube links or portrait files are needed.
- [x] Emma, Alex, and Sophie have natural-looking, fictional portrait photos included in the app, with some background visible in their circular crops. Their spoken voices are assigned to match the characters; the generated reply text is read by the browser's available English voice, with character-specific pitch and pace. There is no prerecorded audio, and you do not need to provide portraits.
- [ ] Send a situation or topic only if you want additional friend groups. Otherwise, the six starter scenarios and Emma, Alex, and Sophie are ready to use.

Current conversation input is turn-based: tap the mic, speak, then the AI friends reply in sequence. The current implementation is not an always-open Gemini Live call. It stays video-free and makes each friend visible while their generated line is spoken.

## Audio behavior while speaking

- [x] A video keeps playing while you speak; it does not pause.
- [x] Active YouTube videos autoplay with sound after the first feed interaction. Use YouTube’s built-in controls to mute the active clip. After microphone permission is granted and recognition starts, an audible video fades to 20% volume while the learner speaks, then returns to its earlier volume; a muted clip stays muted.
- [x] Waiting for the microphone permission prompt does not start the timer or change video volume.
