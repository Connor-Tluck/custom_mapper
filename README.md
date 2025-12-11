# Custom Location Mapper

A comprehensive location management and AI-powered trip planning application built with Next.js, Supabase, Google Maps, and OpenAI.

## Features

- **Location Management**: Save locations with tags, city, notes, and descriptions
- **Smart Lists**: Organize locations into shareable lists
- **Tagging System**: Default categories (bars, restaurants, museums, etc.) + custom tags
- **City Filtering**: Filter locations and lists by city
- **AI Trip Planning**: Chat-based trip planning with OpenAI GPT-4
- **Day-by-Day Itineraries**: Structured trip planning with daily breakdowns
- **Sharing & Collaboration**: Share lists and trips with other users
- **Google Maps Integration**: Full map functionality with Places API

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Authentication, Real-time)
- **Maps**: Google Maps Platform (Maps JavaScript API, Places API, Geocoding API)
- **AI**: OpenAI API (GPT-4) for trip planning

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Supabase account
- Google Maps API key
- OpenAI API key

### Installation

1. Clone the repository:
```bash
git clone https://github.com/Connor-Tluck/custom_mapper.git
cd custom_mapper
```

2. Navigate to the project directory:
```bash
cd General-Use-UX-UI-for-AI-Projects
```

3. Install dependencies:
```bash
npm install
```

4. Set up environment variables:
```bash
cp env.template .env.local
```

Edit `.env.local` and add your credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
OPENAI_API_KEY=your_openai_api_key
```

5. Set up the database:
   - Go to your Supabase project dashboard
   - Navigate to SQL Editor
   - Copy and paste the contents of `supabase/schema.sql`
   - Run the SQL to create all tables and policies

6. Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
General-Use-UX-UI-for-AI-Projects/
├── app/
│   ├── (auth)/          # Authentication pages
│   ├── (main)/           # Main application pages
│   │   ├── map/          # Map view page
│   │   └── trips/        # Trip planning pages
│   └── api/              # API routes
│       ├── locations/    # Location CRUD
│       ├── lists/        # List management
│       ├── trips/        # Trip management
│       ├── tags/         # Tag management
│       └── places/       # Google Places search
├── components/
│   ├── map/              # Map components
│   ├── locations/        # Location components
│   ├── lists/            # List components
│   ├── trips/            # Trip components
│   ├── tags/             # Tag components
│   └── filters/          # Filter components
├── lib/
│   ├── supabase/         # Supabase clients
│   ├── google-maps.ts    # Google Maps utilities
│   ├── openai.ts         # OpenAI integration
│   └── db-types.ts       # TypeScript types
└── supabase/
    └── schema.sql        # Database schema
```

## Usage

### Adding Locations

1. Go to the Map page (`/map`)
2. Use the search bar to find a place
3. Click on a search result to add it
4. Add tags, description, and notes
5. Save the location

### Creating Lists

1. Click "New List" in the sidebar
2. Add locations to your list
3. Share lists with other users

### Planning Trips

1. Go to the Trips page (`/trips`)
2. Create a new trip
3. Chat with the AI assistant to plan your itinerary
4. Review and approve suggested locations
5. View your trip with day-by-day breakdown

## API Routes

- `GET/POST /api/locations` - Manage locations
- `GET/POST /api/lists` - Manage lists
- `GET/POST /api/trips` - Manage trips
- `POST /api/trips/[id]/plan` - AI trip planning
- `POST /api/lists/[id]/share` - Share lists
- `POST /api/trips/[id]/share` - Share trips

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

