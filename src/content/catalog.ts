import type { LearnerLevel } from "./config";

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
  voice: {
    pitch: number;
    rate: number;
    gender: "female" | "male";
    modelVoice: string;
    style: string;
  };
};
export type DialogueLine = { speaker: string; text: string };
export type Challenge = {
  id: string;
  format: Format;
  level: LearnerLevel;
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
      mute: "0",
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
    voice: {
      pitch: 1.08,
      rate: 0.96,
      gender: "female",
      modelVoice: "Kore",
      style:
        "Warm, natural, and friendly. Speak like a relaxed young adult chatting with close friends. Use gentle enthusiasm and conversational pacing.",
    },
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
    voice: {
      pitch: 0.92,
      rate: 1.01,
      gender: "male",
      modelVoice: "Puck",
      style:
        "Upbeat, natural, and easygoing. Speak like a relaxed young adult chatting with close friends, with light energy and conversational pacing.",
    },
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
    voice: {
      pitch: 1.18,
      rate: 1.02,
      gender: "female",
      modelVoice: "Aoede",
      style:
        "Thoughtful, curious, and natural. Speak like a relaxed young adult chatting with close friends, with a warm tone and conversational pacing.",
    },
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
    title: "What do you notice about this breakfast?",
    prompt: "Describe what you can see being made.",
    context: "A quick, healthy breakfast is prepared at home.",
    image: photos.kitchen,
    videoUrl: "https://www.youtube.com/shorts/3dG81oTRS-Y",
    videoAspect: "portrait",
    hint: "First, I can see…",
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
    title: "Did the video guess your favorite food?",
    prompt: "Tell us what food you would pick.",
    context: "A playful creator tries to guess the viewer’s favorite food.",
    image: photos.food,
    videoUrl: "https://www.youtube.com/shorts/f3vAd4I2Kao",
    videoAspect: "portrait",
    hint: "My favorite food is… because…",
    duration: "0:15",
  },
  {
    id: "react-solo",
    format: "react",
    level: "B1",
    topic: "Travel",
    title: "What could feel rewarding or challenging about solo travel?",
    prompt:
      "Share one thing you would enjoy and one thing you would find difficult.",
    context: "A traveler shares how it felt to take a solo backpacking trip.",
    image: photos.train,
    videoUrl: "https://www.youtube.com/shorts/TbJyu1Tyw6o",
    videoAspect: "portrait",
    hint: "I would love to travel alone because…",
    duration: "0:18",
  },
  {
    id: "react-weekend",
    format: "react",
    level: "B1",
    topic: "Family",
    title: "What matters most to a child?",
    prompt: "Share your view about being present.",
    context:
      "A short story contrasts a busy parent with one who makes time for their child.",
    image: photos.friends,
    videoUrl: "https://www.youtube.com/shorts/ea228ng-dvw",
    videoAspect: "portrait",
    hint: "I believe children need…",
    duration: "0:20",
  },
  {
    id: "describe-city",
    format: "describe",
    level: "B1",
    topic: "Home design",
    title: "How did this small room change?",
    prompt: "Describe the transformation you notice.",
    context:
      "A small room is transformed into a cozy, functional living space.",
    image: photos.home,
    videoUrl: "https://www.youtube.com/shorts/RG3A3EzgWco",
    videoAspect: "portrait",
    hint: "The room changed from… to…",
    duration: "0:15",
  },
  {
    id: "describe-getting-ready",
    format: "respond",
    level: "B1",
    topic: "Living at home",
    title: "Would you rather move out or live at home?",
    prompt: "Choose one and tell us why.",
    context: "A short comparison explores moving out and living at home.",
    image: photos.home,
    videoUrl: "https://www.youtube.com/shorts/p3yKniOaHYo",
    videoAspect: "portrait",
    hint: "I would rather… because…",
    duration: "0:15",
  },
  {
    id: "respond-cafe",
    format: "respond",
    level: "A2",
    topic: "Everyday life",
    title: "Order a coffee in your own words",
    prompt: "Choose a drink, milk, and how you want it served.",
    context:
      "A short real-life English conversation takes place at a coffee shop.",
    image: photos.cafe,
    videoUrl: "https://www.youtube.com/shorts/LWRWHesgcIg",
    videoAspect: "portrait",
    hint: "Could I have a vanilla latte with oat milk, please?",
    duration: "0:15",
  },
  {
    id: "respond-weekend-plans",
    format: "respond",
    level: "A2",
    topic: "Weekend plans",
    title: "How do you like to spend your weekend?",
    prompt: "Share one thing you enjoy doing.",
    context: "A creator gives a quick look at how they spend a weekend.",
    image: photos.friends,
    videoUrl: "https://www.youtube.com/shorts/-7pfdIahhtk",
    videoAspect: "portrait",
    hint: "On weekends, I like to…",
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
    level: "B2",
    topic: "City life",
    title: "Do you have to be born in New York to be a New Yorker?",
    prompt: "What makes someone a local?",
    context:
      "A subway interview debates whether someone has to be born in New York to be a New Yorker.",
    image: photos.city,
    videoUrl: "https://www.youtube.com/shorts/N4y4V7B-oDY",
    videoAspect: "portrait",
    hint: "A person is a local when…",
    duration: "2:15",
  },
  {
    id: "react-social-media",
    format: "react",
    level: "B2",
    topic: "Technology",
    title: "Does social media show real life?",
    prompt: "Compare what people post with everyday life.",
    context: "A short comedy contrasts social media with reality.",
    image: photos.city,
    videoUrl: "https://www.youtube.com/shorts/hVY6gXrdD7Y",
    videoAspect: "portrait",
    hint: "Online, people often… but in real life…",
    duration: "0:25",
  },
  {
    id: "describe-market",
    format: "describe",
    level: "A2",
    topic: "Food",
    title: "What makes this sandwich stand out?",
    prompt: "Describe what you notice about it.",
    context: "A street-food video features a popular sandwich in London.",
    image: photos.market,
    videoUrl: "https://www.youtube.com/shorts/V8DQPf4Yy8s",
    videoAspect: "portrait",
    hint: "The sandwich looks…",
    duration: "0:12",
  },
  {
    id: "describe-park",
    format: "describe",
    level: "A2",
    topic: "Nature",
    title: "What stands out about this canyon?",
    prompt: "Describe the setting and one detail you notice.",
    context:
      "A short travel clip shows The Narrows hike in Zion National Park.",
    image: photos.park,
    videoUrl: "https://www.youtube.com/shorts/XgjxgJG637c",
    videoAspect: "portrait",
    hint: "It looks… and I can see…",
    duration: "0:15",
  },
  {
    id: "respond-cooking",
    format: "respond",
    level: "A2",
    topic: "Meal planning",
    title: "Do you plan your meals ahead?",
    prompt: "Tell us how you like to plan your meals.",
    context: "A comedy short jokes about what happens when people meal prep.",
    image: photos.kitchen,
    videoUrl: "https://www.youtube.com/shorts/ytuELhnH4MI",
    videoAspect: "portrait",
    hint: "I usually prepare food…",
    duration: "0:16",
  },
  {
    id: "respond-travel-memory",
    format: "respond",
    level: "B1",
    topic: "Travel",
    title: "What trip with family do you remember?",
    prompt: "Tell us where you went and what made it memorable.",
    context: "A short video is tagged as a memorable family trip.",
    image: photos.train,
    videoUrl: "https://www.youtube.com/shorts/0FGVpMvhhIA",
    videoAspect: "portrait",
    hint: "I’ll always remember… because…",
    duration: "0:20",
  },
  {
    id: "react-beach",
    format: "react",
    level: "B2",
    topic: "Travel",
    title: "Which place would help you unwind?",
    prompt: "Choose a place and say why it feels calming.",
    context: "A short video asks viewers to choose a place to calm their mind.",
    image: photos.beach,
    videoUrl: "https://www.youtube.com/shorts/LvyNtkyVcJ8",
    videoAspect: "portrait",
    hint: "When I need a break, I like to…",
    duration: "0:20",
  },
  {
    id: "react-food-choice",
    format: "react",
    level: "B1",
    topic: "Food",
    title: "Would you let a friend choose your dinner?",
    prompt: "Which meal would you try, and why?",
    context: "Friends order dinner for one another and compare the meals.",
    image: photos.food,
    videoUrl: "https://www.youtube.com/shorts/bkfX4Oa9xGI",
    videoAspect: "portrait",
    hint: "I usually choose… but…",
    duration: "0:20",
  },
  {
    id: "react-breakfast-hacks",
    format: "react",
    level: "A2",
    topic: "Food",
    title: "Which breakfast idea would you try?",
    prompt: "Pick one and tell us why.",
    context: "A short video shows different breakfast food hacks.",
    image: photos.food,
    videoUrl: "https://www.youtube.com/shorts/Gs36em6LjV8",
    videoAspect: "portrait",
    hint: "I’d try… because…",
    duration: "0:24",
  },
  {
    id: "describe-lake-district",
    format: "describe",
    level: "B1",
    topic: "Outdoors",
    title: "Would you try this hiking route?",
    prompt: "Describe one part that looks challenging or enjoyable.",
    context:
      "A short hike follows the Ullswater Way in England’s Lake District, with hills and lakeside paths.",
    image: photos.park,
    videoUrl: "https://www.youtube.com/shorts/JagviIJdayU",
    videoAspect: "portrait",
    hint: "I’d enjoy… but I might find… challenging.",
    duration: "1:10",
  },
  {
    id: "describe-japan-home",
    format: "describe",
    level: "A2",
    topic: "Home design",
    title: "What makes this tiny home work?",
    prompt: "Describe how the space could be used.",
    context:
      "A short transformation turns a very small Japanese house into a cozy room.",
    image: photos.home,
    videoUrl: "https://www.youtube.com/shorts/1xSSAcdSL6A",
    videoAspect: "portrait",
    hint: "The space feels… because…",
    duration: "0:17",
  },
  {
    id: "react-new-york-likes",
    format: "react",
    level: "B1",
    topic: "City life",
    title: "What do people like about New York?",
    prompt: "Which answer do you agree with most?",
    context:
      "Exchange students ask people in New York what they like about the city.",
    image: photos.city,
    videoUrl: "https://www.youtube.com/watch?v=AmlF6xq2SaQ",
    videoAspect: "landscape",
    hint: "I agree with… because…",
    duration: "2:56",
  },
  {
    id: "respond-adventure",
    format: "respond",
    level: "B1",
    topic: "Travel",
    title: "Where would you like to explore?",
    prompt: "Name a place and say what you’d do there.",
    context:
      "A short adventure and nature video invites viewers to imagine exploring outdoors.",
    image: photos.beach,
    videoUrl: "https://www.youtube.com/shorts/nUBCDS_htqQ",
    videoAspect: "portrait",
    hint: "I’d like to explore… and…",
    duration: "0:16",
  },
  {
    id: "respond-food-choice",
    format: "respond",
    level: "A2",
    topic: "Food",
    title: "Which food would you choose?",
    prompt: "Pick one and tell us why.",
    context:
      "A quick food-themed ‘would you rather’ video presents choices to the viewer.",
    image: photos.food,
    videoUrl: "https://www.youtube.com/shorts/VU3A3wqgnHg",
    videoAspect: "portrait",
    hint: "I’d choose… because…",
    duration: "0:30",
  },
];
