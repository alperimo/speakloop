export type Format = "describe" | "react" | "respond" | "join";
export type Character = {
  id: string;
  name: string;
  tone: string;
  personality: string;
  skin: string;
  hair: string;
  shirt: string;
  avatar: string;
  voice: { pitch: number; rate: number; gender: "female" | "male" };
};
export type DialogueLine = { speaker: string; text: string };
export type Challenge = {
  id: string;
  format: Format;
  level: "A1" | "A2" | "B1" | "B2";
  topic: string;
  title: string;
  prompt: string;
  context: string;
  image: string;
  videoUrl?: string;
  videoAspect?: "portrait" | "landscape";
  hint: string;
  duration: string;
  characters?: Character[];
  openingDialogue?: DialogueLine[];
};

export function getYoutubeEmbedUrl(url: string, autoplay: boolean) {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");
    const parts = parsed.pathname.split("/").filter(Boolean);
    let videoId: string | undefined;
    if (host === "youtu.be") videoId = parts[0];
    if (host.endsWith("youtube.com") || host === "youtube-nocookie.com") {
      videoId = parsed.searchParams.get("v") ?? undefined;
      if (!videoId && ["embed", "shorts", "live"].includes(parts[0])) {
        videoId = parts[1];
      }
    }
    if (!videoId || !/^[\w-]{11}$/.test(videoId)) return undefined;
    const params = new URLSearchParams({
      autoplay: autoplay ? "1" : "0",
      mute: autoplay ? "1" : "0",
      playsinline: "1",
      rel: "0",
      enablejsapi: "1",
    });
    if (typeof window !== "undefined")
      params.set("origin", window.location.origin);
    return `https://www.youtube-nocookie.com/embed/${videoId}?${params}`;
  } catch {
    return undefined;
  }
}

export function getYoutubeVideoAspect(url: string) {
  try {
    const parsed = new URL(url);
    return parsed.pathname.split("/").filter(Boolean)[0] === "shorts"
      ? "portrait"
      : "landscape";
  } catch {
    return "portrait";
  }
}

const photos = {
  train:
    "https://images.unsplash.com/photo-1750261346474-bebd65e5b6cd?auto=format&fit=crop&w=1500&q=85",
  city: "https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1500&q=85",
  cafe: "https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=1500&q=85",
  friends:
    "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1500&q=85",
  market:
    "https://images.unsplash.com/photo-1488459716781-31db52582fe9?auto=format&fit=crop&w=1500&q=85",
  beach:
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1500&q=85",
  kitchen:
    "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1500&q=85",
  park: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1500&q=85",
  home: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1500&q=85",
  food: "https://images.unsplash.com/photo-1546549032-9571cd6b27df?auto=format&fit=crop&w=1500&q=85",
  street:
    "https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1500&q=85",
};
const people: Record<string, Character> = {
  emma: {
    id: "emma",
    name: "Emma",
    tone: "#e8b8ff",
    personality:
      "warm and encouraging; likes finding new cafés and bringing people together",
    skin: "#f1c1a6",
    hair: "#654134",
    shirt: "#9b72c8",
    avatar: "/avatars/emma.webp?v=2",
    voice: { pitch: 1.08, rate: 0.96, gender: "female" },
  },
  alex: {
    id: "alex",
    name: "Alex",
    tone: "#bdf567",
    personality:
      "upbeat and spontaneous; enjoys trying food and making simple plans",
    skin: "#d99a70",
    hair: "#302723",
    shirt: "#56795e",
    avatar: "/avatars/alex.webp?v=2",
    voice: { pitch: 0.92, rate: 1.01, gender: "male" },
  },
  sophie: {
    id: "sophie",
    name: "Sophie",
    tone: "#94c6ff",
    personality:
      "thoughtful and curious; asks friendly follow-up questions and enjoys art",
    skin: "#e9b18f",
    hair: "#342c44",
    shirt: "#6794c2",
    avatar: "/avatars/sophie.webp?v=2",
    voice: { pitch: 1.18, rate: 1.02, gender: "female" },
  },
};
const friendGroup = Object.values(people);
export const challenges: Challenge[] = [
  {
    id: "describe-positano",
    format: "describe",
    level: "A2",
    topic: "Travel",
    title: "What do you notice about Positano?",
    prompt: "Describe the colors and the view.",
    context:
      "A short travel video shows the colorful coastal town of Positano on Italy’s Amalfi Coast.",
    image: photos.beach,
    videoUrl: "https://www.youtube.com/shorts/NN2d3ua96L4",
    videoAspect: "portrait",
    hint: "The first thing I notice is…",
    duration: "0:15",
  },
  {
    id: "describe-breakfast",
    format: "describe",
    level: "A1",
    topic: "Food",
    title: "What is happening in the kitchen?",
    prompt: "Describe what you can see.",
    context: "Someone is making a simple breakfast in a bright home kitchen.",
    image: photos.kitchen,
    hint: "First, they…",
    duration: "0:15",
  },
  {
    id: "respond-tiktok-shopping",
    format: "respond",
    level: "B1",
    topic: "Social media",
    title: "Have you ever bought anything because of TikTok?",
    prompt: "Tell us what it was and if you liked it.",
    context:
      "A New York street interviewer asks people whether a TikTok video ever influenced something they bought.",
    image: photos.street,
    videoUrl: "https://www.youtube.com/shorts/4O6qj9JWNzE",
    videoAspect: "portrait",
    hint: "I once bought… after seeing it on TikTok.",
    duration: "0:25",
  },
  {
    id: "respond-favorite-food",
    format: "respond",
    level: "A1",
    topic: "Food",
    title: "What food do you enjoy most?",
    prompt: "Tell us what you like and why.",
    context: "A friendly creator asks viewers about a food they really enjoy.",
    image: photos.food,
    hint: "My favorite food is… because…",
    duration: "0:15",
  },
  {
    id: "react-solo",
    format: "react",
    level: "B1",
    topic: "Travel",
    title: "Would you travel the world alone?",
    prompt: "Tell us why or why not.",
    context:
      "A woman is enjoying a quiet train journey and talking about travelling on her own.",
    image: photos.train,
    hint: "I would love to travel alone because…",
    duration: "0:18",
  },
  {
    id: "react-weekend",
    format: "react",
    level: "A2",
    topic: "Free time",
    title: "Would you rather relax or go out?",
    prompt: "Tell us which sounds better to you.",
    context:
      "A creator compares a quiet weekend at home with a busy day out with friends.",
    image: photos.friends,
    hint: "I would rather… because…",
    duration: "0:20",
  },
  {
    id: "describe-city",
    format: "describe",
    level: "B1",
    topic: "At home",
    title: "What changed in this room?",
    prompt: "Describe how the space feels now.",
    context:
      "A small room has been refreshed with a few thoughtful changes to make it feel brighter and more welcoming.",
    image: photos.home,
    hint: "It feels more… because…",
    duration: "0:15",
  },
  {
    id: "describe-getting-ready",
    format: "describe",
    level: "A1",
    topic: "Everyday life",
    title: "What is this person getting ready to do?",
    prompt: "Describe the small details you notice.",
    context:
      "A person gets ready to leave home, gathering their things before heading out.",
    image: photos.home,
    hint: "They are getting ready to…",
    duration: "0:15",
  },
  {
    id: "respond-cafe",
    format: "respond",
    level: "A2",
    topic: "Everyday life",
    title: "What makes a café feel welcoming?",
    prompt: "Answer in your own words.",
    context:
      "A small neighborhood café with a warm counter, wooden tables and soft afternoon light.",
    image: photos.cafe,
    hint: "A café feels welcoming when…",
    duration: "0:15",
  },
  {
    id: "respond-weekend-plans",
    format: "respond",
    level: "A2",
    topic: "Weekend plans",
    title: "What would you like to do this weekend?",
    prompt: "Share one idea with the group.",
    context: "A friend asks what you would like to do this weekend.",
    image: photos.friends,
    hint: "I’d like to… How about you?",
    duration: "0:15",
  },
  {
    id: "join-weekend",
    format: "join",
    level: "B1",
    topic: "Weekend plans",
    title: "Plan a weekend together",
    prompt: "Join the conversation.",
    context: "A group of friends is deciding what to do together this weekend.",
    image: photos.friends,
    hint: "We could…",
    duration: "2 min",
    characters: friendGroup,
    openingDialogue: [
      { speaker: "emma", text: "We should do something fun this weekend!" },
      { speaker: "alex", text: "How about a trip to the beach?" },
      { speaker: "sophie", text: "That sounds fun. What do you think?" },
    ],
  },
  {
    id: "join-dinner",
    format: "join",
    level: "A2",
    topic: "Dinner plans",
    title: "Choose something for dinner",
    prompt: "Join the conversation.",
    context:
      "Three friends are hungry and deciding what to eat together tonight.",
    image: photos.friends,
    hint: "We could try…",
    duration: "2 min",
    characters: friendGroup,
    openingDialogue: [
      {
        speaker: "emma",
        text: "I’m getting hungry. What should we have for dinner?",
      },
      { speaker: "alex", text: "We could try that new noodle place." },
      {
        speaker: "sophie",
        text: "That sounds good. What are you in the mood for?",
      },
    ],
  },
  {
    id: "join-movie-night",
    format: "join",
    level: "A2",
    topic: "Movie night",
    title: "Pick a movie for tonight",
    prompt: "Join the conversation.",
    context: "Three friends are picking a film to watch together at home.",
    image: photos.friends,
    hint: "How about watching…?",
    duration: "2 min",
    characters: friendGroup,
    openingDialogue: [
      { speaker: "alex", text: "We need to pick a movie for tonight." },
      { speaker: "sophie", text: "I’d love something funny." },
      { speaker: "emma", text: "Do you have a film in mind?" },
    ],
  },
  {
    id: "join-hobbies",
    format: "join",
    level: "B1",
    topic: "New friends",
    title: "Talk about what you enjoy",
    prompt: "Join the conversation.",
    context:
      "Three people have just met at a café and are talking about their hobbies.",
    image: photos.friends,
    hint: "In my free time, I…",
    duration: "2 min",
    characters: friendGroup,
    openingDialogue: [
      {
        speaker: "emma",
        text: "What do you both like doing in your free time?",
      },
      { speaker: "sophie", text: "I’ve started going to a pottery class." },
      { speaker: "alex", text: "I’m always looking for a new hobby to try." },
    ],
  },
  {
    id: "join-after-work",
    format: "join",
    level: "B1",
    topic: "After work",
    title: "Make a plan after work",
    prompt: "Join the conversation.",
    context: "Three colleagues are deciding where to go after work on Friday.",
    image: photos.friends,
    hint: "I’d be up for…",
    duration: "2 min",
    characters: friendGroup,
    openingDialogue: [
      {
        speaker: "alex",
        text: "Friday is finally here. Should we do something after work?",
      },
      {
        speaker: "emma",
        text: "I’d love to sit somewhere outside if it’s sunny.",
      },
      { speaker: "sophie", text: "What would you be up for?" },
    ],
  },
  {
    id: "join-travel-change",
    format: "join",
    level: "B2",
    topic: "Travel plans",
    title: "Change the travel plan",
    prompt: "Join the conversation.",
    context:
      "Three friends are adapting their travel plans after a train delay.",
    image: photos.friends,
    hint: "We could either… or…",
    duration: "2 min",
    characters: friendGroup,
    openingDialogue: [
      { speaker: "sophie", text: "Our train is delayed by two hours." },
      {
        speaker: "alex",
        text: "We could wait here, or find another way to get there.",
      },
      { speaker: "emma", text: "What do you think would work best?" },
    ],
  },
  {
    id: "react-city",
    format: "react",
    level: "B1",
    topic: "City life",
    title: "Would you choose a big city or a smaller town?",
    prompt: "Where would you rather live, and why?",
    context:
      "A busy city at night, full of bright lights, people and movement.",
    image: photos.city,
    hint: "I think I could live in a big city because…",
    duration: "0:20",
  },
  {
    id: "react-social-media",
    format: "react",
    level: "B2",
    topic: "Technology",
    title: "Does social media bring people closer?",
    prompt: "Share your view and an example.",
    context:
      "A creator shares a thoughtful view about how social media affects friendships.",
    image: photos.city,
    hint: "I think it can… because…",
    duration: "0:25",
  },
  {
    id: "describe-market",
    format: "describe",
    level: "A1",
    topic: "Food",
    title: "What can you see at the market?",
    prompt: "Say a few things you notice.",
    context: "A colorful market stall filled with fresh fruit and vegetables.",
    image: photos.market,
    hint: "I can see…",
    duration: "0:12",
  },
  {
    id: "describe-park",
    format: "describe",
    level: "A2",
    topic: "Nature",
    title: "Describe this place",
    prompt: "What might it feel like to spend time here?",
    context:
      "A peaceful green park beside a lake, with trees and a walking path.",
    image: photos.park,
    hint: "It looks… and I can see…",
    duration: "0:15",
  },
  {
    id: "respond-cooking",
    format: "respond",
    level: "A2",
    topic: "Food",
    title: "What do you think they are making?",
    prompt: "Make a guess and explain why.",
    context: "Someone is preparing a meal in a bright home kitchen.",
    image: photos.kitchen,
    hint: "I think they are making… because…",
    duration: "0:16",
  },
  {
    id: "respond-travel-memory",
    format: "respond",
    level: "B1",
    topic: "Travel",
    title: "What trip do you remember most?",
    prompt: "Tell us where you went and what stood out.",
    context: "A travel host asks viewers to share a memorable trip.",
    image: photos.train,
    hint: "I’ll always remember… because…",
    duration: "0:20",
  },
  {
    id: "react-beach",
    format: "react",
    level: "B2",
    topic: "Travel",
    title: "Where would you go to switch off?",
    prompt: "Describe your ideal escape.",
    context: "A peaceful beach with clear water and open sky.",
    image: photos.beach,
    hint: "When I need a break, I like to…",
    duration: "0:20",
  },
  {
    id: "react-food-choice",
    format: "react",
    level: "B1",
    topic: "Food",
    title: "Would you try a new dish or choose a favorite?",
    prompt: "Tell us what you usually do.",
    context:
      "A food creator talks about trying unfamiliar dishes instead of ordering a favorite meal.",
    image: photos.food,
    hint: "I usually choose… but…",
    duration: "0:20",
  },
];
export const formatLabels: Record<Format | "all", string> = {
  all: "For you",
  describe: "Describe",
  react: "Opinions",
  respond: "Respond",
  join: "Join in",
};
