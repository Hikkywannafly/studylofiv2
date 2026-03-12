"use client";

import { Check, GripVertical, Plus, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useTaskStore } from "@/features/tasks/hooks/use-task-store";
import type { Task } from "@/features/tasks/types";
import { cn } from "@/lib/utils";
import { MODAL } from "../../scenes/constants";
import { useTimerStore } from "../hooks/use-timer-store";
import type { SessionTag } from "../types";

const TAG_COLORS = [
  "#f59e0b",
  "#ef4444",
  "#10b981",
  "#3b82f6",
  "#8b5cf6",
  "#ec4899",
  "#06b6d4",
  "#84cc16",
];

type Tab = "tags" | "tasks";

interface TagModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function TagModal({ isOpen, onClose }: TagModalProps) {
  const [tab, setTab] = useState<Tab>("tags");

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className="flex w-full max-w-[480px] flex-col gap-0 overflow-hidden rounded-2xl bg-black/90 p-0 text-white [&>button]:hidden"
        style={{ zIndex: MODAL.Z_INDEX }}
      >
        <DialogTitle className="sr-only">Session Tags</DialogTitle>

        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-5 pb-4">
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setTab("tags")}
              className={cn(
                "font-semibold text-base transition-colors",
                tab === "tags"
                  ? "text-white underline decoration-2 underline-offset-4"
                  : "text-white/40 hover:text-white/70",
              )}
            >
              Tags
            </button>
            <button
              type="button"
              onClick={() => setTab("tasks")}
              className={cn(
                "font-semibold text-base transition-colors",
                tab === "tasks"
                  ? "text-white underline decoration-2 underline-offset-4"
                  : "text-white/40 hover:text-white/70",
              )}
            >
              Tasks
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex size-7 items-center justify-center rounded-full bg-white/10 text-white/60 transition hover:bg-white/20 hover:text-white"
            aria-label="Close"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 pb-6">
          {tab === "tags" ? <TagsTab /> : <TasksTab />}
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Tags Tab ─────────────────────────────────────────────────────────────────

function TagsTab() {
  const {
    sessionTag,
    setSessionTag,
    customTags,
    addCustomTag,
    removeCustomTag,
    reorderCustomTags,
  } = useTimerStore();
  const { tasks } = useTaskStore();

  const [showInput, setShowInput] = useState(false);
  const [newName, setNewName] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (showInput) inputRef.current?.focus();
  }, [showInput]);

  // Tags derived from tasks (read-only)
  const taskTags: SessionTag[] = Array.from(
    new Map(tasks.map((t) => [t.tag.name, t.tag])).values(),
  );

  // Drag state
  const dragIndexRef = useRef<number | null>(null);
  const [dragOver, setDragOver] = useState<number | null>(null);

  function handleDragStart(index: number) {
    dragIndexRef.current = index;
  }

  function handleDragOver(e: React.DragEvent, index: number) {
    e.preventDefault();
    setDragOver(index);
  }

  function handleDrop(toIndex: number) {
    const fromIndex = dragIndexRef.current;
    if (fromIndex !== null && fromIndex !== toIndex) {
      reorderCustomTags(fromIndex, toIndex);
    }
    dragIndexRef.current = null;
    setDragOver(null);
  }

  function handleDragEnd() {
    dragIndexRef.current = null;
    setDragOver(null);
  }

  function handleAddTag() {
    const name = newName.trim();
    if (!name) return;
    const color = TAG_COLORS[customTags.length % TAG_COLORS.length];
    addCustomTag({ name, color });
    setSessionTag({ name, color });
    setNewName("");
    setShowInput(false);
  }

  const allTags: (SessionTag & { isFromTask?: boolean })[] = [
    ...taskTags.map((t) => ({ ...t, isFromTask: true })),
    ...customTags.filter((c) => !taskTags.find((t) => t.name === c.name)),
  ];

  return (
    <div className="flex h-[320px] flex-col overflow-hidden">
      {/* Scrollable list area */}
      <div className="scrollbar-thin scrollbar-track-transparent scrollbar-thumb-white/20 flex-1 overflow-y-auto">
        {allTags.length === 0 && (
          <p className="py-8 text-center text-sm text-white/30">
            No tags yet. Create your first one below.
          </p>
        )}
        <ul className="flex flex-col gap-2 pb-4">
          {allTags.map((tag) => {
            const customIndex = customTags.findIndex(
              (c) => c.name === tag.name,
            );
            const isSelected = sessionTag?.name === tag.name;
            const isDragTarget = dragOver === customIndex && !tag.isFromTask;

            return (
              <li
                key={tag.name}
                draggable={!tag.isFromTask}
                onDragStart={
                  !tag.isFromTask
                    ? () => handleDragStart(customIndex)
                    : undefined
                }
                onDragOver={
                  !tag.isFromTask
                    ? (e) => handleDragOver(e, customIndex)
                    : undefined
                }
                onDrop={
                  !tag.isFromTask ? () => handleDrop(customIndex) : undefined
                }
                onDragEnd={!tag.isFromTask ? handleDragEnd : undefined}
                className={cn(
                  "group/item relative flex items-center gap-3 rounded-xl px-4 py-3 transition-colors",
                  isSelected ? "bg-white/10" : "bg-white/5 hover:bg-white/8",
                  isDragTarget && "border-white/30 border-t-2",
                )}
              >
                {/* Drag handle */}
                {!tag.isFromTask ? (
                  <GripVertical className="z-10 size-4 shrink-0 cursor-grab text-white/20 active:cursor-grabbing" />
                ) : (
                  <div className="size-4 shrink-0" />
                )}

                {/* Color dot */}
                <span
                  className="z-10 size-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: tag.color }}
                />

                {/* Name */}
                <span className="z-10 flex-1 truncate pr-6 text-sm text-white/80">
                  {tag.name}
                </span>

                {/* From task badge */}
                {tag.isFromTask && (
                  <span className="z-10 shrink-0 rounded px-1.5 py-0.5 text-white/30 text-xs">
                    task
                  </span>
                )}

                {/* Select button */}
                <button
                  type="button"
                  onClick={() =>
                    setSessionTag(
                      isSelected ? null : { name: tag.name, color: tag.color },
                    )
                  }
                  className="absolute inset-0 z-0 rounded-xl"
                  aria-label={isSelected ? "Deselect tag" : "Select tag"}
                />

                {/* Delete (custom only) */}
                {!tag.isFromTask && (
                  <button
                    type="button"
                    onClick={() => removeCustomTag(tag.name)}
                    className="z-10 mr-1 rounded p-1 text-white/30 opacity-0 transition-opacity hover:bg-white/10 hover:text-white focus-visible:opacity-100 group-hover/item:opacity-100"
                    aria-label={`Delete tag ${tag.name}`}
                  >
                    <X className="size-4" />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {/* Add tag (Sticky Bottom) */}
      <div className="mt-auto shrink-0 border-white/5 border-t pt-4">
        <div className="flex items-center gap-3 rounded-xl bg-white/5 px-4 py-2">
          <input
            ref={inputRef}
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleAddTag();
              e.stopPropagation();
            }}
            placeholder="New tag..."
            className="h-9 flex-1 bg-transparent text-sm text-white placeholder:text-white/40 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAddTag}
            disabled={!newName.trim()}
            className="flex size-7 items-center justify-center rounded-lg bg-white/10 text-white transition hover:bg-white/20 disabled:opacity-30"
            aria-label="Add tag"
          >
            <Plus className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Tasks Tab ────────────────────────────────────────────────────────────────

function TasksTab() {
  const { sessionTag } = useTimerStore();
  const { tasks, activeTaskId, setActiveTask, toggleTaskComplete } =
    useTaskStore();

  const activeTasks = tasks.filter((t) => !t.completed);

  const sorted = sessionTag
    ? [
        ...activeTasks.filter((t) => t.tag.name === sessionTag.name),
        ...activeTasks.filter((t) => t.tag.name !== sessionTag.name),
      ]
    : activeTasks;

  if (sorted.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
        <p className="font-medium text-white/60">No tasks yet</p>
        <p className="text-sm text-white/30">
          Add tasks from the task panel to track your work.
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-[320px] flex-col overflow-hidden">
      <div className="scrollbar-thin scrollbar-track-transparent scrollbar-thumb-white/20 flex-1 overflow-y-auto pb-4">
        <div className="flex flex-col gap-2">
          {sorted.map((task: Task) => {
            const isActive = task.id === activeTaskId;
            return (
              <div
                key={task.id}
                className={cn(
                  "group/item relative flex items-center gap-3 rounded-xl px-4 py-3 transition-colors",
                  isActive ? "bg-white/10" : "bg-white/5 hover:bg-white/8",
                )}
              >
                <button
                  type="button"
                  onClick={() => toggleTaskComplete(task.id)}
                  className="z-10 flex size-4 shrink-0 items-center justify-center rounded border border-white/20 transition hover:border-white/50"
                  aria-label={`Mark ${task.title} complete`}
                >
                  <Check className="size-2.5 text-transparent" />
                </button>
                <span
                  className="size-2 shrink-0 rounded-full"
                  style={{ backgroundColor: task.tag.color }}
                />
                <span className="flex-1 truncate text-sm text-white/80">
                  {task.title}
                </span>
                <span className="shrink-0 text-white/30 text-xs tabular-nums">
                  {task.completedPomodoros}/{task.estimatedPomodoros}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTask(isActive ? null : task.id)}
                  className={cn(
                    "z-10 shrink-0 rounded-md px-2 py-0.5 text-xs transition-all",
                    isActive
                      ? "bg-white/20 text-white"
                      : "text-white/30 hover:bg-white/10 hover:text-white/70",
                  )}
                >
                  {isActive ? "Active" : "Focus"}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
