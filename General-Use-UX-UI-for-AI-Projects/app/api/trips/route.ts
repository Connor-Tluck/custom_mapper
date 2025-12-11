import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get user's own trips and trips shared with them
    const { data: trips, error } = await supabase
      .from("trips")
      .select(`
        *,
        trip_days (
          *,
          trip_day_locations (
            location:locations (
              *,
              location_tags (
                tag:tags (*)
              )
            ),
            order_index,
            time_slot,
            notes
          )
        )
      `)
      .or(`user_id.eq.${user.id},id.in.(
        SELECT trip_id FROM shared_trips WHERE shared_with_user_id = '${user.id}'
      )`)
      .order("created_at", { ascending: false });

    if (error) {
      throw error;
    }

    // Transform trips with days
    const tripsWithDays = (trips || []).map((trip: any) => ({
      ...trip,
      days: (trip.trip_days || [])
        .sort((a: any, b: any) => a.day_number - b.day_number)
        .map((day: any) => ({
          ...day,
          locations: (day.trip_day_locations || [])
            .sort((a: any, b: any) => a.order_index - b.order_index)
            .map((tdl: any) => ({
              ...tdl.location,
              tags: (tdl.location?.location_tags || []).map((lt: any) => lt.tag).filter(Boolean),
              time_slot: tdl.time_slot,
              notes: tdl.notes,
            })),
        })),
    }));

    return NextResponse.json({ trips: tripsWithDays });
  } catch (error: any) {
    console.error("Error fetching trips:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch trips" },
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
    const { name, city, start_date, end_date, description } = body;

    if (!name || !city) {
      return NextResponse.json(
        { error: "Trip name and city are required" },
        { status: 400 }
      );
    }

    const { data: trip, error } = await supabase
      .from("trips")
      .insert({
        user_id: user.id,
        name,
        city,
        start_date: start_date || null,
        end_date: end_date || null,
        description: description || null,
        status: "draft",
      })
      .select()
      .single();

    if (error) {
      throw error;
    }

    return NextResponse.json({ trip }, { status: 201 });
  } catch (error: any) {
    console.error("Error creating trip:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create trip" },
      { status: 500 }
    );
  }
}

