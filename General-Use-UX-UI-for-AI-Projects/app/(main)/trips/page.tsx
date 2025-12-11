"use client";

import { useState } from "react";
import { TripChat } from "@/components/trips/TripChat";
import { TripSidebar } from "@/components/trips/TripSidebar";
import { TripWithDays } from "@/lib/db-types";
import { useRouter } from "next/navigation";

export default function TripsPage() {
  const [selectedTripId, setSelectedTripId] = useState<string | null>(null);
  const router = useRouter();

  const handleTripSelect = (trip: TripWithDays) => {
    router.push(`/trips/${trip.id}`);
  };

  const handleLocationSuggestions = (locations: any[]) => {
    // Handle location suggestions - could show a modal or sidebar
    console.log("Location suggestions:", locations);
  };

  return (
    <div className="h-screen flex">
      {/* Left Sidebar - Trips */}
      <div className="w-80 flex-shrink-0">
        <TripSidebar
          onTripSelect={handleTripSelect}
          onCreateTrip={() => setSelectedTripId(null)}
        />
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        <div className="p-4 border-b border-border-subtle bg-background-secondary">
          <h1 className="text-xl font-semibold">Trip Planning</h1>
          <p className="text-sm text-foreground-secondary mt-1">
            Chat with AI to plan your perfect trip
          </p>
        </div>
        <div className="flex-1 overflow-hidden">
          <TripChat
            tripId={selectedTripId}
            onLocationSuggestions={handleLocationSuggestions}
          />
        </div>
      </div>
    </div>
  );
}

