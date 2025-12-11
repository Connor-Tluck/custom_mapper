"use client";

import { useState, useEffect } from "react";
import { LoadScript } from "@react-google-maps/api";
import { MapView } from "@/components/map/MapView";
import { SearchBar } from "@/components/map/SearchBar";
import { ListSidebar } from "@/components/lists/ListSidebar";
import { LocationForm } from "@/components/locations/LocationForm";
import { LocationCard } from "@/components/locations/LocationCard";
import { LocationList } from "@/components/locations/LocationList";
import { LocationWithTags, ListWithLocations, GooglePlace } from "@/lib/db-types";
import { Button } from "@/components/ui/Button";
import { X, List } from "lucide-react";
import { GOOGLE_MAPS_LIBRARIES } from "@/lib/google-maps";

export default function MapPage() {
  const [locations, setLocations] = useState<LocationWithTags[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<LocationWithTags | null>(null);
  const [selectedList, setSelectedList] = useState<ListWithLocations | null>(null);
  const [showLocationForm, setShowLocationForm] = useState(false);
  const [editingLocation, setEditingLocation] = useState<LocationWithTags | null>(null);
  const [showLocationList, setShowLocationList] = useState(false);
  const [mapCenter, setMapCenter] = useState<{ lat: number; lng: number } | undefined>();

  useEffect(() => {
    fetchLocations();
  }, []);

  const fetchLocations = async () => {
    try {
      const response = await fetch("/api/locations");
      const data = await response.json();
      setLocations(data.locations || []);
    } catch (error) {
      console.error("Error fetching locations:", error);
    }
  };

  const handlePlaceSelect = (place: GooglePlace) => {
    setEditingLocation(null);
    setShowLocationForm(true);
  };

  const handleLocationSubmit = async (data: {
    place: GooglePlace;
    tagIds: string[];
    notes?: string;
    description?: string;
  }) => {
    try {
      const url = editingLocation
        ? `/api/locations/${editingLocation.id}`
        : "/api/locations";
      const method = editingLocation ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();
      if (result.location) {
        await fetchLocations();
        setShowLocationForm(false);
        setEditingLocation(null);
      }
    } catch (error) {
      console.error("Error saving location:", error);
    }
  };

  const handleLocationClick = (location: LocationWithTags) => {
    setSelectedLocation(location);
    setMapCenter({ lat: location.latitude, lng: location.longitude });
  };

  const handleListSelect = (list: ListWithLocations) => {
    setSelectedList(list);
    if (list.locations && list.locations.length > 0) {
      const firstLocation = list.locations[0];
      setMapCenter({ lat: firstLocation.latitude, lng: firstLocation.longitude });
    }
  };

  const displayLocations = selectedList?.locations || locations;

  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "";

  return (
    <LoadScript googleMapsApiKey={apiKey} libraries={GOOGLE_MAPS_LIBRARIES}>
      <div className="h-screen flex flex-col">
        {/* Header with Search */}
        <div className="p-4 bg-background-secondary border-b border-border-subtle">
          <div className="flex gap-4 items-center">
            <div className="flex-1">
              <SearchBar onPlaceSelect={handlePlaceSelect} />
            </div>
            <Button
              variant="outline"
              onClick={() => setShowLocationList(!showLocationList)}
            >
              <List className="w-4 h-4 mr-2" />
              {showLocationList ? "Hide" : "Show"} List
            </Button>
          </div>
        </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - Lists */}
        <div className="w-80 flex-shrink-0">
          <ListSidebar
            onListSelect={handleListSelect}
            onCreateList={() => fetchLocations()}
          />
        </div>

        {/* Map Area */}
        <div className="flex-1 relative">
          <MapView
            locations={displayLocations}
            center={mapCenter}
            onLocationClick={handleLocationClick}
            selectedLocationId={selectedLocation?.id}
          />

          {/* Right Panel - Location Details */}
          {selectedLocation && (
            <div className="absolute top-4 right-4 w-96 bg-background-secondary border border-border-subtle rounded-lg shadow-lg max-h-[calc(100vh-8rem)] overflow-y-auto">
              <div className="p-4 border-b border-border-subtle flex justify-between items-center">
                <h3 className="font-semibold">Location Details</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedLocation(null)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
              <div className="p-4">
                <LocationCard
                  location={selectedLocation}
                  onEdit={(loc) => {
                    setEditingLocation(loc);
                    setShowLocationForm(true);
                  }}
                  onDelete={async (id) => {
                    await fetch(`/api/locations/${id}`, { method: "DELETE" });
                    await fetchLocations();
                    setSelectedLocation(null);
                  }}
                />
              </div>
            </div>
          )}

          {/* Location List Panel */}
          {showLocationList && (
            <div className="absolute top-4 left-[20rem] w-96 bg-background-secondary border border-border-subtle rounded-lg shadow-lg max-h-[calc(100vh-8rem)] overflow-y-auto">
              <div className="p-4 border-b border-border-subtle flex justify-between items-center">
                <h3 className="font-semibold">All Locations</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowLocationList(false)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
              <div className="p-4">
                <LocationList
                  onLocationSelect={handleLocationClick}
                  onLocationEdit={(loc) => {
                    setEditingLocation(loc);
                    setShowLocationForm(true);
                  }}
                  showFilters={false}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Location Form Modal */}
      {showLocationForm && (
        <LocationForm
          isOpen={showLocationForm}
          onClose={() => {
            setShowLocationForm(false);
            setEditingLocation(null);
          }}
          onSubmit={handleLocationSubmit}
          initialLocation={editingLocation}
        />
      )}
      </div>
    </LoadScript>
  );
}

