"use client";

import { useState, useEffect } from "react";
import { LocationWithTags, GooglePlace } from "@/lib/db-types";
import { TagSelector } from "@/components/tags/TagSelector";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { SearchBar } from "@/components/map/SearchBar";

interface LocationFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: {
    place: GooglePlace;
    tagIds: string[];
    notes?: string;
    description?: string;
  }) => Promise<void>;
  initialLocation?: LocationWithTags | null;
}

export function LocationForm({
  isOpen,
  onClose,
  onSubmit,
  initialLocation,
}: LocationFormProps) {
  const [selectedPlace, setSelectedPlace] = useState<GooglePlace | null>(
    initialLocation
      ? {
          place_id: initialLocation.place_id,
          name: initialLocation.name,
          formatted_address: initialLocation.address,
          geometry: {
            location: {
              lat: initialLocation.latitude,
              lng: initialLocation.longitude,
            },
          },
        }
      : null
  );
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>(
    initialLocation?.tags.map((t) => t.id) || []
  );
  const [notes, setNotes] = useState(initialLocation?.notes || "");
  const [description, setDescription] = useState(initialLocation?.description || "");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (initialLocation) {
      setSelectedPlace({
        place_id: initialLocation.place_id,
        name: initialLocation.name,
        formatted_address: initialLocation.address,
        geometry: {
          location: {
            lat: initialLocation.latitude,
            lng: initialLocation.longitude,
          },
        },
      });
      setSelectedTagIds(initialLocation.tags.map((t) => t.id));
      setNotes(initialLocation.notes || "");
      setDescription(initialLocation.description || "");
    } else {
      setSelectedPlace(null);
      setSelectedTagIds([]);
      setNotes("");
      setDescription("");
    }
  }, [initialLocation, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlace) return;

    setIsSubmitting(true);
    try {
      await onSubmit({
        place: selectedPlace,
        tagIds: selectedTagIds,
        notes: notes.trim() || undefined,
        description: description.trim() || undefined,
      });
      onClose();
    } catch (error) {
      console.error("Error submitting location:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialLocation ? "Edit Location" : "Add Location"} size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Search for a place</label>
          <SearchBar
            onPlaceSelect={(place) => setSelectedPlace(place)}
            placeholder="Search for a location..."
          />
          {selectedPlace && (
            <div className="mt-2 p-3 bg-background-tertiary rounded-lg">
              <p className="font-medium">{selectedPlace.name}</p>
              <p className="text-sm text-foreground-secondary">{selectedPlace.formatted_address}</p>
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Tags</label>
          <TagSelector selectedTagIds={selectedTagIds} onChange={setSelectedTagIds} />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 bg-background-tertiary border border-border-subtle rounded-lg text-foreground"
            rows={2}
            placeholder="Optional description..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Notes</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full px-3 py-2 bg-background-tertiary border border-border-subtle rounded-lg text-foreground"
            rows={3}
            placeholder="Personal notes about this location..."
          />
        </div>

        <div className="flex gap-2 justify-end">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={!selectedPlace || isSubmitting}>
            {isSubmitting ? "Saving..." : initialLocation ? "Update" : "Save Location"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

