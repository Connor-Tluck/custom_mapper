"use client";

import { ListWithLocations } from "@/lib/db-types";
import { Card } from "@/components/ui/Card";
import { MapPin, Users } from "lucide-react";

interface ListCardProps {
  list: ListWithLocations;
  onClick?: () => void;
}

export function ListCard({ list, onClick }: ListCardProps) {
  return (
    <Card hover={!!onClick} onClick={onClick} className="cursor-pointer">
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <h3 className="font-semibold text-foreground mb-1">{list.name}</h3>
          {list.description && (
            <p className="text-sm text-foreground-secondary mb-2">{list.description}</p>
          )}
          <div className="flex items-center gap-4 text-sm text-foreground-secondary">
            <div className="flex items-center gap-1">
              <MapPin className="w-4 h-4" />
              <span>{list.location_count || 0} locations</span>
            </div>
            {list.is_shared && (
              <div className="flex items-center gap-1">
                <Users className="w-4 h-4" />
                <span>Shared</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}

