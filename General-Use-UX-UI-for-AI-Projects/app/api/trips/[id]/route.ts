import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: trip, error } = await supabase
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
      .eq("id", params.id)
      .single();

    if (error) {
      throw error;
    }

    // Check access
    const isOwner = trip.user_id === user.id;
    const { data: shared } = await supabase
      .from("shared_trips")
      .select("permission")
      .eq("trip_id", params.id)
      .eq("shared_with_user_id", user.id)
      .single();

    if (!isOwner && !shared) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    const result = {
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
    };

    return NextResponse.json({ trip: result });
  } catch (error: any) {
    console.error("Error fetching trip:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch trip" },
      { status: 500 }
    );
  }
}

export async function PUT(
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
    const { data: existingTrip } = await supabase
      .from("trips")
      .select("user_id")
      .eq("id", params.id)
      .single();

    if (!existingTrip || existingTrip.user_id !== user.id) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    const body = await request.json();
    const { name, city, start_date, end_date, description, status } = body;

    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (city !== undefined) updateData.city = city;
    if (start_date !== undefined) updateData.start_date = start_date;
    if (end_date !== undefined) updateData.end_date = end_date;
    if (description !== undefined) updateData.description = description;
    if (status !== undefined) updateData.status = status;

    const { data: trip, error } = await supabase
      .from("trips")
      .update(updateData)
      .eq("id", params.id)
      .select()
      .single();

    if (error) {
      throw error;
    }

    return NextResponse.json({ trip });
  } catch (error: any) {
    console.error("Error updating trip:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update trip" },
      { status: 500 }
    );
  }
}

export async function DELETE(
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
    const { data: existingTrip } = await supabase
      .from("trips")
      .select("user_id")
      .eq("id", params.id)
      .single();

    if (!existingTrip || existingTrip.user_id !== user.id) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    const { error } = await supabase.from("trips").delete().eq("id", params.id);

    if (error) {
      throw error;
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error deleting trip:", error);
    return NextResponse.json(
      { error: error.message || "Failed to delete trip" },
      { status: 500 }
    );
  }
}

