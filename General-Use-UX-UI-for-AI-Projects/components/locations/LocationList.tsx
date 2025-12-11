"use client";

import { useState, useEffect } from "react";
import { LocationWithTags } from "@/lib/db-types";
import { LocationCard } from "./LocationCard";
import { CityFilter } from "@/components/filters/CityFilter";
import { TagFilter } from "@/components/filters/TagFilter";

interface LocationListProps {
  onLocationSelect?: (location: LocationWithTags) => void;
  onLocationEdit?: (location: LocationWithTags) => void;
  onLocationDelete?: (locationId: string) => void;
  showFilters?: boolean;
}

export function LocationList({
  onLocationSelect,
  onLocationEdit,
  onLocationDelete,
  showFilters = true,
}: LocationListProps) {
  const [locations, setLocations] = useState<LocationWithTags[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);

  useEffect(() => {
    fetchLocations();
  }, [selectedCity, selectedTagIds]);

  const fetchLocations = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedCity) params.append("city", selectedCity);
      if (selectedTagIds.length > 0) params.append("tag_ids", selectedTagIds.join(","));

      const response = await fetch(`/api/locations?${params.toString()}`);
      const data = await response.json();
      setLocations(data.locations || []);
    } catch (error) {
      console.error("Error fetching locations:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (locationId: string) => {
    try {
      const response = await fetch(`/api/locations/${locationId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setLocations(locations.filter((loc) => loc.id !== locationId));
        onLocationDelete?.(locationId);
      }
    } catch (error) {
      console.error("Error deleting location:", error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-foreground-secondary">Loading locations...</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {showFilters && (
        <div className="space-y-3">
          <CityFilter
            selectedCity={selectedCity}
            onCityChange={setSelectedCity}
            locations={locations}
          />
          <TagFilter
            selectedTagIds={selectedTagIds}
            onTagIdsChange={setSelectedTagIds}
          />
        </div>
      )}

      {locations.length === 0 ? (
        <div className="text-center py-8 text-foreground-secondary">
          No locations found. Add your first location to get started!
        </div>
      ) : (
        <div className="space-y-3">
          {locations.map((location) => (
            <LocationCard
              key={location.id}
              location={location}
              onSelect={onLocationSelect}
              onEdit={onLocationEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}

