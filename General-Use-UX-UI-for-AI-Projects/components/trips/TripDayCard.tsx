"use client";

import { TripDayWithLocations } from "@/lib/db-types";
import { Card } from "@/components/ui/Card";
import { LocationCard } from "@/components/locations/LocationCard";
import { Clock, MapPin } from "lucide-react";

interface TripDayCardProps {
  day: TripDayWithLocations;
}

export function TripDayCard({ day }: TripDayCardProps) {
  return (
    <Card className="mb-4">
      <div className="mb-4">
        <h3 className="text-lg font-semibold mb-1">
          Day {day.day_number}
          {day.title && `: ${day.title}`}
        </h3>
        {day.date && (
          <p className="text-sm text-foreground-secondary mb-2">
            {new Date(day.date).toLocaleDateString()}
          </p>
        )}
        {day.description && (
          <p className="text-sm text-foreground-secondary mb-3">{day.description}</p>
        )}
      </div>

      {day.locations.length === 0 ? (
        <div className="text-center py-4 text-foreground-secondary text-sm">
          No locations planned for this day
        </div>
      ) : (
        <div className="space-y-3">
          {day.locations.map((location, index) => (
            <div key={location.id} className="border-l-2 border-primary/30 pl-3">
              <div className="flex items-start justify-between mb-1">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-medium text-primary">
                      Stop {index + 1}
                    </span>
                    {location.time_slot && (
                      <div className="flex items-center gap-1 text-xs text-foreground-secondary">
                        <Clock className="w-3 h-3" />
                        {location.time_slot}
                      </div>
                    )}
                  </div>
                  <h4 className="font-medium">{location.name}</h4>
                  <p className="text-sm text-foreground-secondary">{location.address}</p>
                  {location.notes && (
                    <p className="text-xs text-foreground-secondary mt-1 italic">
                      {location.notes}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

