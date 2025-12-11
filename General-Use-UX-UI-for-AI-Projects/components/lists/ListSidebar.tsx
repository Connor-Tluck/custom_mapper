"use client";

import { useState, useEffect } from "react";
import { ListWithLocations } from "@/lib/db-types";
import { ListCard } from "./ListCard";
import { Button } from "@/components/ui/Button";
import { Plus, List } from "lucide-react";
import { Modal } from "@/components/ui/Modal";

interface ListSidebarProps {
  onListSelect?: (list: ListWithLocations) => void;
  onCreateList?: () => void;
}

export function ListSidebar({ onListSelect, onCreateList }: ListSidebarProps) {
  const [lists, setLists] = useState<ListWithLocations[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newListName, setNewListName] = useState("");
  const [newListDescription, setNewListDescription] = useState("");

  useEffect(() => {
    fetchLists();
  }, []);

  const fetchLists = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/lists");
      const data = await response.json();
      setLists(data.lists || []);
    } catch (error) {
      console.error("Error fetching lists:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateList = async () => {
    if (!newListName.trim()) return;

    try {
      const response = await fetch("/api/lists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newListName.trim(),
          description: newListDescription.trim() || null,
        }),
      });

      const data = await response.json();
      if (data.list) {
        setLists([data.list, ...lists]);
        setNewListName("");
        setNewListDescription("");
        setShowCreateModal(false);
        onCreateList?.();
      }
    } catch (error) {
      console.error("Error creating list:", error);
    }
  };

  return (
    <div className="h-full flex flex-col bg-background-secondary border-r border-border-subtle">
      <div className="p-4 border-b border-border-subtle">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <List className="w-5 h-5" />
            Saved Lists
          </h2>
        </div>
        <Button
          variant="primary"
          size="sm"
          onClick={() => setShowCreateModal(true)}
          className="w-full"
        >
          <Plus className="w-4 h-4 mr-2" />
          New List
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {loading ? (
          <div className="text-center py-8 text-foreground-secondary">Loading...</div>
        ) : lists.length === 0 ? (
          <div className="text-center py-8 text-foreground-secondary">
            No lists yet. Create your first list!
          </div>
        ) : (
          lists.map((list) => (
            <ListCard
              key={list.id}
              list={list}
              onClick={() => onListSelect?.(list)}
            />
          ))
        )}
      </div>

      {showCreateModal && (
        <Modal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          title="Create New List"
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">List Name</label>
              <input
                type="text"
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                placeholder="e.g., NYC Bars"
                className="w-full px-3 py-2 bg-background-tertiary border border-border-subtle rounded-lg text-foreground"
                autoFocus
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Description (optional)</label>
              <textarea
                value={newListDescription}
                onChange={(e) => setNewListDescription(e.target.value)}
                placeholder="Describe this list..."
                className="w-full px-3 py-2 bg-background-tertiary border border-border-subtle rounded-lg text-foreground"
                rows={3}
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="ghost" onClick={() => setShowCreateModal(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateList} disabled={!newListName.trim()}>
                Create
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

