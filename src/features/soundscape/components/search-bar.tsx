"use client";

import { Search, X } from "lucide-react";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
  placeholder?: string;
}

export function SearchBar({
  value,
  onChange,
  onClear,
  placeholder = "Search sounds...",
}: SearchBarProps) {
  return (
    <div className="relative">
      <Search
        size={16}
        className="-translate-y-1/2 absolute top-1/2 left-3 text-white/40"
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg bg-white/5 py-2 pr-3 pl-9 text-sm text-white transition-colors placeholder:text-white/30 focus:outline-none"
      />
      {value && (
        <button
          type="button"
          onClick={onClear}
          className="-translate-y-1/2 absolute top-1/2 right-3 text-white/40 hover:text-white"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}
