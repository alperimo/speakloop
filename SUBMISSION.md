# Hackathon submission kit

Use this as a working draft for the #BuildHybridAI 2026 Devpost entry. The app is a web project; its Firebase-backed AI path must be configured and demonstrated before submitting.

**Deadline:** November 30, 2026 at 2:00 PM PST (11:00 PM in Berlin). The official Devpost page currently shows this deadline. Confirm its live status before submitting: [#BuildHybridAI 2026](https://firebasehybridaihackathon.devpost.com/).

## Devpost fields

**Project name**

Speakloop

**Tagline**

Turn your doomscrolling into speaking practice.

**Platform**

Web (Chrome)

**Hosted app URL**

`https://speakloop.web.app` (deployed and responding)

**Public code repository**

Add the public GitHub or GitLab URL after publishing the repository.

**Demo video**

Add the public YouTube URL after recording an English demo under three minutes.

**Short description**

Speakloop turns short-form video scrolling into low-pressure English speaking practice. Describe a clip, share an opinion, respond to a creator, or join a video-free group conversation with AI friends.

**Project description**

People often consume hours of short-form video without speaking. Speakloop keeps the familiar swipe-through feed, then gives each clip one natural reason to speak. Learners can describe what they see, react to a point, or answer a question. Join In switches to a video-free conversation with fictional friends: the learner speaks, the group responds, and the transcript stays visible as the conversation continues.

Firebase AI Logic generates concise, level-aware feedback for individual speaking prompts and conversational replies for Join In. The app uses hybrid inference so a supported Chrome device can run text generation on-device, with Firebase AI Logic cloud inference available as a fallback. Firebase App Check protects AI requests. Browser speech recognition supplies the transcript; the app does not store raw recordings. Friend replies are spoken with browser text-to-speech voices.

The product is designed around one simple loop: scroll, speak, repeat. It avoids lesson menus, scores, and long grammar reports so practice fits naturally into a short feed session.

**How to use it**

1. Open the hosted app in Chrome. Auto is selected by default; Settings also offers manual choices from A1 to C2.
2. Start the first clip with a tap. After that, scrolling forward or back starts the active YouTube clip automatically with sound. Use the YouTube player controls to mute or unmute it.
3. Tap the microphone, allow microphone access, and speak. The timer starts only after speech recognition starts. During speaking, the video keeps playing at reduced volume.
4. For Describe, Opinions, and Respond, review one compact suggestion. In Join In, continue the conversation with the friends and review useful language at the end.

## Demo video outline (target: 2:20)

Record in English or add English subtitles. Show the actual app running in Chrome; keep the whole video under three minutes.

| Time      | Show                                                                       | Narration                                                                                                                                                                           |
| --------- | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0:00–0:15 | Open the feed and scroll to a short                                        | “Short video feeds invite us to watch. Speakloop gives each scroll a reason to speak.”                                                                                              |
| 0:15–0:40 | Play a clip, tap the mic, speak, show compact feedback                     | “I can describe, react, or respond in my own words. The video keeps playing quietly while I speak.”                                                                                 |
| 0:40–1:00 | Show the feedback mode/source and level setting                            | “Firebase AI Logic gives a brief, level-aware response. On supported Chrome devices, hybrid inference can use Gemini Nano locally and fall back to the cloud.”                      |
| 1:00–1:35 | Enter Join In; let one friend speak, then answer and show transcript/reply | “Join In is a video-free group conversation. The friends’ replies are generated for this conversation, shown in the transcript, and spoken with distinct available browser voices.” |
| 1:35–1:55 | Tap Help Me and show the three response options                            | “If I get stuck, I can ask for a phrase that is simple, more natural, or keeps the conversation going.”                                                                             |
| 1:55–2:15 | End and review; show one improvement and expression                        | “The conversation stays social. I can review a couple of useful improvements when I’m done.”                                                                                        |
| 2:15–2:20 | Show Speakloop name and tagline                                            | “Speakloop. Scroll. Speak. Repeat.”                                                                                                                                                 |

Only narrate the on-device path if the recording actually runs on a supported device and the response source confirms it. Only narrate the cloud fallback if that request has been verified too.

## Submission readiness checklist

- [x] Firebase Web app configuration and the reCAPTCHA Enterprise site key are in the ignored local `.env.local`.
- [x] A score-based reCAPTCHA Enterprise key for `speakloop.web.app` is registered with the Speakloop Web app in Firebase App Check.
- [ ] Add the Codex in-app browser's local debug token to App Check if local AI requests are needed. The user's Chrome profile has its own token. Never commit either token.
- [x] Firebase AI Logic with the Gemini Developer API returned a successful production Cloud mode response with App Check.
- [ ] Verify and capture a successful on-device Gemini Nano response in a supported Chrome setup. The Smart mode fallback works through the cloud when local inference is unavailable.
- [x] Production build deployed to Firebase Hosting; `https://speakloop.web.app` responds.
- [ ] Publish a public GitHub or GitLab repository with the source, assets, setup instructions, and Apache-2.0 license. Exclude `.env.local` and debug tokens.
- [ ] Record and upload a demo video publicly to YouTube, in English or with English subtitles, under three minutes.
- [ ] Submit the public app URL, public repository URL, demo video URL, and English project description on Devpost.
- [ ] Confirm team eligibility and official rules before final submission.

## Known demo limits to describe accurately

- Join In is turn-based voice input plus generated text replies spoken through browser text-to-speech. It is not Gemini Live bidirectional audio streaming.
- Browser speech recognition support and installed English voices vary by device. Some browsers process speech recognition remotely; Speakloop stores no raw audio.
- The feed contains 18 core YouTube Short prompts plus one extra breakfast clip. The previously used horizontal New York video was replaced with a vertical Short. See `CONTENT_PLAN.md`; Join In does not need video links.
- Production Cloud mode has been verified with App Check. Local AI requests need the debug token for the specific browser profile and local origin.
- Devpost requires a public, open source repository and a public YouTube demo video; hosted app URLs are strongly encouraged. Submission materials must be in English, and the project must be free to use. The on-device model path still needs a supported-device verification before the demo claims it.
