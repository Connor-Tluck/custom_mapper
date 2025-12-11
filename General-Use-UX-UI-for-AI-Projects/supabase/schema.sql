-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Policies for profiles
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Example: Tasks table
CREATE TABLE IF NOT EXISTS public.tasks (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  completed BOOLEAN DEFAULT FALSE,
  priority TEXT CHECK (priority IN ('low', 'medium', 'high')) DEFAULT 'medium',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own tasks"
  ON public.tasks FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own tasks"
  ON public.tasks FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own tasks"
  ON public.tasks FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own tasks"
  ON public.tasks FOR DELETE
  USING (auth.uid() = user_id);

-- Example: Documents table
CREATE TABLE IF NOT EXISTS public.documents (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  file_path TEXT,
  file_size BIGINT,
  file_type TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own documents"
  ON public.documents FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own documents"
  ON public.documents FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own documents"
  ON public.documents FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own documents"
  ON public.documents FOR DELETE
  USING (auth.uid() = user_id);

-- Function to automatically create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'full_name');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = TIMEZONE('utc'::text, NOW());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER update_tasks_updated_at
  BEFORE UPDATE ON public.tasks
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER update_documents_updated_at
  BEFORE UPDATE ON public.documents
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================
-- CUSTOM LOCATION MAPPER SCHEMA
-- ============================================

-- Tags table - Category tags (bars, restaurants, museums, etc.)
CREATE TABLE IF NOT EXISTS public.tags (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  color TEXT DEFAULT '#6366f1',
  icon TEXT,
  is_default BOOLEAN DEFAULT FALSE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  CONSTRAINT tags_name_unique UNIQUE (name, user_id)
);

ALTER TABLE public.tags ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view default tags"
  ON public.tags FOR SELECT
  USING (is_default = TRUE OR auth.uid() = user_id);

CREATE POLICY "Users can create custom tags"
  ON public.tags FOR INSERT
  WITH CHECK (auth.uid() = user_id AND is_default = FALSE);

CREATE POLICY "Users can update own tags"
  ON public.tags FOR UPDATE
  USING (auth.uid() = user_id AND is_default = FALSE);

CREATE POLICY "Users can delete own tags"
  ON public.tags FOR DELETE
  USING (auth.uid() = user_id AND is_default = FALSE);

-- Insert default tags
INSERT INTO public.tags (name, color, icon, is_default) VALUES
  ('Bar', '#ef4444', 'wine', TRUE),
  ('Restaurant', '#f59e0b', 'utensils', TRUE),
  ('Museum', '#8b5cf6', 'landmark', TRUE),
  ('Activity', '#10b981', 'activity', TRUE),
  ('Park', '#22c55e', 'trees', TRUE),
  ('Hotel', '#3b82f6', 'hotel', TRUE),
  ('Cafe', '#d97706', 'coffee', TRUE),
  ('Shopping', '#ec4899', 'shopping-bag', TRUE),
  ('Entertainment', '#f97316', 'film', TRUE),
  ('Transportation', '#64748b', 'train', TRUE)
ON CONFLICT DO NOTHING;

-- Locations table - Individual saved locations
CREATE TABLE IF NOT EXISTS public.locations (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  place_id TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  city TEXT,
  country TEXT,
  description TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  CONSTRAINT locations_place_id_unique UNIQUE (place_id, user_id)
);

ALTER TABLE public.locations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own locations"
  ON public.locations FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own locations"
  ON public.locations FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own locations"
  ON public.locations FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own locations"
  ON public.locations FOR DELETE
  USING (auth.uid() = user_id);

-- Location tags junction table
CREATE TABLE IF NOT EXISTS public.location_tags (
  location_id UUID REFERENCES public.locations(id) ON DELETE CASCADE NOT NULL,
  tag_id UUID REFERENCES public.tags(id) ON DELETE CASCADE NOT NULL,
  PRIMARY KEY (location_id, tag_id)
);

ALTER TABLE public.location_tags ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage location tags for own locations"
  ON public.location_tags FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.locations
      WHERE locations.id = location_tags.location_id
      AND locations.user_id = auth.uid()
    )
  );

-- Lists table - User-created location lists
CREATE TABLE IF NOT EXISTS public.lists (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  is_public BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.lists ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own lists"
  ON public.lists FOR SELECT
  USING (auth.uid() = user_id OR is_public = TRUE);

CREATE POLICY "Users can create own lists"
  ON public.lists FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own lists"
  ON public.lists FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own lists"
  ON public.lists FOR DELETE
  USING (auth.uid() = user_id);

-- List locations junction table
CREATE TABLE IF NOT EXISTS public.list_locations (
  list_id UUID REFERENCES public.lists(id) ON DELETE CASCADE NOT NULL,
  location_id UUID REFERENCES public.locations(id) ON DELETE CASCADE NOT NULL,
  order_index INTEGER DEFAULT 0,
  PRIMARY KEY (list_id, location_id)
);

ALTER TABLE public.list_locations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage list locations for own lists"
  ON public.list_locations FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.lists
      WHERE lists.id = list_locations.list_id
      AND lists.user_id = auth.uid()
    )
  );

-- Shared lists table - List sharing permissions
CREATE TABLE IF NOT EXISTS public.shared_lists (
  list_id UUID REFERENCES public.lists(id) ON DELETE CASCADE NOT NULL,
  shared_with_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  permission TEXT CHECK (permission IN ('view', 'edit')) DEFAULT 'view',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  PRIMARY KEY (list_id, shared_with_user_id)
);

ALTER TABLE public.shared_lists ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view shared lists"
  ON public.shared_lists FOR SELECT
  USING (
    auth.uid() = shared_with_user_id OR
    EXISTS (
      SELECT 1 FROM public.lists
      WHERE lists.id = shared_lists.list_id
      AND lists.user_id = auth.uid()
    )
  );

CREATE POLICY "List owners can share lists"
  ON public.shared_lists FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.lists
      WHERE lists.id = shared_lists.list_id
      AND lists.user_id = auth.uid()
    )
  );

CREATE POLICY "List owners can update sharing permissions"
  ON public.shared_lists FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.lists
      WHERE lists.id = shared_lists.list_id
      AND lists.user_id = auth.uid()
    )
  );

CREATE POLICY "List owners and shared users can remove sharing"
  ON public.shared_lists FOR DELETE
  USING (
    auth.uid() = shared_with_user_id OR
    EXISTS (
      SELECT 1 FROM public.lists
      WHERE lists.id = shared_lists.list_id
      AND lists.user_id = auth.uid()
    )
  );

-- Trips table - Planned trips with AI-generated itineraries
CREATE TABLE IF NOT EXISTS public.trips (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  start_date DATE,
  end_date DATE,
  description TEXT,
  status TEXT CHECK (status IN ('draft', 'active', 'completed')) DEFAULT 'draft',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.trips ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own trips"
  ON public.trips FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own trips"
  ON public.trips FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own trips"
  ON public.trips FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own trips"
  ON public.trips FOR DELETE
  USING (auth.uid() = user_id);

-- Trip days table - Daily itineraries within a trip
CREATE TABLE IF NOT EXISTS public.trip_days (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  trip_id UUID REFERENCES public.trips(id) ON DELETE CASCADE NOT NULL,
  day_number INTEGER NOT NULL,
  date DATE,
  title TEXT,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.trip_days ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage trip days for own trips"
  ON public.trip_days FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.trips
      WHERE trips.id = trip_days.trip_id
      AND trips.user_id = auth.uid()
    )
  );

-- Trip day locations table - Locations assigned to specific days
CREATE TABLE IF NOT EXISTS public.trip_day_locations (
  trip_day_id UUID REFERENCES public.trip_days(id) ON DELETE CASCADE NOT NULL,
  location_id UUID REFERENCES public.locations(id) ON DELETE CASCADE NOT NULL,
  order_index INTEGER DEFAULT 0,
  time_slot TEXT,
  notes TEXT,
  PRIMARY KEY (trip_day_id, location_id)
);

ALTER TABLE public.trip_day_locations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage trip day locations for own trips"
  ON public.trip_day_locations FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.trip_days
      JOIN public.trips ON trips.id = trip_days.trip_id
      WHERE trip_days.id = trip_day_locations.trip_day_id
      AND trips.user_id = auth.uid()
    )
  );

-- Shared trips table - Trip collaboration
CREATE TABLE IF NOT EXISTS public.shared_trips (
  trip_id UUID REFERENCES public.trips(id) ON DELETE CASCADE NOT NULL,
  shared_with_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  permission TEXT CHECK (permission IN ('view', 'edit')) DEFAULT 'view',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  PRIMARY KEY (trip_id, shared_with_user_id)
);

ALTER TABLE public.shared_trips ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view shared trips"
  ON public.shared_trips FOR SELECT
  USING (
    auth.uid() = shared_with_user_id OR
    EXISTS (
      SELECT 1 FROM public.trips
      WHERE trips.id = shared_trips.trip_id
      AND trips.user_id = auth.uid()
    )
  );

CREATE POLICY "Trip owners can share trips"
  ON public.shared_trips FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.trips
      WHERE trips.id = shared_trips.trip_id
      AND trips.user_id = auth.uid()
    )
  );

CREATE POLICY "Trip owners can update sharing permissions"
  ON public.shared_trips FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.trips
      WHERE trips.id = shared_trips.trip_id
      AND trips.user_id = auth.uid()
    )
  );

CREATE POLICY "Trip owners and shared users can remove sharing"
  ON public.shared_trips FOR DELETE
  USING (
    auth.uid() = shared_with_user_id OR
    EXISTS (
      SELECT 1 FROM public.trips
      WHERE trips.id = shared_trips.trip_id
      AND trips.user_id = auth.uid()
    )
  );

-- Trip planning sessions table - Store AI chat context
CREATE TABLE IF NOT EXISTS public.trip_planning_sessions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  trip_id UUID REFERENCES public.trips(id) ON DELETE SET NULL,
  messages JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.trip_planning_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own planning sessions"
  ON public.trip_planning_sessions FOR ALL
  USING (auth.uid() = user_id);

-- Add updated_at triggers for new tables
CREATE TRIGGER update_tags_updated_at
  BEFORE UPDATE ON public.tags
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER update_locations_updated_at
  BEFORE UPDATE ON public.locations
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER update_lists_updated_at
  BEFORE UPDATE ON public.lists
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER update_trips_updated_at
  BEFORE UPDATE ON public.trips
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER update_trip_days_updated_at
  BEFORE UPDATE ON public.trip_days
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER update_trip_planning_sessions_updated_at
  BEFORE UPDATE ON public.trip_planning_sessions
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_locations_user_id ON public.locations(user_id);
CREATE INDEX IF NOT EXISTS idx_locations_city ON public.locations(city);
CREATE INDEX IF NOT EXISTS idx_locations_place_id ON public.locations(place_id);
CREATE INDEX IF NOT EXISTS idx_location_tags_location_id ON public.location_tags(location_id);
CREATE INDEX IF NOT EXISTS idx_location_tags_tag_id ON public.location_tags(tag_id);
CREATE INDEX IF NOT EXISTS idx_lists_user_id ON public.lists(user_id);
CREATE INDEX IF NOT EXISTS idx_list_locations_list_id ON public.list_locations(list_id);
CREATE INDEX IF NOT EXISTS idx_shared_lists_shared_with_user_id ON public.shared_lists(shared_with_user_id);
CREATE INDEX IF NOT EXISTS idx_trips_user_id ON public.trips(user_id);
CREATE INDEX IF NOT EXISTS idx_trip_days_trip_id ON public.trip_days(trip_id);
CREATE INDEX IF NOT EXISTS idx_shared_trips_shared_with_user_id ON public.shared_trips(shared_with_user_id);
CREATE INDEX IF NOT EXISTS idx_trip_planning_sessions_user_id ON public.trip_planning_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_trip_planning_sessions_trip_id ON public.trip_planning_sessions(trip_id);

