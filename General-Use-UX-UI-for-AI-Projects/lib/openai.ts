// OpenAI client setup

import OpenAI from 'openai';
import { LocationWithTags, Trip } from './db-types';

if (!process.env.OPENAI_API_KEY) {
  console.warn('OPENAI_API_KEY is not set. Trip planning features will not work.');
}

export const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    })
  : null;

export interface TripPlanningContext {
  userLocations: LocationWithTags[];
  trip?: Trip;
  conversationHistory: Array<{
    role: 'user' | 'assistant' | 'system';
    content: string;
  }>;
}

export async function generateTripPlan(
  userMessage: string,
  context: TripPlanningContext
): Promise<{
  response: string;
  suggestedLocations: Array<{
    name: string;
    address: string;
    place_id?: string;
    reason: string;
    day?: number;
    time_slot?: string;
  }>;
}> {
  if (!openai) {
    throw new Error('OpenAI API key is not configured');
  }

  const systemPrompt = `You are a helpful trip planning assistant. Your job is to help users plan trips by:
1. Understanding their trip requirements (city, dates, interests, activities)
2. Suggesting locations from their saved locations when relevant
3. Suggesting new locations from Google Places API when needed
4. Creating day-by-day itineraries

When suggesting locations, provide:
- Name
- Address (or description if it's a new place)
- Reason why it fits their trip
- Suggested day and time slot if applicable

Format your location suggestions clearly so they can be parsed.`;

  const userLocationsContext = context.userLocations.length > 0
    ? `\n\nUser's saved locations:\n${context.userLocations
        .map(
          (loc) =>
            `- ${loc.name} (${loc.address})${loc.city ? `, ${loc.city}` : ''}${loc.tags.length > 0 ? ` [${loc.tags.map((t) => t.name).join(', ')}]` : ''}`
        )
        .join('\n')}`
    : '';

  const tripContext = context.trip
    ? `\n\nCurrent trip: ${context.trip.name} in ${context.trip.city}${context.trip.start_date && context.trip.end_date ? ` (${context.trip.start_date} to ${context.trip.end_date})` : ''}`
    : '';

  const messages = [
    { role: 'system' as const, content: systemPrompt },
    ...context.conversationHistory,
    { role: 'user' as const, content: userMessage + userLocationsContext + tripContext },
  ];

  const completion = await openai.chat.completions.create({
    model: 'gpt-4',
    messages,
    temperature: 0.7,
  });

  const response = completion.choices[0]?.message?.content || '';

  // Try to extract structured location suggestions from the response
  // This is a simple parser - in production, you might want to use function calling
  const suggestedLocations: Array<{
    name: string;
    address: string;
    place_id?: string;
    reason: string;
    day?: number;
    time_slot?: string;
  }> = [];

  // Simple pattern matching for location suggestions
  // Look for patterns like "Location Name - Address - Reason"
  const locationPattern = /(?:^|\n)[\d.]*\s*([^-]+)\s*-\s*([^-]+)\s*-\s*([^\n]+)/g;
  let match;
  while ((match = locationPattern.exec(response)) !== null) {
    suggestedLocations.push({
      name: match[1].trim(),
      address: match[2].trim(),
      reason: match[3].trim(),
    });
  }

  return {
    response,
    suggestedLocations,
  };
}

