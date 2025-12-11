import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get user's own lists and lists shared with them
    const { data: lists, error } = await supabase
      .from("lists")
      .select(`
        *,
        list_locations (
          location_id
        ),
        shared_lists!shared_lists_list_id_fkey (
          shared_with_user_id,
          permission
        )
      `)
      .or(`user_id.eq.${user.id},id.in.(
        SELECT list_id FROM shared_lists WHERE shared_with_user_id = '${user.id}'
      )`)
      .order("created_at", { ascending: false });

    if (error) {
      throw error;
    }

    // Transform to include location count
    const listsWithCounts = (lists || []).map((list: any) => ({
      ...list,
      location_count: list.list_locations?.length || 0,
      is_shared: list.user_id !== user.id,
      shared_permission: list.shared_lists?.[0]?.permission || null,
    }));

    return NextResponse.json({ lists: listsWithCounts });
  } catch (error: any) {
    console.error("Error fetching lists:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch lists" },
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
    const { name, description, is_public, locationIds } = body;

    if (!name) {
      return NextResponse.json(
        { error: "List name is required" },
        { status: 400 }
      );
    }

    const { data: list, error: insertError } = await supabase
      .from("lists")
      .insert({
        user_id: user.id,
        name,
        description: description || null,
        is_public: is_public || false,
      })
      .select()
      .single();

    if (insertError) {
      throw insertError;
    }

    // Add locations if provided
    if (locationIds && locationIds.length > 0) {
      await supabase.from("list_locations").insert(
        locationIds.map((locationId: string, index: number) => ({
          list_id: list.id,
          location_id: locationId,
          order_index: index,
        }))
      );
    }

    // Fetch list with locations
    const { data: listWithLocations, error: fetchError } = await supabase
      .from("lists")
      .select(`
        *,
        list_locations (
          location:locations (
            *,
            location_tags (
              tag:tags (*)
            )
          )
        )
      `)
      .eq("id", list.id)
      .single();

    if (fetchError) {
      throw fetchError;
    }

    const result = {
      ...listWithLocations,
      locations: (listWithLocations.list_locations || []).map((ll: any) => ({
        ...ll.location,
        tags: (ll.location?.location_tags || []).map((lt: any) => lt.tag).filter(Boolean),
      })),
      location_count: listWithLocations.list_locations?.length || 0,
    };

    return NextResponse.json({ list: result }, { status: 201 });
  } catch (error: any) {
    console.error("Error creating list:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create list" },
      { status: 500 }
    );
  }
}

