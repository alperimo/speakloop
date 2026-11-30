# Hackathon submission kit

Use this as a working draft for the #BuildHybridAI 2026 Devpost entry. The app is a web project; its Firebase-backed AI path must be configured and demonstrated before submitting.

## Devpost fields

**Project name**

Speakloop

**Tagline**

Turn your doomscrolling into speaking practice.

**Platform**

Web (Chrome)

**Short description**

Speakloop turns short-form video scrolling into low-pressure English speaking practice. Describe a clip, share an opinion, respond to a creator, or join a video-free group conversation with AI friends.

**Project description**

People often consume hours of short-form video without speaking. Speakloop keeps the familiar swipe-through feed, then gives each clip one natural reason to speak. Learners can describe what they see, react to a point, or answer a question. Join In switches to a video-free conversation with fictional friends: the learner speaks, the group responds, and the transcript stays visible as the conversation continues.

Firebase AI Logic generates concise, level-aware feedback for individual speaking prompts and conversational replies for Join In. The app uses hybrid inference so a supported Chrome device can run text generation on-device, with Firebase AI Logic cloud inference available as a fallback. Firebase App Check protects AI requests. Browser speech recognition supplies the transcript; the app does not store raw recordings. Friend replies are spoken with browser text-to-speech voices.

The product is designed around one simple loop: scroll, speak, repeat. It avoids lesson menus, scores, and long grammar reports so practice fits naturally into a short feed session.

**How to use it**

1. Open the hosted app in Chrome and choose a speaking level in Settings.
2. Scroll the feed. The active YouTube clip plays; the next clip starts when it becomes active.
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

- [ ] Add Firebase web app configuration and the App Check reCAPTCHA v3 site key to local `.env.local`.
- [ ] Allowlist the local App Check debug token in Firebase Console for development. Do not commit or submit it.
- [ ] Confirm Firebase AI Logic requests succeed with App Check enforced; verify hybrid/on-device and cloud paths on supported setups.
- [ ] Build the production app and deploy it to Firebase Hosting (or another public host) with production App Check configured.
- [ ] Create a public GitHub or GitLab repository with this source and the Apache-2.0 license. Never publish `.env.local` or debug tokens.
- [ ] Record and upload the demo video publicly to YouTube; paste its link into Devpost.
- [ ] Paste the public app URL, repository URL, video URL, and English description into the Devpost submission.
- [ ] Check team eligibility and the full official rules before final submission.

## Known demo limits to describe accurately

- Join In is turn-based voice input plus generated text replies spoken through browser text-to-speech. It is not Gemini Live bidirectional audio streaming.
- Browser speech recognition support and installed English voices vary by device. Some browsers process speech recognition remotely; Speakloop stores no raw audio.
- The feed currently has two user-supplied Shorts and additional image-backed examples. See `CONTENT_PLAN.md` for the remaining 16 video slots. Join In does not need video links.
- Firebase AI requests cannot run until the project and App Check values above are configured.
