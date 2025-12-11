"use client";

"use client";

import { useMemo, useCallback } from "react";
import { GoogleMap, useJsApiLoader } from "@react-google-maps/api";
import { LocationWithTags } from "@/lib/db-types";
import { GOOGLE_MAPS_LIBRARIES } from "@/lib/google-maps";
import { LocationMarker } from "./LocationMarker";

const mapContainerStyle = {
  width: "100%",
  height: "100%",
};

const defaultCenter = {
  lat: 40.7128,
  lng: -74.006,
};

interface MapViewProps {
  locations?: LocationWithTags[];
  center?: { lat: number; lng: number };
  zoom?: number;
  onLocationClick?: (location: LocationWithTags) => void;
  selectedLocationId?: string | null;
  onMapClick?: (lat: number, lng: number) => void;
}

export function MapView({
  locations = [],
  center,
  zoom = 10,
  onLocationClick,
  selectedLocationId,
  onMapClick,
}: MapViewProps) {
  const { isLoaded } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "",
    libraries: GOOGLE_MAPS_LIBRARIES,
  });

  const mapCenter = useMemo(() => {
    if (center) return center;
    if (locations.length > 0) {
      return {
        lat: locations[0].latitude,
        lng: locations[0].longitude,
      };
    }
    return defaultCenter;
  }, [center, locations]);

  const handleMapClick = useCallback(
    (e: google.maps.MapMouseEvent) => {
      if (e.latLng && onMapClick) {
        onMapClick(e.latLng.lat(), e.latLng.lng());
      }
    },
    [onMapClick]
  );

  if (!isLoaded) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-background-secondary">
        <div className="text-foreground-secondary">Loading map...</div>
      </div>
    );
  }

  return (
    <GoogleMap
      mapContainerStyle={mapContainerStyle}
      center={mapCenter}
      zoom={zoom}
      onClick={handleMapClick}
      options={{
        disableDefaultUI: false,
        zoomControl: true,
        streetViewControl: false,
        mapTypeControl: false,
        fullscreenControl: true,
        styles: [
          {
            featureType: "poi",
            elementType: "labels",
            stylers: [{ visibility: "off" }],
          },
        ],
      }}
    >
      {locations.map((location) => (
        <LocationMarker
          key={location.id}
          location={location}
          isSelected={selectedLocationId === location.id}
          onClick={() => onLocationClick?.(location)}
        />
      ))}
    </GoogleMap>
  );
}

