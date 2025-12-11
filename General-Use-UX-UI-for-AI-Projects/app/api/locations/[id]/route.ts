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

    const { data: location, error } = await supabase
      .from("locations")
      .select(`
        *,
        location_tags (
          tag:tags (*)
        )
      `)
      .eq("id", params.id)
      .eq("user_id", user.id)
      .single();

    if (error) {
      throw error;
    }

    if (!location) {
      return NextResponse.json({ error: "Location not found" }, { status: 404 });
    }

    const result = {
      ...location,
      tags: (location.location_tags || []).map((lt: any) => lt.tag).filter(Boolean),
    };

    return NextResponse.json({ location: result });
  } catch (error: any) {
    console.error("Error fetching location:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch location" },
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

    const body = await request.json();
    const { tagIds, notes, description, ...updateData } = body;

    // Update location
    const { data: location, error: updateError } = await supabase
      .from("locations")
      .update(updateData)
      .eq("id", params.id)
      .eq("user_id", user.id)
      .select()
      .single();

    if (updateError) {
      throw updateError;
    }

    // Update tags if provided
    if (tagIds !== undefined) {
      // Remove existing tags
      await supabase
        .from("location_tags")
        .delete()
        .eq("location_id", params.id);

      // Add new tags
      if (tagIds.length > 0) {
        await supabase.from("location_tags").insert(
          tagIds.map((tagId: string) => ({
            location_id: params.id,
            tag_id: tagId,
          }))
        );
      }
    }

    // Fetch updated location with tags
    const { data: locationWithTags, error: fetchError } = await supabase
      .from("locations")
      .select(`
        *,
        location_tags (
          tag:tags (*)
        )
      `)
      .eq("id", params.id)
      .single();

    if (fetchError) {
      throw fetchError;
    }

    const result = {
      ...locationWithTags,
      tags: (locationWithTags.location_tags || []).map((lt: any) => lt.tag).filter(Boolean),
    };

    return NextResponse.json({ location: result });
  } catch (error: any) {
    console.error("Error updating location:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update location" },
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

    const { error } = await supabase
      .from("locations")
      .delete()
      .eq("id", params.id)
      .eq("user_id", user.id);

    if (error) {
      throw error;
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error deleting location:", error);
    return NextResponse.json(
      { error: error.message || "Failed to delete location" },
      { status: 500 }
    );
  }
}

