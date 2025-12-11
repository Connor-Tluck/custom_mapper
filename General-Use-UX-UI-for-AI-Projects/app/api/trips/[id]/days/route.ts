import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check ownership
    const { data: trip } = await supabase
      .from("trips")
      .select("user_id")
      .eq("id", params.id)
      .single();

    if (!trip || trip.user_id !== user.id) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    const body = await request.json();
    const { days } = body; // Array of { day_number, date, title, description, locations: [{ location_id, order_index, time_slot, notes }] }

    if (!Array.isArray(days)) {
      return NextResponse.json(
        { error: "Days array is required" },
        { status: 400 }
      );
    }

    // Delete existing days
    await supabase.from("trip_days").delete().eq("trip_id", params.id);

    // Create new days
    for (const day of days) {
      const { data: tripDay, error: dayError } = await supabase
        .from("trip_days")
        .insert({
          trip_id: params.id,
          day_number: day.day_number,
          date: day.date || null,
          title: day.title || null,
          description: day.description || null,
        })
        .select()
        .single();

      if (dayError) {
        throw dayError;
      }

      // Add locations to day
      if (day.locations && day.locations.length > 0) {
        await supabase.from("trip_day_locations").insert(
          day.locations.map((loc: any) => ({
            trip_day_id: tripDay.id,
            location_id: loc.location_id,
            order_index: loc.order_index || 0,
            time_slot: loc.time_slot || null,
            notes: loc.notes || null,
          }))
        );
      }
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error saving trip days:", error);
    return NextResponse.json(
      { error: error.message || "Failed to save trip days" },
      { status: 500 }
    );
  }
}

