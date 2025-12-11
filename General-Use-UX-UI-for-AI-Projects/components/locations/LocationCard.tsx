"use client";

import { LocationWithTags } from "@/lib/db-types";
import { TagBadge } from "@/components/tags/TagBadge";
import { Card } from "@/components/ui/Card";
import { MapPin, Trash2, Edit } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface LocationCardProps {
  location: LocationWithTags;
  onSelect?: (location: LocationWithTags) => void;
  onEdit?: (location: LocationWithTags) => void;
  onDelete?: (locationId: string) => void;
  showActions?: boolean;
}

export function LocationCard({
  location,
  onSelect,
  onEdit,
  onDelete,
  showActions = true,
}: LocationCardProps) {
  return (
    <Card
      hover={!!onSelect}
      onClick={() => onSelect?.(location)}
      className="cursor-pointer"
    >
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <h3 className="font-semibold text-foreground mb-1">{location.name}</h3>
          <div className="flex items-start gap-2 text-sm text-foreground-secondary mb-2">
            <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span>{location.address}</span>
          </div>
          {location.city && (
            <p className="text-xs text-foreground-secondary mb-2">{location.city}</p>
          )}
          {location.description && (
            <p className="text-sm text-foreground-secondary mb-2">{location.description}</p>
          )}
          {location.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {location.tags.map((tag) => (
                <TagBadge key={tag.id} tag={tag} size="sm" />
              ))}
            </div>
          )}
        </div>
        {showActions && (
          <div className="flex gap-1 ml-2">
            {onEdit && (
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(location);
                }}
              >
                <Edit className="w-4 h-4" />
              </Button>
            )}
            {onDelete && (
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  if (confirm("Are you sure you want to delete this location?")) {
                    onDelete(location.id);
                  }
                }}
              >
                <Trash2 className="w-4 h-4 text-danger" />
              </Button>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}

