"use client";

import { useState } from "react";
import { Marker, InfoWindow } from "@react-google-maps/api";
import { LocationWithTags } from "@/lib/db-types";
import { MapPin } from "lucide-react";

interface LocationMarkerProps {
  location: LocationWithTags;
  isSelected?: boolean;
  onClick?: () => void;
}

export function LocationMarker({ location, isSelected, onClick }: LocationMarkerProps) {
  const [showInfo, setShowInfo] = useState(false);

  // Get primary tag color or default
  const markerColor = location.tags.length > 0 ? location.tags[0].color : "#6366f1";

  return (
    <>
      <Marker
        position={{ lat: location.latitude, lng: location.longitude }}
        onClick={() => {
          setShowInfo(true);
          onClick?.();
        }}
        icon={{
          path: google.maps.SymbolPath.CIRCLE,
          scale: 8,
          fillColor: markerColor,
          fillOpacity: 1,
          strokeColor: "#ffffff",
          strokeWeight: 2,
        }}
        animation={isSelected ? google.maps.Animation.BOUNCE : undefined}
      />
      {showInfo && (
        <InfoWindow
          position={{ lat: location.latitude, lng: location.longitude }}
          onCloseClick={() => setShowInfo(false)}
        >
          <div className="p-2 min-w-[200px]">
            <h3 className="font-semibold text-foreground mb-1">{location.name}</h3>
            <p className="text-sm text-foreground-secondary mb-2">{location.address}</p>
            {location.city && (
              <p className="text-xs text-foreground-secondary mb-2">{location.city}</p>
            )}
            {location.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {location.tags.map((tag) => (
                  <span
                    key={tag.id}
                    className="text-xs px-2 py-1 rounded-full"
                    style={{
                      backgroundColor: `${tag.color}20`,
                      color: tag.color,
                    }}
                  >
                    {tag.name}
                  </span>
                ))}
              </div>
            )}
          </div>
        </InfoWindow>
      )}
    </>
  );
}

