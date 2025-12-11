"use client";

import { useRef, useState, useEffect } from "react";
import { usePlacesAutocomplete } from "@react-google-maps/api";
import { Search, X } from "lucide-react";
import { GooglePlace } from "@/lib/db-types";

interface SearchBarProps {
  onPlaceSelect: (place: GooglePlace) => void;
  placeholder?: string;
  className?: string;
}

export function SearchBar({ onPlaceSelect, placeholder = "Search for places...", className }: SearchBarProps) {
  const [inputValue, setInputValue] = useState("");
  const {
    ready,
    suggestions: { status, data },
    setValue,
    clearSuggestions,
  } = usePlacesAutocomplete({
    requestOptions: {
      types: ["establishment", "geocode"],
    },
    debounce: 300,
  });

  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setValue(inputValue);
  }, [inputValue, setValue]);

  const handleSelect = async (suggestion: google.maps.places.AutocompletePrediction) => {
    setValue(suggestion.description, false);
    setInputValue(suggestion.description);
    setShowSuggestions(false);
    clearSuggestions();

    // Get place details via API
    try {
      const response = await fetch(`/api/places?q=${encodeURIComponent(suggestion.description)}`);
      const data = await response.json();
      
      if (data.places && data.places.length > 0) {
        const place = data.places.find((p: GooglePlace) => p.place_id === suggestion.place_id) || data.places[0];
        onPlaceSelect(place);
      } else {
        // Fallback: construct from suggestion
        const googlePlace: GooglePlace = {
          place_id: suggestion.place_id,
          name: suggestion.structured_formatting.main_text,
          formatted_address: suggestion.description,
          geometry: {
            location: {
              lat: 0,
              lng: 0,
            },
          },
        };
        onPlaceSelect(googlePlace);
      }
    } catch (error) {
      console.error("Error fetching place details:", error);
      // Fallback
      const googlePlace: GooglePlace = {
        place_id: suggestion.place_id,
        name: suggestion.structured_formatting.main_text,
        formatted_address: suggestion.description,
        geometry: {
          location: {
            lat: 0,
            lng: 0,
          },
        },
      };
      onPlaceSelect(googlePlace);
    }
  };

  const handleClear = () => {
    setInputValue("");
    setValue("");
    clearSuggestions();
    setShowSuggestions(false);
  };

  return (
    <div className={`relative ${className}`}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-foreground-secondary" />
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            setShowSuggestions(true);
          }}
          onFocus={() => setShowSuggestions(true)}
          onBlur={() => {
            // Delay to allow click on suggestions
            setTimeout(() => setShowSuggestions(false), 200);
          }}
          placeholder={placeholder}
          disabled={!ready}
          className="w-full pl-10 pr-10 py-2 bg-background-secondary border border-border-subtle rounded-lg text-foreground placeholder:text-foreground-secondary focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
        />
        {inputValue && (
          <button
            onClick={handleClear}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 hover:bg-background-tertiary rounded"
          >
            <X className="w-4 h-4 text-foreground-secondary" />
          </button>
        )}
      </div>

      {showSuggestions && status === "OK" && data && data.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-background-secondary border border-border-subtle rounded-lg shadow-lg max-h-60 overflow-y-auto">
          {data.map((suggestion) => (
            <button
              key={suggestion.place_id}
              onClick={() => handleSelect(suggestion)}
              onMouseDown={(e) => e.preventDefault()}
              className="w-full text-left px-4 py-2 hover:bg-background-tertiary transition-colors"
            >
              <div className="font-medium text-foreground">{suggestion.structured_formatting.main_text}</div>
              <div className="text-sm text-foreground-secondary">{suggestion.structured_formatting.secondary_text}</div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

