"use client";

import { useState, useEffect } from "react";
import { Tag } from "@/lib/db-types";
import { TagBadge } from "@/components/tags/TagBadge";

interface TagFilterProps {
  selectedTagIds: string[];
  onTagIdsChange: (tagIds: string[]) => void;
}

export function TagFilter({ selectedTagIds, onTagIdsChange }: TagFilterProps) {
  const [tags, setTags] = useState<Tag[]>([]);

  useEffect(() => {
    fetchTags();
  }, []);

  const fetchTags = async () => {
    try {
      const response = await fetch("/api/tags");
      const data = await response.json();
      setTags(data.tags || []);
    } catch (error) {
      console.error("Error fetching tags:", error);
    }
  };

  const toggleTag = (tagId: string) => {
    if (selectedTagIds.includes(tagId)) {
      onTagIdsChange(selectedTagIds.filter((id) => id !== tagId));
    } else {
      onTagIdsChange([...selectedTagIds, tagId]);
    }
  };

  if (tags.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-foreground-secondary">Filter by Tags</label>
      <div className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <button
            key={tag.id}
            onClick={() => toggleTag(tag.id)}
            className={selectedTagIds.includes(tag.id) ? "opacity-100" : "opacity-50"}
          >
            <TagBadge tag={tag} size="sm" />
          </button>
        ))}
      </div>
    </div>
  );
}

