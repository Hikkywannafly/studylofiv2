import type { TaskTag } from "./types";

// Task Tags
export const TASK_TAGS: TaskTag[] = [
  { name: "Work", color: "#3b82f6" },
  { name: "Study", color: "#8b5cf6" },
  { name: "Personal", color: "#ec4899" },
  { name: "Exercise", color: "#10b981" },
  { name: "Reading", color: "#f59e0b" },
  { name: "Project", color: "#ef4444" },
  { name: "Other", color: "#6b7280" },
];

// Local Storage Keys
export const TASK_STORAGE_KEYS = {
  TASKS: "studylofi_tasks",
  ACTIVE_TASK_ID: "studylofi_active_task",
} as const;
