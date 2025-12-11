// Database types matching Supabase schema

export interface Tag {
  id: string;
  name: string;
  color: string;
  icon: string | null;
  is_default: boolean;
  user_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Location {
  id: string;
  user_id: string;
  name: string;
  address: string;
  place_id: string;
  latitude: number;
  longitude: number;
  city: string | null;
  country: string | null;
  description: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface LocationTag {
  location_id: string;
  tag_id: string;
}

export interface LocationWithTags extends Location {
  tags: Tag[];
}

export interface List {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface ListLocation {
  list_id: string;
  location_id: string;
  order_index: number;
}

export interface ListWithLocations extends List {
  locations: LocationWithTags[];
  location_count?: number;
}

export interface SharedList {
  list_id: string;
  shared_with_user_id: string;
  permission: 'view' | 'edit';
  created_at: string;
}

export interface Trip {
  id: string;
  user_id: string;
  name: string;
  city: string;
  start_date: string | null;
  end_date: string | null;
  description: string | null;
  status: 'draft' | 'active' | 'completed';
  created_at: string;
  updated_at: string;
}

export interface TripDay {
  id: string;
  trip_id: string;
  day_number: number;
  date: string | null;
  title: string | null;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface TripDayLocation {
  trip_day_id: string;
  location_id: string;
  order_index: number;
  time_slot: string | null;
  notes: string | null;
}

export interface TripDayWithLocations extends TripDay {
  locations: (LocationWithTags & { time_slot: string | null; notes: string | null })[];
}

export interface TripWithDays extends Trip {
  days: TripDayWithLocations[];
}

export interface SharedTrip {
  trip_id: string;
  shared_with_user_id: string;
  permission: 'view' | 'edit';
  created_at: string;
}

export interface TripPlanningSession {
  id: string;
  user_id: string;
  trip_id: string | null;
  messages: Array<{
    role: 'user' | 'assistant' | 'system';
    content: string;
    timestamp?: string;
  }>;
  created_at: string;
  updated_at: string;
}

export interface GooglePlace {
  place_id: string;
  name: string;
  formatted_address: string;
  geometry: {
    location: {
      lat: number;
      lng: number;
    };
  };
  types?: string[];
  rating?: number;
  photos?: Array<{
    photo_reference: string;
  }>;
}

