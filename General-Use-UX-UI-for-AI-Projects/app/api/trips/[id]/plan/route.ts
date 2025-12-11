import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateTripPlan, TripPlanningContext } from "@/lib/openai";
import { LocationWithTags, Trip } from "@/lib/db-types";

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

    const body = await request.json();
    const { message, conversationHistory } = body;

    if (!message) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    // Fetch user's locations
    const { data: locationsData } = await supabase
      .from("locations")
      .select(`
        *,
        location_tags (
          tag:tags (*)
        )
      `)
      .eq("user_id", user.id);

    const userLocations: LocationWithTags[] = (locationsData || []).map((loc: any) => ({
      ...loc,
      tags: (loc.location_tags || []).map((lt: any) => lt.tag).filter(Boolean),
    }));

    // Fetch trip if provided
    let trip: Trip | undefined;
    if (params.id && params.id !== "new") {
      const { data: tripData } = await supabase
        .from("trips")
        .select("*")
        .eq("id", params.id)
        .eq("user_id", user.id)
        .single();

      if (tripData) {
        trip = tripData as Trip;
      }
    }

    // Get or create planning session
    let sessionId: string | null = null;
    if (params.id && params.id !== "new") {
      const { data: session } = await supabase
        .from("trip_planning_sessions")
        .select("id, messages")
        .eq("trip_id", params.id)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .single();

      if (session) {
        sessionId = session.id;
      }
    }

    const context: TripPlanningContext = {
      userLocations,
      trip,
      conversationHistory: conversationHistory || (sessionId ? [] : []),
    };

    // Generate trip plan
    const planResult = await generateTripPlan(message, context);

    // Update or create session
    const updatedMessages = [
      ...(conversationHistory || []),
      { role: "user" as const, content: message },
      { role: "assistant" as const, content: planResult.response },
    ];

    if (sessionId) {
      await supabase
        .from("trip_planning_sessions")
        .update({ messages: updatedMessages })
        .eq("id", sessionId);
    } else if (params.id && params.id !== "new") {
      await supabase.from("trip_planning_sessions").insert({
        user_id: user.id,
        trip_id: params.id,
        messages: updatedMessages,
      });
    }

    return NextResponse.json({
      response: planResult.response,
      suggestedLocations: planResult.suggestedLocations,
    });
  } catch (error: any) {
    console.error("Error planning trip:", error);
    return NextResponse.json(
      { error: error.message || "Failed to plan trip" },
      { status: 500 }
    );
  }
}

