"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { TripWithDays } from "@/lib/db-types";
import { TripDayCard } from "@/components/trips/TripDayCard";
import { MapView } from "@/components/map/MapView";
import { Button } from "@/components/ui/Button";
import { ArrowLeft, Edit } from "lucide-react";

export default function TripDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [trip, setTrip] = useState<TripWithDays | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (params.id) {
      fetchTrip(params.id as string);
    }
  }, [params.id]);

  const fetchTrip = async (id: string) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/trips/${id}`);
      const data = await response.json();
      if (data.trip) {
        setTrip(data.trip);
      }
    } catch (error) {
      console.error("Error fetching trip:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-foreground-secondary">Loading trip...</div>
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-foreground-secondary">Trip not found</div>
      </div>
    );
  }

  // Collect all locations from all days
  const allLocations = trip.days.flatMap((day) => day.locations);

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <div className="p-4 bg-background-secondary border-b border-border-subtle">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => router.push("/trips")}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div className="flex-1">
            <h1 className="text-2xl font-semibold">{trip.name}</h1>
            <p className="text-sm text-foreground-secondary">
              {trip.city}
              {trip.start_date && trip.end_date && (
                <> • {new Date(trip.start_date).toLocaleDateString()} - {new Date(trip.end_date).toLocaleDateString()}</>
              )}
            </p>
          </div>
          <Button variant="outline" onClick={() => router.push(`/trips/${trip.id}/plan`)}>
            <Edit className="w-4 h-4 mr-2" />
            Edit Trip
          </Button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Days */}
        <div className="w-96 flex-shrink-0 overflow-y-auto p-4 bg-background-secondary">
          {trip.description && (
            <div className="mb-4 p-3 bg-background-tertiary rounded-lg">
              <p className="text-sm text-foreground-secondary">{trip.description}</p>
            </div>
          )}
          {trip.days.length === 0 ? (
            <div className="text-center py-8 text-foreground-secondary">
              No days planned yet. Use the trip planner to create your itinerary!
            </div>
          ) : (
            trip.days.map((day) => <TripDayCard key={day.id} day={day} />)
          )}
        </div>

        {/* Right Panel - Map */}
        <div className="flex-1 relative">
          {allLocations.length > 0 ? (
            <MapView
              locations={allLocations}
              center={
                allLocations.length > 0
                  ? {
                      lat: allLocations[0].latitude,
                      lng: allLocations[0].longitude,
                    }
                  : undefined
              }
            />
          ) : (
            <div className="flex items-center justify-center h-full text-foreground-secondary">
              No locations to display on map
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

