import OpenAI from 'openai';
import { v4 as uuidv4 } from 'uuid';
import {
  DailyRoutine,
  IndoorTip,
  Recommendation,
  SustainableAlternative,
  TravelOption,
} from '../types';
import {
  aiRecommendationListSchema,
  aiRoutineResponseSchema,
  aiTravelResponseSchema,
  ValidatedAirQuality,
  ValidatedPreferences,
} from '../utils/validation';
import {
  buildFallbackChatResponse,
  buildFallbackRecommendations,
  buildFallbackRoutine,
  buildFallbackTravelOptions,
  buildIndoorTips,
  buildSustainableAlternatives,
} from './aiFallbacks';

function getOpenAIClient(): OpenAI | null {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey || apiKey === 'your_openai_api_key_here') {
    return null;
  }
  return new OpenAI({ apiKey });
}

/**
 * Generates conversational environmental guidance tailored to user context and live AQI.
 */
export async function chatWithAI(
  message: string,
  context?: { preferences?: ValidatedPreferences; airQuality?: ValidatedAirQuality }
): Promise<{ reply: string; isAiGenerated: boolean; usedFallback: boolean }> {
  const client = getOpenAIClient();
  const prefs = context?.preferences;
  const aq = context?.airQuality;

  if (!client) {
    return {
      reply: buildFallbackChatResponse(message, prefs, aq),
      isAiGenerated: true,
      usedFallback: true,
    };
  }

  try {
    const systemPrompt = `You are AirWise AI, an environmental intelligence assistant helping families and communities navigate urban air pollution and winter smog.

Context:
- City: ${aq?.city || prefs?.city || 'Unknown'}
- Current AQI: ${aq?.aqi ?? 'Unknown'} (${aq?.category || 'Unknown'})
- Data Source Type: ${aq?.isSimulated ? 'Sample demonstration data (not live)' : 'Environmental monitoring data'}
- Pollutants: PM2.5=${aq?.pollutants?.pm25 ?? 'N/A'} µg/m³, PM10=${aq?.pollutants?.pm10 ?? 'N/A'} µg/m³
- Household Size: ${prefs?.householdSize ?? 'Unknown'}, Commute: ${prefs?.commuteType ?? 'Unknown'}, Lifestyle: ${prefs?.lifestyle ?? 'Unknown'}
- Indoor Concerns: ${(prefs?.indoorConcerns || []).join(', ') || 'None specified'}

Strict Rules:
1. Clearly explain HOW each recommended action reduces pollution exposure or emissions.
2. Give practical, actionable steps and appropriate safety precautions.
3. NEVER diagnose medical conditions or guarantee protection from pollution.
4. Recommend following local public health advisories and seeking medical help for serious or persistent symptoms.
5. Do not make unsupported quantitative claims about emission reductions.
6. Do not claim houseplants alone can meaningfully purify an entire room.`;

    const completion = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: message },
      ],
      temperature: 0.5,
      max_tokens: 650,
    });

    const reply = completion.choices[0]?.message?.content?.trim();
    if (!reply) throw new Error('Empty completion');

    return { reply, isAiGenerated: true, usedFallback: false };
  } catch (err) {
    console.warn('[OpenAI Chat] Falling back:', (err as Error).message);
    return {
      reply: buildFallbackChatResponse(message, prefs, aq),
      isAiGenerated: true,
      usedFallback: true,
    };
  }
}

/**
 * Generates Zod-validated structured daily recommendations.
 */
export async function generateRecommendations(
  preferences: ValidatedPreferences,
  airQuality?: ValidatedAirQuality
): Promise<{ recommendations: Recommendation[]; usedFallback: boolean }> {
  const client = getOpenAIClient();
  if (!client) {
    return {
      recommendations: buildFallbackRecommendations(preferences, airQuality),
      usedFallback: true,
    };
  }

  try {
    const prompt = `Generate 6 structured, personalized environmental & air-quality recommendations as a JSON object with key "recommendations" containing an array of items.
Each item MUST have: title, category (transport|indoor|outdoor|energy|health|community), priority (high|medium|low), action, reason, impact, timeOfDay, icon.

Context:
- City: ${airQuality?.city || preferences.city || 'Urban city'}
- Current AQI: ${airQuality?.aqi ?? 140} (${airQuality?.category || 'Moderate'})
- Household size: ${preferences.householdSize ?? 2}
- Commute: ${preferences.commuteType ?? 'public-transport'}
- Lifestyle: ${preferences.lifestyle ?? 'moderate'}
- Indoor concerns: ${(preferences.indoorConcerns || []).join(', ') || 'dust, ventilation'}`;

    const completion = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: 'You output strictly valid JSON following the requested schema.' },
        { role: 'user', content: prompt },
      ],
      temperature: 0.4,
      max_tokens: 1100,
    });

    const raw = completion.choices[0]?.message?.content;
    if (!raw) throw new Error('Empty JSON response');
    const parsed = JSON.parse(raw) as { recommendations?: unknown };
    const validated = aiRecommendationListSchema.parse(parsed.recommendations ?? parsed);

    const recommendations: Recommendation[] = validated.map((item) => ({
      id: item.id || uuidv4(),
      title: item.title,
      category: item.category,
      priority: item.priority,
      action: item.action,
      reason: item.reason,
      impact: item.impact,
      timeOfDay: item.timeOfDay,
      icon: item.icon || 'sparkles',
    }));

    return { recommendations, usedFallback: false };
  } catch (err) {
    console.warn('[OpenAI Recommendations] Falling back:', (err as Error).message);
    return {
      recommendations: buildFallbackRecommendations(preferences, airQuality),
      usedFallback: true,
    };
  }
}

/**
 * Generates a Zod-validated morning/afternoon/evening pollution-aware schedule.
 */
export async function generateRoutine(
  preferences: ValidatedPreferences,
  airQuality?: ValidatedAirQuality,
  customFocus?: string
): Promise<{ routine: DailyRoutine; usedFallback: boolean }> {
  const client = getOpenAIClient();
  const aqi = airQuality?.aqi ?? 145;

  if (!client) {
    return {
      routine: buildFallbackRoutine(preferences, airQuality, customFocus),
      usedFallback: true,
    };
  }

  try {
    const prompt = `Create a personalized daily routine JSON object with keys: "morning", "afternoon", "evening" (each an array of 2 items).
Each item must have: time, activity, recommendation, aqiConsideration, icon (sun, train, wind, home, activity, moon).
Context: City=${airQuality?.city || preferences.city}, AQI=${aqi} (${airQuality?.category}), Household=${preferences.householdSize}, Commute=${preferences.commuteType}, Lifestyle=${preferences.lifestyle}, Focus=${customFocus || 'Family & work balance'}.`;

    const completion = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: 'Return valid JSON with morning, afternoon, and evening arrays.' },
        { role: 'user', content: prompt },
      ],
      temperature: 0.4,
      max_tokens: 900,
    });

    const raw = completion.choices[0]?.message?.content;
    if (!raw) throw new Error('Empty routine JSON');
    const validated = aiRoutineResponseSchema.parse(JSON.parse(raw));

    return {
      routine: {
        morning: validated.morning,
        afternoon: validated.afternoon,
        evening: validated.evening,
        generatedAt: new Date().toISOString(),
        basedOnAqi: aqi,
      },
      usedFallback: false,
    };
  } catch (err) {
    console.warn('[OpenAI Routine] Falling back:', (err as Error).message);
    return {
      routine: buildFallbackRoutine(preferences, airQuality, customFocus),
      usedFallback: true,
    };
  }
}

/**
 * Compares travel modes across emissions and pollution exposure with Zod validation.
 */
export async function generateTravelAdvice(
  from: string,
  to: string,
  _preferences: ValidatedPreferences,
  airQuality?: ValidatedAirQuality,
  travelTime?: string
): Promise<{ options: TravelOption[]; summary: string; usedFallback: boolean }> {
  const aqi = airQuality?.aqi ?? 145;
  const client = getOpenAIClient();

  if (!client) {
    return {
      ...buildFallbackTravelOptions(aqi, travelTime),
      usedFallback: true,
    };
  }

  try {
    const prompt = `Compare 5 travel modes for a trip from "${from}" to "${to}" (estimated time: "${travelTime || '25 min'}") at AQI ${aqi} (${airQuality?.category || 'Moderate'}).
Modes MUST be: Public Transport, Carpooling, Walking, Cycling, Private Vehicle.
CRITICAL RULE: Do NOT recommend Walking or Cycling during severe pollution (AQI > 150) just because emissions are zero — account for high inhalation exposure!
Return JSON: { "summary": string, "options": [{ "mode": string, "duration": string, "emissions": string, "exposure": string, "recommendation": string, "score": number (0-100), "icon": "train"|"users"|"footprints"|"bike"|"car", "isRecommended": boolean }] }`;

    const completion = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: 'Output strictly valid JSON comparing travel modes on emissions and pollution exposure.' },
        { role: 'user', content: prompt },
      ],
      temperature: 0.3,
      max_tokens: 950,
    });

    const raw = completion.choices[0]?.message?.content;
    if (!raw) throw new Error('Empty travel JSON');
    const validated = aiTravelResponseSchema.parse(JSON.parse(raw));

    return {
      options: validated.options,
      summary: validated.summary,
      usedFallback: false,
    };
  } catch (err) {
    console.warn('[OpenAI Travel] Falling back:', (err as Error).message);
    return {
      ...buildFallbackTravelOptions(aqi, travelTime),
      usedFallback: true,
    };
  }
}

/**
 * Returns indoor air quality optimization tips tailored to current AQI.
 */
export async function generateIndoorTips(
  _preferences: ValidatedPreferences,
  airQuality?: ValidatedAirQuality
): Promise<{ tips: IndoorTip[]; usedFallback: boolean }> {
  const aqi = airQuality?.aqi ?? 145;
  return { tips: buildIndoorTips(aqi), usedFallback: false };
}

/**
 * Returns personalized sustainable living alternatives.
 */
export async function generateSustainableAlternatives(
  _preferences: ValidatedPreferences,
  _airQuality?: ValidatedAirQuality
): Promise<{ alternatives: SustainableAlternative[]; usedFallback: boolean }> {
  return { alternatives: buildSustainableAlternatives(), usedFallback: false };
}
