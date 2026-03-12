"use client";

import { ChevronDown, Plus, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useTaskStore } from "@/features/tasks/hooks/use-task-store";
import { cn } from "@/lib/utils";
import { useTimerStore } from "../hooks/use-timer-store";
import type { SessionTag } from "../types";

// Palette for new custom tags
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

interface TagSelectorProps {
  onOpenChange?: (open: boolean) => void;
}

export function TagSelector({ onOpenChange }: TagSelectorProps) {
  const {
    sessionTag,
    setSessionTag,
    customTags,
    addCustomTag,
    removeCustomTag,
  } = useTimerStore();
  const { tasks } = useTaskStore();

  const [isOpen, setIsOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // Unique tags from tasks (deduped by name)
  const taskTags: SessionTag[] = Array.from(
    new Map(tasks.map((t) => [t.tag.name, t.tag])).values(),
  );

  // Merge: task tags first, then custom tags not already covered
  const allTags: SessionTag[] = [
    ...taskTags,
    ...customTags.filter((c) => !taskTags.find((t) => t.name === c.name)),
  ];

  // Focus input when popover opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  function closePopover() {
    setIsOpen(false);
    onOpenChange?.(false);
    setNewName("");
  }

  function handleSelect(tag: SessionTag | null) {
    setSessionTag(tag);
    closePopover();
  }

  function handleAddTag() {
    const name = newName.trim();
    if (!name) return;
    const color = TAG_COLORS[customTags.length % TAG_COLORS.length];
    addCustomTag({ name, color });
    setSessionTag({ name, color });
    closePopover();
  }

  return (
    <Popover
      open={isOpen}
      onOpenChange={(v) => {
        setIsOpen(v);
        onOpenChange?.(v);
        if (!v) {
          setNewName("");
        }
      }}
    >
      <PopoverTrigger asChild>
        <button
          type="button"
          className="flex items-center gap-2 rounded-xl bg-black/30 px-4 py-1.5 font-light text-sm transition-colors hover:bg-black/50"
        >
          <div className="flex items-center gap-2">
            {sessionTag && (
              <span
                className="size-2 shrink-0 rounded-full"
                style={{ backgroundColor: sessionTag.color }}
              />
            )}
          </div>
          <span className="font-medium text-white">
            {sessionTag ? sessionTag.name : "Select a tag"}
          </span>
          <ChevronDown
            className={cn(
              "size-3.5 shrink-0 text-white/50 transition-transform duration-200",
              isOpen && "rotate-180",
            )}
          />
        </button>
      </PopoverTrigger>

      <PopoverContent
        className="z-[500] w-[250px] rounded-xl border-0 bg-black p-1.5 shadow-2xl"
        side="bottom"
        sideOffset={8}
        align="center"
        avoidCollisions={false}
      >
        {/* Clear / no tag */}
        {sessionTag && (
          <button
            type="button"
            onClick={() => handleSelect(null)}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-white/35 transition-colors hover:bg-white/5 hover:text-white/60"
          >
            <span className="size-2 rounded-full border border-white/20" />
            <span>No tag</span>
          </button>
        )}

        {/* Tag list */}
        <div className="flex flex-col gap-0.5">
          {allTags.map((tag) => {
            const isCustom = customTags.find((c) => c.name === tag.name);
            return (
              <div
                key={tag.name}
                className="group/item relative flex items-center"
              >
                <button
                  type="button"
                  onClick={() => handleSelect(tag)}
                  className={cn(
                    "flex flex-1 items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors",
                    sessionTag?.name === tag.name
                      ? "bg-white/10 text-white"
                      : "text-white/65 hover:bg-white/5 hover:text-white",
                  )}
                >
                  <span
                    className="size-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: tag.color }}
                  />
                  <span className="truncate pr-6">{tag.name}</span>
                </button>
                {/* Remove custom tag */}
                {isCustom && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeCustomTag(tag.name);
                    }}
                    className="absolute right-1 mr-1 rounded p-1 text-white/30 opacity-0 transition-opacity hover:bg-white/10 hover:text-white focus-visible:opacity-100 group-hover/item:opacity-100"
                    aria-label={`Remove tag ${tag.name}`}
                  >
                    <X className="size-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Empty state */}
        {allTags.length === 0 && (
          <p className="px-4 py-2 text-center text-white/30 text-xs">
            No tags yet
          </p>
        )}

        {/* Add tag row */}
        <div className="mt-0.5 border-white/10 border-t pt-1.5">
          <div className="flex items-center gap-2 rounded-lg px-2 py-1.5">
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
              className="h-7 w-full flex-1 bg-transparent text-white text-xs placeholder:text-white/30 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAddTag}
              disabled={!newName.trim()}
              className="flex size-6 shrink-0 items-center justify-center rounded-md bg-white/10 text-white transition hover:bg-white/20 disabled:opacity-30"
              aria-label="Add tag"
            >
              <Plus className="size-3.5" />
            </button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
