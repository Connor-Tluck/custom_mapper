// Google Maps utilities

export const GOOGLE_MAPS_LIBRARIES: ("places" | "geometry" | "drawing" | "visualization")[] = [
  "places",
  "geometry",
];

export function extractCityFromAddress(address: string): string | null {
  // Try to extract city from address string
  // Common patterns: "City, State" or "City, Country" or "City, State, Country"
  const parts = address.split(',').map(p => p.trim());
  
  if (parts.length >= 2) {
    // Usually city is the second-to-last or third-to-last part
    // For "123 Street, City, State" -> City is index 1
    // For "123 Street, City, State, Country" -> City is still index 1
    return parts[parts.length - 2] || parts[parts.length - 3] || null;
  }
  
  return null;
}

export function extractCountryFromAddress(address: string): string | null {
  const parts = address.split(',').map(p => p.trim());
  return parts[parts.length - 1] || null;
}

export async function geocodeAddress(address: string): Promise<{
  city: string | null;
  country: string | null;
  lat: number;
  lng: number;
} | null> {
  if (!process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY) {
    return null;
  }

  try {
    const response = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}`
    );
    
    const data = await response.json();
    
    if (data.status === 'OK' && data.results.length > 0) {
      const result = data.results[0];
      const location = result.geometry.location;
      
      // Extract city and country from address components
      let city: string | null = null;
      let country: string | null = null;
      
      for (const component of result.address_components) {
        if (component.types.includes('locality') || component.types.includes('administrative_area_level_1')) {
          city = component.long_name;
        }
        if (component.types.includes('country')) {
          country = component.long_name;
        }
      }
      
      return {
        city: city || extractCityFromAddress(result.formatted_address),
        country: country || extractCountryFromAddress(result.formatted_address),
        lat: location.lat,
        lng: location.lng,
      };
    }
    
    return null;
  } catch (error) {
    console.error('Geocoding error:', error);
    return null;
  }
}

