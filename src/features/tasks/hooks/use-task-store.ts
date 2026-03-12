import { nanoid } from "nanoid";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useAuthStore } from "@/hooks/use-auth-store";
import {
  deleteTaskFromDb,
  updateTaskInDb,
  upsertTaskToDb,
} from "@/lib/sync/sync-tasks";
import { TASK_STORAGE_KEYS } from "../constants";
import type { Task, TaskTag } from "../types";

interface TaskStore {
  // State
  tasks: Task[];
  activeTaskId: string | null;

  // Actions
  addTask: (title: string, tag: TaskTag, estimatedPomodoros: number) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTaskComplete: (id: string) => void;
  setActiveTask: (id: string | null) => void;
  incrementTaskPomodoro: (id: string) => void;
  clearCompletedTasks: () => void;
}

export const useTaskStore = create<TaskStore>()(
  persist(
    (set, get) => ({
      // Initial State
      tasks: [],
      activeTaskId: null,

      // Actions
      addTask: (title, tag, estimatedPomodoros) => {
        const newTask: Task = {
          id: nanoid(),
          title,
          tag,
          estimatedPomodoros,
          completedPomodoros: 0,
          completed: false,
          createdAt: new Date(),
        };

        set((state) => ({ tasks: [...state.tasks, newTask] }));

        const userId = useAuthStore.getState().user?.id;
        if (userId) upsertTaskToDb(newTask, userId).catch(console.error);
      },

      updateTask: (id, updates) => {
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id ? { ...task, ...updates } : task,
          ),
        }));

        const userId = useAuthStore.getState().user?.id;
        if (userId) {
          const dbUpdate: Record<string, unknown> = {};
          if (updates.title !== undefined) dbUpdate.title = updates.title;
          if (updates.completed !== undefined) {
            dbUpdate.status = updates.completed ? "done" : "todo";
            dbUpdate.completed_at = updates.completed
              ? new Date().toISOString()
              : null;
          }
          if (updates.estimatedPomodoros !== undefined)
            dbUpdate.estimated_pomodoros = updates.estimatedPomodoros;
          if (updates.completedPomodoros !== undefined)
            dbUpdate.completed_pomodoros = updates.completedPomodoros;
          if (updates.tag !== undefined) {
            dbUpdate.tag_name = updates.tag.name;
            dbUpdate.tag_color = updates.tag.color;
          }
          if (Object.keys(dbUpdate).length > 0)
            updateTaskInDb(id, dbUpdate).catch(console.error);
        }
      },

      deleteTask: (id) => {
        set((state) => ({
          tasks: state.tasks.filter((task) => task.id !== id),
          activeTaskId: state.activeTaskId === id ? null : state.activeTaskId,
        }));

        const userId = useAuthStore.getState().user?.id;
        if (userId) deleteTaskFromDb(id).catch(console.error);
      },

      toggleTaskComplete: (id) => {
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id ? { ...task, completed: !task.completed } : task,
          ),
        }));

        const userId = useAuthStore.getState().user?.id;
        if (userId) {
          const task = get().tasks.find((t) => t.id === id);
          if (task) {
            updateTaskInDb(id, {
              status: task.completed ? "done" : "todo",
              completed_at: task.completed ? new Date().toISOString() : null,
            }).catch(console.error);
          }
        }
      },

      setActiveTask: (id) => {
        set({ activeTaskId: id });
      },

      incrementTaskPomodoro: (id) => {
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id
              ? { ...task, completedPomodoros: task.completedPomodoros + 1 }
              : task,
          ),
        }));

        const userId = useAuthStore.getState().user?.id;
        if (userId) {
          const task = get().tasks.find((t) => t.id === id);
          if (task) {
            updateTaskInDb(id, {
              completed_pomodoros: task.completedPomodoros,
            }).catch(console.error);
          }
        }
      },

      clearCompletedTasks: () => {
        const completedIds = get()
          .tasks.filter((t) => t.completed)
          .map((t) => t.id);

        set((state) => ({
          tasks: state.tasks.filter((task) => !task.completed),
        }));

        const userId = useAuthStore.getState().user?.id;
        if (userId) {
          completedIds.forEach((id) => {
            deleteTaskFromDb(id).catch(console.error);
          });
        }
      },
    }),
    {
      name: TASK_STORAGE_KEYS.TASKS,
    },
  ),
);
