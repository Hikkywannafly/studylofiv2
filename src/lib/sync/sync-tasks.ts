"use client";

// Re-export from centralized API layer.
export {
  deleteTask as deleteTaskFromDb,
  fetchTasks as fetchTasksFromDb,
  updateTask as updateTaskInDb,
  upsertTask as upsertTaskToDb,
} from "@/lib/api/tasks";
