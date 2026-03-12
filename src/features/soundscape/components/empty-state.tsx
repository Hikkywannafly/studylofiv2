"use client";

import { Search } from "lucide-react";

interface EmptyStateProps {
  searchQuery: string;
}

export function EmptyState({ searchQuery }: EmptyStateProps) {
  return (
    <div className="py-8 text-center text-white/40">
      <Search size={32} className="mx-auto mb-2 opacity-50" />
      <p className="text-sm">No sounds found for "{searchQuery}"</p>
    </div>
  );
}
