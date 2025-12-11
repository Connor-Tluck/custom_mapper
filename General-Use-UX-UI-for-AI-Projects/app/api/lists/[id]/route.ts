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

    // Check if user owns the list or has access via sharing
    const { data: list, error } = await supabase
      .from("lists")
      .select(`
        *,
        list_locations (
          location:locations (
            *,
            location_tags (
              tag:tags (*)
            )
          ),
          order_index
        ),
        shared_lists!shared_lists_list_id_fkey (
          shared_with_user_id,
          permission
        )
      `)
      .eq("id", params.id)
      .single();

    if (error) {
      throw error;
    }

    // Check access
    const isOwner = list.user_id === user.id;
    const isShared = list.shared_lists?.some(
      (s: any) => s.shared_with_user_id === user.id
    );

    if (!isOwner && !isShared && !list.is_public) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    const result = {
      ...list,
      locations: (list.list_locations || [])
        .sort((a: any, b: any) => a.order_index - b.order_index)
        .map((ll: any) => ({
          ...ll.location,
          tags: (ll.location?.location_tags || []).map((lt: any) => lt.tag).filter(Boolean),
        })),
      location_count: list.list_locations?.length || 0,
    };

    return NextResponse.json({ list: result });
  } catch (error: any) {
    console.error("Error fetching list:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch list" },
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
    const { data: existingList } = await supabase
      .from("lists")
      .select("user_id")
      .eq("id", params.id)
      .single();

    if (!existingList || existingList.user_id !== user.id) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    const body = await request.json();
    const { name, description, is_public, locationIds } = body;

    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (is_public !== undefined) updateData.is_public = is_public;

    const { data: list, error: updateError } = await supabase
      .from("lists")
      .update(updateData)
      .eq("id", params.id)
      .select()
      .single();

    if (updateError) {
      throw updateError;
    }

    // Update locations if provided
    if (locationIds !== undefined) {
      // Remove existing locations
      await supabase.from("list_locations").delete().eq("list_id", params.id);

      // Add new locations
      if (locationIds.length > 0) {
        await supabase.from("list_locations").insert(
          locationIds.map((locationId: string, index: number) => ({
            list_id: params.id,
            location_id: locationId,
            order_index: index,
          }))
        );
      }
    }

    // Fetch updated list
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
      .eq("id", params.id)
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

    return NextResponse.json({ list: result });
  } catch (error: any) {
    console.error("Error updating list:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update list" },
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
    const { data: existingList } = await supabase
      .from("lists")
      .select("user_id")
      .eq("id", params.id)
      .single();

    if (!existingList || existingList.user_id !== user.id) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    const { error } = await supabase.from("lists").delete().eq("id", params.id);

    if (error) {
      throw error;
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error deleting list:", error);
    return NextResponse.json(
      { error: error.message || "Failed to delete list" },
      { status: 500 }
    );
  }
}

