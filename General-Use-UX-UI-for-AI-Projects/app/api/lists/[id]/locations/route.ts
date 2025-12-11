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

    // Check access
    const { data: list } = await supabase
      .from("lists")
      .select("user_id, shared_lists!shared_lists_list_id_fkey(shared_with_user_id, permission)")
      .eq("id", params.id)
      .single();

    if (!list) {
      return NextResponse.json({ error: "List not found" }, { status: 404 });
    }

    const isOwner = list.user_id === user.id;
    const shared = list.shared_lists?.find((s: any) => s.shared_with_user_id === user.id);
    const canEdit = isOwner || shared?.permission === "edit";

    if (!canEdit) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    const body = await request.json();
    const { locationId } = body;

    if (!locationId) {
      return NextResponse.json(
        { error: "Location ID is required" },
        { status: 400 }
      );
    }

    // Get current max order_index
    const { data: existing } = await supabase
      .from("list_locations")
      .select("order_index")
      .eq("list_id", params.id)
      .order("order_index", { ascending: false })
      .limit(1)
      .single();

    const orderIndex = existing?.order_index !== undefined ? existing.order_index + 1 : 0;

    const { data, error } = await supabase
      .from("list_locations")
      .insert({
        list_id: params.id,
        location_id: locationId,
        order_index: orderIndex,
      })
      .select()
      .single();

    if (error) {
      throw error;
    }

    return NextResponse.json({ success: true, data }, { status: 201 });
  } catch (error: any) {
    console.error("Error adding location to list:", error);
    return NextResponse.json(
      { error: error.message || "Failed to add location" },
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

    const searchParams = request.nextUrl.searchParams;
    const locationId = searchParams.get("location_id");

    if (!locationId) {
      return NextResponse.json(
        { error: "Location ID is required" },
        { status: 400 }
      );
    }

    // Check access
    const { data: list } = await supabase
      .from("lists")
      .select("user_id, shared_lists!shared_lists_list_id_fkey(shared_with_user_id, permission)")
      .eq("id", params.id)
      .single();

    if (!list) {
      return NextResponse.json({ error: "List not found" }, { status: 404 });
    }

    const isOwner = list.user_id === user.id;
    const shared = list.shared_lists?.find((s: any) => s.shared_with_user_id === user.id);
    const canEdit = isOwner || shared?.permission === "edit";

    if (!canEdit) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    const { error } = await supabase
      .from("list_locations")
      .delete()
      .eq("list_id", params.id)
      .eq("location_id", locationId);

    if (error) {
      throw error;
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error removing location from list:", error);
    return NextResponse.json(
      { error: error.message || "Failed to remove location" },
      { status: 500 }
    );
  }
}

