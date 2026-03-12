"use client";

import { Circle, Plus, Trash2, X } from "lucide-react";
import { useState } from "react";
import { GlassButton } from "@/components/primitives";
import { Input } from "@/components/ui/input";
import { useUIStore } from "@/hooks/use-ui-store";
import { cn } from "@/lib/utils";
import { TASK_TAGS } from "../constants";
import { useTaskStore } from "../hooks/use-task-store";
import type { TaskTag } from "../types";

export function TaskList() {
  const {
    tasks,
    activeTaskId,
    addTask,
    deleteTask,
    setActiveTask,
    toggleTaskComplete,
  } = useTaskStore();
  const { isTaskListOpen, toggleTaskList } = useUIStore();

  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [selectedTag, setSelectedTag] = useState<TaskTag>(TASK_TAGS[0]);
  const [estimatedPomodoros, setEstimatedPomodoros] = useState(1);
  const [showTagSelector, setShowTagSelector] = useState(false);

  if (!isTaskListOpen) return null;

  const handleAddTask = () => {
    if (newTaskTitle.trim()) {
      addTask(newTaskTitle.trim(), selectedTag, estimatedPomodoros);
      setNewTaskTitle("");
      setEstimatedPomodoros(1);
    }
  };

  return (
    <div
      className={cn(
        "fixed top-0 left-0 z-20 h-full w-[320px] transform bg-black/40 p-4 backdrop-blur-xl transition-transform duration-300 sm:w-[380px]",
        isTaskListOpen ? "translate-x-0" : "-translate-x-full",
      )}
    >
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-bold text-white text-xl">Tasks</h2>
        <GlassButton
          onClick={toggleTaskList}
          aria-label="Close tasks"
          className="text-white/60 hover:text-white"
        >
          <X className="size-5" />
        </GlassButton>
      </div>

      {/* Add Task Form */}
      <div className="mb-6 space-y-3">
        <Input
          value={newTaskTitle}
          onChange={(e) => setNewTaskTitle(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAddTask()}
          placeholder="What are you working on?"
          className="h-10 rounded-xl border-0 bg-white/10 text-sm text-white placeholder:text-white/40 focus-visible:ring-0"
        />

        <div className="flex items-center gap-2">
          {/* Tag Selector */}
          <div className="relative flex-1">
            <button
              type="button"
              onClick={() => setShowTagSelector(!showTagSelector)}
              className="flex w-full items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-left text-sm text-white transition-all duration-200 hover:bg-white/20 active:scale-95"
            >
              <div
                className="size-3 rounded-full"
                style={{ backgroundColor: selectedTag.color }}
              />
              <span>{selectedTag.name}</span>
            </button>

            {showTagSelector && (
              <div className="absolute top-full left-0 z-10 mt-1 w-full space-y-1 rounded-xl bg-black/90 p-1.5 backdrop-blur-xl">
                {TASK_TAGS.map((tag) => (
                  <button
                    key={tag.name}
                    type="button"
                    onClick={() => {
                      setSelectedTag(tag);
                      setShowTagSelector(false);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-white transition-all duration-200 hover:bg-white/10 active:scale-95"
                  >
                    <div
                      className="size-3 rounded-full"
                      style={{ backgroundColor: tag.color }}
                    />
                    <span>{tag.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Pomodoro Estimate */}
          <input
            type="number"
            min="1"
            max="20"
            value={estimatedPomodoros}
            onChange={(e) =>
              setEstimatedPomodoros(Number.parseInt(e.target.value, 10) || 1)
            }
            className="h-10 w-16 rounded-xl border-0 bg-white/10 px-2 text-center text-sm text-white focus:outline-none"
          />

          {/* Add Button */}
          <GlassButton
            onClick={handleAddTask}
            aria-label="Add task"
            variant="active"
          >
            <Plus className="size-5" />
          </GlassButton>
        </div>
      </div>

      {/* Task List */}
      <div className="scrollbar-thin scrollbar-track-transparent scrollbar-thumb-white/20 hover:scrollbar-thumb-white/30 max-h-[calc(100vh-240px)] space-y-2 overflow-y-auto pr-1">
        {tasks.length === 0 ? (
          <p className="py-8 text-center text-sm text-white/40">No tasks yet</p>
        ) : (
          tasks.map((task) => (
            <div
              key={task.id}
              className={cn(
                "group flex items-center gap-3 rounded-lg p-3 transition-all",
                activeTaskId === task.id
                  ? "bg-white/15"
                  : "bg-white/5 hover:bg-white/10",
                task.completed && "opacity-50",
              )}
            >
              {/* Checkbox */}
              <button
                type="button"
                onClick={() => toggleTaskComplete(task.id)}
                className="shrink-0"
              >
                <Circle
                  className={cn(
                    "size-5 transition-all",
                    task.completed ? "fill-white text-white" : "text-white/40",
                  )}
                />
              </button>

              {/* Task Info */}
              <button
                type="button"
                onClick={() =>
                  setActiveTask(activeTaskId === task.id ? null : task.id)
                }
                className="flex min-w-0 flex-1 flex-col items-start gap-1"
              >
                <div className="flex items-center gap-2">
                  <div
                    className="size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: task.tag.color }}
                  />
                  <span
                    className={cn(
                      "truncate text-sm text-white",
                      task.completed && "line-through",
                    )}
                  >
                    {task.title}
                  </span>
                </div>
                <span className="text-white/50 text-xs">
                  {task.completedPomodoros}/{task.estimatedPomodoros} pomodoros
                </span>
              </button>

              {/* Delete Button */}
              <button
                type="button"
                onClick={() => deleteTask(task.id)}
                className="shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
              >
                <Trash2 className="size-4 text-white/40 hover:text-red-400" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
