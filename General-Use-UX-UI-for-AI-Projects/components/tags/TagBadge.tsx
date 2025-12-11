"use client";

import { Tag as TagType } from "@/lib/db-types";
import { cn } from "@/lib/utils";

interface TagBadgeProps {
  tag: TagType;
  size?: "sm" | "md" | "lg";
  className?: string;
  onClick?: () => void;
}

export function TagBadge({ tag, size = "md", className, onClick }: TagBadgeProps) {
  const sizeClasses = {
    sm: "text-xs px-2 py-0.5",
    md: "text-sm px-2.5 py-1",
    lg: "text-base px-3 py-1.5",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full font-medium transition-colors",
        sizeClasses[size],
        onClick && "cursor-pointer hover:opacity-80",
        className
      )}
      style={{
        backgroundColor: `${tag.color}20`,
        color: tag.color,
        borderColor: tag.color,
      }}
      onClick={onClick}
    >
      {tag.name}
    </span>
  );
}

