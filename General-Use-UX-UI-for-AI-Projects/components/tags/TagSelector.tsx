"use client";

import { useState, useEffect } from "react";
import { Tag } from "@/lib/db-types";
import { TagBadge } from "./TagBadge";
import { Button } from "@/components/ui/Button";
import { Plus, X } from "lucide-react";

interface TagSelectorProps {
  selectedTagIds: string[];
  onChange: (tagIds: string[]) => void;
  className?: string;
}

export function TagSelector({ selectedTagIds, onChange, className }: TagSelectorProps) {
  const [tags, setTags] = useState<Tag[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTagName, setNewTagName] = useState("");
  const [newTagColor, setNewTagColor] = useState("#6366f1");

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
      onChange(selectedTagIds.filter((id) => id !== tagId));
    } else {
      onChange([...selectedTagIds, tagId]);
    }
  };

  const createTag = async () => {
    if (!newTagName.trim()) return;

    try {
      const response = await fetch("/api/tags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newTagName.trim(),
          color: newTagColor,
        }),
      });

      const data = await response.json();
      if (data.tag) {
        setTags([...tags, data.tag]);
        onChange([...selectedTagIds, data.tag.id]);
        setNewTagName("");
        setShowCreateModal(false);
      }
    } catch (error) {
      console.error("Error creating tag:", error);
    }
  };

  const presetColors = [
    "#6366f1", "#ef4444", "#f59e0b", "#10b981",
    "#3b82f6", "#8b5cf6", "#ec4899", "#f97316",
  ];

  return (
    <div className={className}>
      <div className="flex flex-wrap gap-2 mb-2">
        {tags.map((tag) => (
          <button
            key={tag.id}
            onClick={() => toggleTag(tag.id)}
            className={selectedTagIds.includes(tag.id) ? "opacity-100" : "opacity-50"}
          >
            <TagBadge tag={tag} size="sm" />
          </button>
        ))}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowCreateModal(true)}
          className="h-6 px-2"
        >
          <Plus className="w-4 h-4" />
        </Button>
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-background-secondary border border-border-subtle rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Create New Tag</h3>
            <input
              type="text"
              value={newTagName}
              onChange={(e) => setNewTagName(e.target.value)}
              placeholder="Tag name"
              className="w-full px-3 py-2 bg-background-tertiary border border-border-subtle rounded-lg mb-4 text-foreground"
              autoFocus
            />
            <div className="mb-4">
              <label className="block text-sm mb-2">Color</label>
              <div className="flex gap-2 flex-wrap">
                {presetColors.map((color) => (
                  <button
                    key={color}
                    onClick={() => setNewTagColor(color)}
                    className={`w-8 h-8 rounded-full border-2 ${
                      newTagColor === color ? "border-foreground" : "border-transparent"
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="ghost" onClick={() => setShowCreateModal(false)}>
                Cancel
              </Button>
              <Button onClick={createTag}>Create</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

