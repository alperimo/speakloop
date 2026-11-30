# What Speakloop still needs

This is the shared checklist for the few things that need your account, a decision, or content from you. Update the boxes here as we go.

## Firebase and App Check

- [x] A separate Firebase project and Speakloop Web app exist. The web app configuration is already in the private, ignored `.env.local` file.
- [ ] Sign in to the Google account that owns the Speakloop Firebase project in the open Console tab, then tell me when you're back. Do not send me your password or sign-in code.
- [ ] Create a reCAPTCHA Enterprise **Web** key for the app's eventual public domain in Google Cloud Console. Share only its public **site key**, or paste it into `VITE_FIREBASE_RECAPTCHA_ENTERPRISE_SITE_KEY` in `.env.local` yourself. Do not add `localhost` to this production key.
- [ ] In Firebase Console → **App Check → Apps**, register the Speakloop Web app using that same key.
- [ ] For local testing, leave `VITE_FIREBASE_APPCHECK_DEBUG=true`, open the local app, and allowlist the debug token shown in the browser console under **App Check → Apps → Manage debug tokens**. Keep the token private; don't send it or commit it.
- [ ] In **App Check → APIs**, review Firebase AI Logic request metrics and enable enforcement once valid requests are arriving.
- [ ] In **AI Logic**, make sure the Gemini Developer API is enabled for the project.

You do **not** need to create or send a Gemini API key. Firebase AI Logic uses the Firebase project. Never share a service-account file, private key, reCAPTCHA secret, or App Check debug token. The reCAPTCHA Enterprise site key is the only new key the app needs from you.

Firebase Console: [console.firebase.google.com](https://console.firebase.google.com/)

Google Cloud reCAPTCHA: [console.cloud.google.com/security/recaptcha](https://console.cloud.google.com/security/recaptcha)

Step-by-step details: [FIREBASE_SETUP.md](FIREBASE_SETUP.md).

## Video links

- [x] Two Shorts you sent are connected to Describe and Respond examples.
- [ ] Send 16 more video links to reach the 18 video prompts planned for Describe, Opinions, and Respond. **YouTube Shorts links are preferred**; regular 16:9 YouTube links also work. Keep clips under three minutes and make sure embedding is enabled.
- [ ] For each link, include the video title or a few words about what happens. If you already know them, also add a preferred format (`Describe`, `Opinions`, or `Respond`), learner level (`A1`–`B2`), and the question the learner should answer. If you only send links and a short description, I can choose the rest.

Copy and fill this for each clip (a numbered list is fine):

```text
YouTube link:
What happens in the clip:
Format (optional):
Level (optional):
Speaking question (optional):
```

Full 24-item map and topic balance: [CONTENT_PLAN.md](CONTENT_PLAN.md).

## Join In

- [x] Join In is a video-free group voice room. No YouTube links or portrait files are needed.
- [x] Emma, Alex, and Sophie have natural-looking, fictional portrait photos included in the app, with some background visible in their circular crops. Their spoken voices are assigned to match the characters; the generated reply text is read by the browser's available English voice, with character-specific pitch and pace. There is no prerecorded audio, and you do not need to provide portraits.
- [ ] Send a situation or topic only if you want additional friend groups. Otherwise, the six starter scenarios and Emma, Alex, and Sophie are ready to use.

Current conversation input is turn-based: tap the mic, speak, then the AI friends reply in sequence. The current implementation is not an always-open Gemini Live call. It stays video-free and makes each friend visible while their generated line is spoken.

## Audio behavior while speaking

- [x] A video keeps playing while you speak; it does not pause.
- [x] After the browser grants microphone access and speech recognition starts, an audible YouTube video fades to 20% of its previous volume. When speaking stops, it fades back to the previous level. A muted video stays muted.
- [x] Waiting for the microphone permission prompt does not start the timer or change video volume.
