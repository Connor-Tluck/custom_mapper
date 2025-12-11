import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { geocodeAddress } from "@/lib/google-maps";
import { GooglePlace } from "@/lib/db-types";

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const city = searchParams.get("city");
    const tagIds = searchParams.get("tag_ids")?.split(",").filter(Boolean);

    let query = supabase
      .from("locations")
      .select(`
        *,
        location_tags (
          tag:tags (*)
        )
      `)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (city) {
      query = query.eq("city", city);
    }

    const { data: locations, error } = await query;

    if (error) {
      throw error;
    }

    // Transform the data to match LocationWithTags type
    const locationsWithTags = (locations || []).map((loc: any) => ({
      ...loc,
      tags: (loc.location_tags || []).map((lt: any) => lt.tag).filter(Boolean),
    }));

    // Filter by tags if specified
    let filteredLocations = locationsWithTags;
    if (tagIds && tagIds.length > 0) {
      filteredLocations = locationsWithTags.filter((loc: any) =>
        loc.tags.some((tag: any) => tagIds.includes(tag.id))
      );
    }

    return NextResponse.json({ locations: filteredLocations });
  } catch (error: any) {
    console.error("Error fetching locations:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch locations" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { place, tagIds, notes, description } = body as {
      place: GooglePlace;
      tagIds?: string[];
      notes?: string;
      description?: string;
    };

    if (!place || !place.place_id) {
      return NextResponse.json(
        { error: "Place information is required" },
        { status: 400 }
      );
    }

    // Geocode to get city and country
    const geocodeResult = await geocodeAddress(place.formatted_address);

    const locationData = {
      user_id: user.id,
      name: place.name,
      address: place.formatted_address,
      place_id: place.place_id,
      latitude: place.geometry.location.lat,
      longitude: place.geometry.location.lng,
      city: geocodeResult?.city || null,
      country: geocodeResult?.country || null,
      description: description || null,
      notes: notes || null,
    };

    const { data: location, error: insertError } = await supabase
      .from("locations")
      .insert(locationData)
      .select()
      .single();

    if (insertError) {
      // If location already exists, update it instead
      if (insertError.code === "23505") {
        const { data: existingLocation, error: updateError } = await supabase
          .from("locations")
          .update(locationData)
          .eq("user_id", user.id)
          .eq("place_id", place.place_id)
          .select()
          .single();

        if (updateError) {
          throw updateError;
        }

        // Update tags
        if (tagIds && tagIds.length > 0) {
          await updateLocationTags(supabase, existingLocation.id, tagIds);
        }

        return NextResponse.json({ location: existingLocation });
      }
      throw insertError;
    }

    // Add tags if provided
    if (tagIds && tagIds.length > 0) {
      await updateLocationTags(supabase, location.id, tagIds);
    }

    // Fetch location with tags
    const { data: locationWithTags, error: fetchError } = await supabase
      .from("locations")
      .select(`
        *,
        location_tags (
          tag:tags (*)
        )
      `)
      .eq("id", location.id)
      .single();

    if (fetchError) {
      throw fetchError;
    }

    const result = {
      ...locationWithTags,
      tags: (locationWithTags.location_tags || []).map((lt: any) => lt.tag).filter(Boolean),
    };

    return NextResponse.json({ location: result }, { status: 201 });
  } catch (error: any) {
    console.error("Error creating location:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create location" },
      { status: 500 }
    );
  }
}

async function updateLocationTags(
  supabase: any,
  locationId: string,
  tagIds: string[]
) {
  // Remove existing tags
  await supabase
    .from("location_tags")
    .delete()
    .eq("location_id", locationId);

  // Add new tags
  if (tagIds.length > 0) {
    await supabase.from("location_tags").insert(
      tagIds.map((tagId) => ({
        location_id: locationId,
        tag_id: tagId,
      }))
    );
  }
}

