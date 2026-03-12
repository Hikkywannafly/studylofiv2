import type { Scene } from "../types";

export const SCENES: Scene[] = [
  {
    id: "cafe",
    name: "Midnight Cafe",
    category: "Indoor",
    variants: {
      day: {
        videoUrl: "/scenes/book-cafe/book-cafe-in/videos/day.mp4",
        hotspots: [
          {
            id: "cafe-day-window",
            soundId: "rain_window",
            label: "Window Rain",
            position: { left: "23%", top: "20%" },
            defaultVolume: 40,
            color: "#60a5fa",
            visualEffect: {
              type: "video_overlay",
              videoUrl: "/scenes/book-cafe/book-cafe-in/videos/day-rain.mp4",
            },
          },
          {
            id: "cafe-day-keyboard",
            soundId: "keyboard",
            label: "Keyboard",
            position: { left: "86%", top: "75%" },
            defaultVolume: 25,
            color: "#a78bfa",
          },
        ],
      },
      night: {
        videoUrl: "/scenes/book-cafe/book-cafe-in/videos/night.mp4",
        hotspots: [
          {
            id: "cafe-night-window",
            soundId: "rain_window",
            label: "Window Rain",
            position: { left: "23%", top: "20%" },
            defaultVolume: 40,
            color: "#60a5fa",
            visualEffect: {
              type: "video_overlay",
              videoUrl: "/scenes/book-cafe/book-cafe-in/videos/night-rain.mp4",
            },
          },
          {
            id: "cafe-night-keyboard",
            soundId: "keyboard",
            label: "Keyboard",
            position: { left: "86%", top: "75%" },
            defaultVolume: 25,
            color: "#a78bfa",
          },
        ],
      },
    },
    thumbnail: "/scenes/book-cafe/book-cafe-in/thumbnail.jpg",
    hasDayNight: true,
  },
  {
    id: "winter-night",
    name: "Winter Night",
    category: "Outdoor",
    variants: {
      day: {
        videoUrl:
          "https://1230610135274225734.discordsays.com/.proxy/static-assets/scenes/winter-night/winter-night/videos/day.mp4",
        hotspots: [
          {
            id: "winter-day-wind",
            soundId: "wind",
            label: "Wind",
            position: { left: "50%", top: "30%" },
            defaultVolume: 40,
            color: "#93c5fd",
          },
          {
            id: "winter-day-fireplace",
            soundId: "fireplace",
            label: "Fireplace",
            position: { left: "25%", top: "65%" },
            defaultVolume: 50,
            color: "#fb923c",
          },
        ],
      },
      night: {
        videoUrl:
          "https://1230610135274225734.discordsays.com/.proxy/static-assets/scenes/winter-night/winter-night/videos/night.mp4",
        hotspots: [
          {
            id: "winter-night-wind",
            soundId: "wind",
            label: "Wind",
            position: { left: "50%", top: "30%" },
            defaultVolume: 40,
            icon: "🌬️",
            color: "#93c5fd",
          },
          {
            id: "winter-night-snow",
            soundId: "snow",
            label: "Blizzard",
            position: { left: "70%", top: "40%" },
            defaultVolume: 35,
            color: "#e0f2fe",
          },
          {
            id: "winter-night-fireplace",
            soundId: "fireplace",
            label: "Fireplace",
            position: { left: "25%", top: "65%" },
            defaultVolume: 50,
            color: "#fb923c",
          },
        ],
      },
    },
    thumbnail: "/scenes/winter-night/winter-night/thumbnail.jpg",
    hasDayNight: true,
  },
  {
    id: "bedroom",
    name: "Cozy Bedroom",
    category: "Indoor",
    variants: {
      day: {
        videoUrl: "/scenes/chill-vibes/bedroom/videos/day.mp4",
        hotspots: [
          {
            id: "bedroom-day-window",
            soundId: "rain_window",
            label: "Window Rain",
            position: { left: "82%", top: "20%" },
            defaultVolume: 45,
            color: "#60a5fa",
            visualEffect: {
              type: "video_overlay",
              videoUrl: "/scenes/chill-vibes/bedroom/videos/day-rain.mp4",
            },
          },
          {
            id: "bedroom-day-keyboard",
            soundId: "keyboard",
            label: "Keyboard",
            position: { left: "50%", top: "48%" },
            defaultVolume: 30,
            color: "#a78bfa",
          },
        ],
      },
      night: {
        videoUrl: "/scenes/chill-vibes/bedroom/videos/night.mp4",
        hotspots: [
          {
            id: "bedroom-night-window",
            soundId: "rain_window",
            label: "Window Rain",
            position: { left: "82%", top: "20%" },
            defaultVolume: 45,
            color: "#60a5fa",
            visualEffect: {
              type: "video_overlay",
              videoUrl: "/scenes/chill-vibes/bedroom/videos/night-rain.mp4",
            },
          },
          {
            id: "bedroom-night-keyboard",
            soundId: "keyboard",
            label: "Keyboard",
            position: { left: "50%", top: "48%" },
            defaultVolume: 30,
            color: "#a78bfa",
          },
        ],
      },
    },
    thumbnail: "/scenes/chill-vibes/bedroom/thumbnail.jpg",
    hasDayNight: true,
  },
  {
    id: "train-journey",
    name: "Train Journey",
    category: "Indoor",
    variants: {
      day: {
        videoUrl:
          "https://1230610135274225734.discordsays.com/.proxy/static-assets/scenes/train-journey/country/videos/day.mp4",
      },
      night: {
        videoUrl:
          "https://1230610135274225734.discordsays.com/.proxy/static-assets/scenes/train-journey/country/videos/night.mp4",
      },
    },
    thumbnail:
      "https://1230610135274225734.discordsays.com/.proxy/static-assets/scenes/train-journey/country/thumbnail.jpg",
    hasDayNight: true,
    changePlaceHotspot: {
      id: "train-change-place",
      label: "Change Place",
      position: { left: "56%", top: "44%" },
      places: [
        {
          label: "Countryside",
          dayVideoUrl:
            "https://1230610135274225734.discordsays.com/.proxy/static-assets/scenes/train-journey/country/videos/day.mp4",
          nightVideoUrl:
            "https://1230610135274225734.discordsays.com/.proxy/static-assets/scenes/train-journey/country/videos/night.mp4",
          hotspots: [
            {
              id: "train-country-window",
              soundId: "rain_window",
              label: "Window Rain",
              position: { left: "34%", top: "22%" },
              defaultVolume: 45,
              color: "#60a5fa",
              visualEffect: {
                type: "video_overlay",
                videoUrl:
                  "https://1230610135274225734.discordsays.com/.proxy/static-assets/scenes/train-journey/country/videos/day-rain.mp4",
              },
            },
            {
              id: "train-country-train",
              soundId: "train",
              label: "Train",
              position: { left: "65%", top: "66%" },
              defaultVolume: 40,
              color: "#94a3b8",
            },
            {
              id: "train-country-keyboard",
              soundId: "keyboard",
              label: "Keyboard",
              position: { left: "16%", top: "74%" },
              defaultVolume: 30,
              color: "#a78bfa",
            },
          ],
        },
        {
          label: "City",
          dayVideoUrl:
            "https://1230610135274225734.discordsays.com/.proxy/static-assets/scenes/train-journey/city/videos/day.mp4",
          nightVideoUrl:
            "https://1230610135274225734.discordsays.com/.proxy/static-assets/scenes/train-journey/city/videos/night.mp4",
          hotspots: [
            {
              id: "train-city-window",
              soundId: "rain_window",
              label: "Window Rain",
              position: { left: "34%", top: "22%" },
              defaultVolume: 45,
              color: "#60a5fa",
              visualEffect: {
                type: "video_overlay",
                videoUrl:
                  "https://1230610135274225734.discordsays.com/.proxy/static-assets/scenes/train-journey/city/videos/day-rain.mp4",
              },
            },
            {
              id: "train-city-train",
              soundId: "train",
              label: "Train",
              position: { left: "65%", top: "66%" },
              defaultVolume: 40,
              color: "#94a3b8",
            },
            {
              id: "train-city-keyboard",
              soundId: "keyboard",
              label: "Keyboard",
              position: { left: "16%", top: "74%" },
              defaultVolume: 30,
              color: "#a78bfa",
            },
          ],
        },
      ],
    },
  },
  {
    id: "seaside",
    name: "Midnight Seaside",
    category: "Outdoor",
    variants: {
      day: {
        videoUrl: "/scenes/seaside/outside/videos/day.mp4",
        hotspots: [
          {
            id: "seaside-day-waves",
            soundId: "waves",
            label: "Ocean Waves",
            position: { left: "40%", top: "70%" },
            defaultVolume: 45,
            color: "#38bdf8",
          },
          {
            id: "seaside-day-wind",
            soundId: "wind",
            label: "Sea Wind",
            position: { left: "75%", top: "30%" },
            defaultVolume: 30,
            color: "#a5f3fc",
          },
          {
            id: "seaside-day-rain",
            soundId: "rain_forest",
            label: "Summer Rain",
            position: { left: "20%", top: "20%" },
            defaultVolume: 35,
            color: "#60a5fa",
            visualEffect: {
              type: "video_overlay",
              videoUrl: "/scenes/seaside/outside/videos/day-rain.mp4",
            },
          },
        ],
      },

      night: {
        videoUrl: "/scenes/seaside/outside/videos/night.mp4",
        hotspots: [
          {
            id: "seaside-night-waves",
            soundId: "waves",
            label: "Ocean Waves",
            position: { left: "42%", top: "72%" },
            defaultVolume: 45,
            color: "#38bdf8",
          },
          {
            id: "seaside-night-wind",
            soundId: "wind",
            label: "Sea Wind",
            position: { left: "78%", top: "28%" },
            defaultVolume: 30,
            color: "#a5f3fc",
          },
          {
            id: "seaside-night-rain",
            soundId: "rain_forest",
            label: "Summer Rain",
            position: { left: "22%", top: "18%" },
            defaultVolume: 40,
            color: "#60a5fa",
            visualEffect: {
              type: "video_overlay",
              videoUrl: "/scenes/seaside/outside/videos/night-rain.mp4",
            },
          },
        ],
      },
    },

    thumbnail: "/scenes/seaside/outside/thumbnail.jpg",

    hasDayNight: true,
  },
];
