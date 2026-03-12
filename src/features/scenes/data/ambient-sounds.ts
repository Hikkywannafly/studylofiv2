import type { AmbientSound } from "../types";

export const AMBIENT_SOUNDS: AmbientSound[] = [
  // Noise
  {
    id: "pink_noise",
    name: "Pink Noise",
    category: "noise",
    audioUrl: "/audio/ambient/pink_noise.mp3",
  },
  {
    id: "white_noise",
    name: "White Noise",
    category: "noise",
    audioUrl: "/audio/white-noise.mp3",
  },
  {
    id: "brown_noise",
    name: "Brown Noise",
    category: "noise",
    audioUrl: "/audio/ambient/soft-brown-noise.mp3",
  },

  // Nature
  {
    id: "rain_window",
    name: "Window Rain",
    category: "nature",
    audioUrl: "/audio/ambient/rain.mp3",
  },
  {
    id: "rain_forest",
    name: "Forest Rain",
    category: "nature",
    audioUrl: "/audio/ambient/heavy-rain.mp3",
  },
  {
    id: "rain_city",
    name: "City Rain",
    category: "urban",
    audioUrl: "/audio/ambient/city.mp3",
  },
  {
    id: "campfire",
    name: "Campfire",
    category: "nature",
    audioUrl: "/audio/ambient/campfire.mp3",
  },
  {
    id: "fireplace",
    name: "Fireplace",
    category: "indoor",
    audioUrl: "/audio/ambient/fire.mp3",
  },
  {
    id: "waves",
    name: "Ocean Waves",
    category: "nature",
    audioUrl: "/audio/ambient/ocean-waves.mp3",
  },
  {
    id: "ocean",
    name: "Ocean",
    category: "nature",
    audioUrl: "/audio/ambient/ocean.mp3",
  },
  {
    id: "forest",
    name: "Forest Night",
    category: "nature",
    audioUrl: "/audio/ambient/night-jungle.mp3",
  },
  {
    id: "birds",
    name: "Bird Chirping",
    category: "nature",
    audioUrl: "/audio/ambient/bird.mp3",
  },
  {
    id: "river",
    name: "River",
    category: "nature",
    audioUrl: "/audio/ambient/river-flow.mp3",
  },

  // Urban
  {
    id: "city_traffic",
    name: "City Traffic",
    category: "urban",
    audioUrl: "/audio/ambient/city-traffic.mp3",
  },
  {
    id: "people_talk",
    name: "People Talking",
    category: "urban",
    audioUrl: "/audio/ambient/restaurant.mp3",
  },

  // Indoor
  {
    id: "keyboard",
    name: "Keyboard Typing",
    category: "indoor",
    audioUrl: "/audio/ambient/keyboard-soft.mp3",
  },
  {
    id: "fan",
    name: "Fan",
    category: "indoor",
    audioUrl: "/audio/ambient/ceiling-fan.mp3",
  },

  // Weather
  {
    id: "storm",
    name: "Summer Storm",
    category: "weather",
    audioUrl: "/audio/ambient/storm.mp3",
  },
  {
    id: "thunders",
    name: "Thunders",
    category: "weather",
    audioUrl: "/audio/ambient/thunder.mp3",
  },
  {
    id: "wind",
    name: "Wind",
    category: "weather",
    audioUrl: "/audio/ambient/winds.mp3",
  },
  {
    id: "snow",
    name: "Blizzard",
    category: "weather",
    audioUrl: "/audio/ambient/storm.mp3",
  },

  // Other
  {
    id: "train",
    name: "Train",
    category: "other",
    audioUrl: "/audio/ambient/railway.mp3",
  },
  {
    id: "plane",
    name: "Airplane",
    category: "other",
    audioUrl: "/audio/ambient/airplane.mp3",
  },
  {
    id: "underwater",
    name: "Underwater",
    category: "other",
    audioUrl: "/audio/ambient/underwater.mp3",
  },
  {
    id: "space",
    name: "Deep Space",
    category: "other",
    audioUrl: "/audio/ambient/night.mp3",
  },
];
