"use client";

import { useState, useEffect } from "react";
import { LocationWithTags } from "@/lib/db-types";
import { Button } from "@/components/ui/Button";
import { MapPin, X } from "lucide-react";

interface CityFilterProps {
  selectedCity: string | null;
  onCityChange: (city: string | null) => void;
  locations: LocationWithTags[];
}

export function CityFilter({ selectedCity, onCityChange, locations }: CityFilterProps) {
  const [cities, setCities] = useState<string[]>([]);

  useEffect(() => {
    // Extract unique cities from locations
    const uniqueCities = Array.from(
      new Set(locations.map((loc) => loc.city).filter(Boolean) as string[])
    ).sort();
    setCities(uniqueCities);
  }, [locations]);

  if (cities.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-foreground-secondary">Filter by City</label>
      <div className="flex flex-wrap gap-2">
        <Button
          variant={selectedCity === null ? "primary" : "outline"}
          size="sm"
          onClick={() => onCityChange(null)}
        >
          All Cities
        </Button>
        {cities.map((city) => (
          <Button
            key={city}
            variant={selectedCity === city ? "primary" : "outline"}
            size="sm"
            onClick={() => onCityChange(city)}
          >
            <MapPin className="w-4 h-4 mr-1" />
            {city}
          </Button>
        ))}
      </div>
    </div>
  );
}

