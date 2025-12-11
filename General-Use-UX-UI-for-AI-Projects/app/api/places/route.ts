import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get("q");
    const city = searchParams.get("city");
    const type = searchParams.get("type");

    if (!query) {
      return NextResponse.json(
        { error: "Query parameter 'q' is required" },
        { status: 400 }
      );
    }

    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Google Maps API key is not configured" },
        { status: 500 }
      );
    }

    // Build search query
    let searchQuery = query;
    if (city) {
      searchQuery = `${query} in ${city}`;
    }

    const url = new URL("https://maps.googleapis.com/maps/api/place/textsearch/json");
    url.searchParams.set("query", searchQuery);
    url.searchParams.set("key", apiKey);
    if (type) {
      url.searchParams.set("type", type);
    }

    const response = await fetch(url.toString());
    const data = await response.json();

    if (data.status !== "OK") {
      return NextResponse.json(
        { error: data.error_message || "Failed to search places" },
        { status: 400 }
      );
    }

    const places = data.results.map((place: any) => ({
      place_id: place.place_id,
      name: place.name,
      formatted_address: place.formatted_address,
      geometry: {
        location: {
          lat: place.geometry.location.lat,
          lng: place.geometry.location.lng,
        },
      },
      types: place.types,
      rating: place.rating,
      photos: place.photos?.map((photo: any) => ({
        photo_reference: photo.photo_reference,
      })),
    }));

    return NextResponse.json({ places });
  } catch (error: any) {
    console.error("Error searching places:", error);
    return NextResponse.json(
      { error: error.message || "Failed to search places" },
      { status: 500 }
    );
  }
}

