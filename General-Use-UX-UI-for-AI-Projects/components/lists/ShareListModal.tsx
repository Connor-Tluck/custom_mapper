"use client";

import { useState, useEffect } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { X, UserPlus } from "lucide-react";

interface SharedUser {
  shared_with_user_id: string;
  permission: "view" | "edit";
  user?: {
    email: string;
    full_name: string | null;
  };
}

interface ShareListModalProps {
  isOpen: boolean;
  onClose: () => void;
  listId: string;
}

export function ShareListModal({ isOpen, onClose, listId }: ShareListModalProps) {
  const [email, setEmail] = useState("");
  const [permission, setPermission] = useState<"view" | "edit">("view");
  const [sharedUsers, setSharedUsers] = useState<SharedUser[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && listId) {
      fetchSharedUsers();
    }
  }, [isOpen, listId]);

  const fetchSharedUsers = async () => {
    try {
      const response = await fetch(`/api/lists/${listId}/share`);
      const data = await response.json();
      setSharedUsers(data.shared || []);
    } catch (error) {
      console.error("Error fetching shared users:", error);
    }
  };

  const handleShare = async () => {
    if (!email.trim()) return;

    setLoading(true);
    try {
      const response = await fetch(`/api/lists/${listId}/share`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), permission }),
      });

      if (response.ok) {
        setEmail("");
        await fetchSharedUsers();
      } else {
        const data = await response.json();
        alert(data.error || "Failed to share list");
      }
    } catch (error) {
      console.error("Error sharing list:", error);
      alert("Failed to share list");
    } finally {
      setLoading(false);
    }
  };

  const handleUnshare = async (userId: string) => {
    try {
      const response = await fetch(`/api/lists/${listId}/share?user_id=${userId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        await fetchSharedUsers();
      }
    } catch (error) {
      console.error("Error unsharing list:", error);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Share List" size="md">
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Share with (email)</label>
          <div className="flex gap-2">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="user@example.com"
              className="flex-1 px-3 py-2 bg-background-tertiary border border-border-subtle rounded-lg text-foreground"
            />
            <select
              value={permission}
              onChange={(e) => setPermission(e.target.value as "view" | "edit")}
              className="px-3 py-2 bg-background-tertiary border border-border-subtle rounded-lg text-foreground"
            >
              <option value="view">View</option>
              <option value="edit">Edit</option>
            </select>
            <Button onClick={handleShare} disabled={!email.trim() || loading}>
              <UserPlus className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {sharedUsers.length > 0 && (
          <div>
            <label className="block text-sm font-medium mb-2">Shared with</label>
            <div className="space-y-2">
              {sharedUsers.map((shared) => (
                <div
                  key={shared.shared_with_user_id}
                  className="flex items-center justify-between p-2 bg-background-tertiary rounded-lg"
                >
                  <div>
                    <p className="text-sm font-medium">
                      {shared.user?.full_name || shared.user?.email || "Unknown"}
                    </p>
                    <p className="text-xs text-foreground-secondary">
                      {shared.permission} access
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleUnshare(shared.shared_with_user_id)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-end">
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
}

