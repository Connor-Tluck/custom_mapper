"use client";

import { useState, useEffect } from "react";
import { TripWithDays } from "@/lib/db-types";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Plus, Calendar, MapPin } from "lucide-react";
import { Modal } from "@/components/ui/Modal";

interface TripSidebarProps {
  onTripSelect?: (trip: TripWithDays) => void;
  onCreateTrip?: () => void;
}

export function TripSidebar({ onTripSelect, onCreateTrip }: TripSidebarProps) {
  const [trips, setTrips] = useState<TripWithDays[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTripName, setNewTripName] = useState("");
  const [newTripCity, setNewTripCity] = useState("");
  const [newTripStartDate, setNewTripStartDate] = useState("");
  const [newTripEndDate, setNewTripEndDate] = useState("");
  const [newTripDescription, setNewTripDescription] = useState("");

  useEffect(() => {
    fetchTrips();
  }, []);

  const fetchTrips = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/trips");
      const data = await response.json();
      setTrips(data.trips || []);
    } catch (error) {
      console.error("Error fetching trips:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTrip = async () => {
    if (!newTripName.trim() || !newTripCity.trim()) return;

    try {
      const response = await fetch("/api/trips", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newTripName.trim(),
          city: newTripCity.trim(),
          start_date: newTripStartDate || null,
          end_date: newTripEndDate || null,
          description: newTripDescription.trim() || null,
        }),
      });

      const data = await response.json();
      if (data.trip) {
        await fetchTrips();
        setNewTripName("");
        setNewTripCity("");
        setNewTripStartDate("");
        setNewTripEndDate("");
        setNewTripDescription("");
        setShowCreateModal(false);
        onCreateTrip?.();
      }
    } catch (error) {
      console.error("Error creating trip:", error);
    }
  };

  return (
    <div className="h-full flex flex-col bg-background-secondary border-r border-border-subtle">
      <div className="p-4 border-b border-border-subtle">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            My Trips
          </h2>
        </div>
        <Button
          variant="primary"
          size="sm"
          onClick={() => setShowCreateModal(true)}
          className="w-full"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Trip
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {loading ? (
          <div className="text-center py-8 text-foreground-secondary">Loading...</div>
        ) : trips.length === 0 ? (
          <div className="text-center py-8 text-foreground-secondary">
            No trips yet. Create your first trip!
          </div>
        ) : (
          trips.map((trip) => (
            <Card
              key={trip.id}
              hover
              onClick={() => onTripSelect?.(trip)}
              className="cursor-pointer"
            >
              <h3 className="font-semibold text-foreground mb-1">{trip.name}</h3>
              <div className="flex items-center gap-2 text-sm text-foreground-secondary mb-2">
                <MapPin className="w-4 h-4" />
                <span>{trip.city}</span>
              </div>
              {trip.start_date && trip.end_date && (
                <p className="text-xs text-foreground-secondary">
                  {new Date(trip.start_date).toLocaleDateString()} - {new Date(trip.end_date).toLocaleDateString()}
                </p>
              )}
              <div className="mt-2">
                <span className={`text-xs px-2 py-1 rounded-full ${
                  trip.status === "active" ? "bg-green-500/20 text-green-400" :
                  trip.status === "completed" ? "bg-gray-500/20 text-gray-400" :
                  "bg-yellow-500/20 text-yellow-400"
                }`}>
                  {trip.status}
                </span>
              </div>
            </Card>
          ))
        )}
      </div>

      {showCreateModal && (
        <Modal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          title="Create New Trip"
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Trip Name</label>
              <input
                type="text"
                value={newTripName}
                onChange={(e) => setNewTripName(e.target.value)}
                placeholder="e.g., NYC Weekend Getaway"
                className="w-full px-3 py-2 bg-background-tertiary border border-border-subtle rounded-lg text-foreground"
                autoFocus
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">City</label>
              <input
                type="text"
                value={newTripCity}
                onChange={(e) => setNewTripCity(e.target.value)}
                placeholder="e.g., New York"
                className="w-full px-3 py-2 bg-background-tertiary border border-border-subtle rounded-lg text-foreground"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Start Date</label>
                <input
                  type="date"
                  value={newTripStartDate}
                  onChange={(e) => setNewTripStartDate(e.target.value)}
                  className="w-full px-3 py-2 bg-background-tertiary border border-border-subtle rounded-lg text-foreground"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">End Date</label>
                <input
                  type="date"
                  value={newTripEndDate}
                  onChange={(e) => setNewTripEndDate(e.target.value)}
                  className="w-full px-3 py-2 bg-background-tertiary border border-border-subtle rounded-lg text-foreground"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Description (optional)</label>
              <textarea
                value={newTripDescription}
                onChange={(e) => setNewTripDescription(e.target.value)}
                placeholder="What do you want to do on this trip?"
                className="w-full px-3 py-2 bg-background-tertiary border border-border-subtle rounded-lg text-foreground"
                rows={3}
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="ghost" onClick={() => setShowCreateModal(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateTrip} disabled={!newTripName.trim() || !newTripCity.trim()}>
                Create
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

