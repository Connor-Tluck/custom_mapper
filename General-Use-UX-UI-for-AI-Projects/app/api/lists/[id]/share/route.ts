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
    const { data: list } = await supabase
      .from("lists")
      .select("user_id")
      .eq("id", params.id)
      .single();

    if (!list || list.user_id !== user.id) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    const body = await request.json();
    const { email, permission = "view" } = body;

    if (!email) {
      return NextResponse.json(
        { error: "Email is required" },
        { status: 400 }
      );
    }

    // Find user by email in profiles
    const { data: profile } = await supabase
      .from("profiles")
      .select("id")
      .eq("email", email)
      .single();

    if (!profile) {
      return NextResponse.json(
        { error: "User not found. They need to sign up first." },
        { status: 404 }
      );
    }

    const { error: shareError } = await supabase.from("shared_lists").insert({
      list_id: params.id,
      shared_with_user_id: profile.id,
      permission,
    });

    if (shareError) {
      // If already shared, update permission
      if (shareError.code === "23505") {
        const { error: updateError } = await supabase
          .from("shared_lists")
          .update({ permission })
          .eq("list_id", params.id)
          .eq("shared_with_user_id", sharedUser.user.id);

        if (updateError) {
          throw updateError;
        }
        return NextResponse.json({ success: true });
      }
      throw shareError;
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error sharing list:", error);
    return NextResponse.json(
      { error: error.message || "Failed to share list" },
      { status: 500 }
    );
  }
}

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

    // Check access
    const { data: list } = await supabase
      .from("lists")
      .select("user_id")
      .eq("id", params.id)
      .single();

    if (!list || list.user_id !== user.id) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    const { data: shared, error } = await supabase
      .from("shared_lists")
      .select(`
        *,
        user:profiles!shared_lists_shared_with_user_id_fkey (
          email,
          full_name
        )
      `)
      .eq("list_id", params.id);

    if (error) {
      throw error;
    }

    return NextResponse.json({ shared: shared || [] });
  } catch (error: any) {
    console.error("Error fetching shared users:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch shared users" },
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
    const sharedWithUserId = searchParams.get("user_id");

    if (!sharedWithUserId) {
      return NextResponse.json(
        { error: "User ID is required" },
        { status: 400 }
      );
    }

    // Check ownership
    const { data: list } = await supabase
      .from("lists")
      .select("user_id")
      .eq("id", params.id)
      .single();

    if (!list || list.user_id !== user.id) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    const { error } = await supabase
      .from("shared_lists")
      .delete()
      .eq("list_id", params.id)
      .eq("shared_with_user_id", sharedWithUserId);

    if (error) {
      throw error;
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error unsharing list:", error);
    return NextResponse.json(
      { error: error.message || "Failed to unshare list" },
      { status: 500 }
    );
  }
}

