/**
 * Site Configuration
 * Update these values to customize your boilerplate
 */

export const siteConfig = {
  name: "Study Lofi",
  description:
    "Focus better with lofi music, ambient sounds, and Pomodoro timer - Your perfect study companion",
  url: "https://studylofi.vercel.app",

  author: {
    name: "Nekozzuki",
    github: "https://github.com/Hikkywannafly",
    donate: "https://ko-fi.com/nekozzuki",
  },

  links: {
    github: "https://github.com/Hikkywannafly/StudyLofi",
    demo: "https://studylofi.vercel.app",
  },

  // Features included in StudyLofi
  features: [
    { name: "Pomodoro Timer", enabled: true },
    { name: "Lofi Music", enabled: true },
    { name: "Ambient Sounds", enabled: true },
    { name: "Task Management", enabled: true },
    { name: "Beautiful Scenes", enabled: true },
    { name: "Statistics", enabled: true },
  ],
} as const;

export type SiteConfig = typeof siteConfig;
