import { v4 as uuidv4 } from 'uuid';
import {
  DailyRoutine,
  IndoorTip,
  Recommendation,
  SustainableAlternative,
  TravelOption,
} from '../types';
import { ValidatedAirQuality, ValidatedPreferences } from '../utils/validation';
import {
  getIndoorGuidanceCatalog,
  SUSTAINABLE_ALTERNATIVES_CATALOG,
} from '../data/guidanceCatalog';

/**
 * Generates contextual offline chat guidance when OpenAI is unavailable.
 */
export function buildFallbackChatResponse(
  message: string,
  preferences?: ValidatedPreferences,
  airQuality?: ValidatedAirQuality
): string {
  const aqi = airQuality?.aqi ?? 145;
  const city = airQuality?.city || preferences?.city || 'your area';
  const category = airQuality?.category || 'Moderate to Unhealthy';
  const commute = preferences?.commuteType || 'daily commute';
  const lower = message.toLowerCase();

  if (lower.includes('outside') || lower.includes('safe') || lower.includes('outdoor')) {
    if (aqi > 200) {
      return `**Outdoor Safety Assessment for ${city} (AQI ${aqi} — ${category})**\n\n- **Recommendation:** Avoid prolonged or strenuous outdoor activity right now. At AQI ${aqi}, ambient particulate matter poses elevated respiratory stress for everyone.\n- **Practical Steps:** Move workouts indoors, reschedule non-essential errands to midday when atmospheric mixing is typically better, and wear a well-fitted **N95 or KN95 respirator** if you must step out.\n- **Safety Note:** Follow local public health advisories. If anyone in your household experiences persistent coughing, wheezing, or chest discomfort, seek medical care promptly.`;
    }
    if (aqi > 100) {
      return `**Outdoor Safety Assessment for ${city} (AQI ${aqi} — ${category})**\n\n- **Recommendation:** Light outdoor errands are generally manageable for healthy adults, but sensitive groups should limit prolonged outdoor exertion.\n- **Practical Steps:** Keep outdoor exercise shorter and avoid busy traffic corridors where PM2.5 and NO₂ concentrate.`;
    }
    return `**Outdoor Safety Assessment for ${city} (AQI ${aqi} — ${category})**\n\n- **Recommendation:** Current air quality is favorable for outdoor activities. Prefer parks or quieter streets away from heavy traffic.`;
  }

  if (lower.includes('commut') || lower.includes('travel')) {
    return `**Pollution-Aware Commute Guidance (AQI ${aqi} in ${city})**\n\n- **For Your ${commute}:** ${
      aqi > 150
        ? 'High pollution levels make cycling or walking along main roads risky due to deeper inhalation of PM2.5. Prefer enclosed public transit or carpooling with recirculated cabin air.'
        : 'Public transit, carpooling, or off-peak active travel on low-traffic side streets are strong choices today.'
    }\n- **Exposure Reduction:** Keep vehicle windows closed and set HVAC to **recirculate** in congested traffic.`;
  }

  if (lower.includes('indoor') || lower.includes('home') || lower.includes('purifier')) {
    return `**Improving Indoor Air Quality in ${city}**\n\n- **Smart Ventilation:** ${
      aqi > 150
        ? 'Keep exterior doors and windows sealed during peak smog hours. Ventilate briefly only if outdoor AQI drops below 100.'
        : 'Cross-ventilate for 15–20 minutes when outdoor AQI is low and traffic is light.'
    }\n- **Filtration & Source Control:** Run a **True HEPA (H13)** purifier sized for your room, use kitchen exhaust hoods, and skip incense or aerosol sprays. Houseplants alone cannot meaningfully purify an entire room.`;
  }

  if (lower.includes('carbon') || lower.includes('emission') || lower.includes('eco') || lower.includes('routine')) {
    return `**Low-Emission Household & Daily Actions (Household Size: ${preferences?.householdSize ?? 2})**\n\n- **Transport:** Consolidate errands and choose carpooling or public transit where practical.\n- **Energy & Cooking:** Cook with induction or vented electric appliances and power down standby electronics.\n- **Waste:** Never burn garden or household waste—compost or use municipal collection.`;
  }

  return `**AirWise AI Guidance for ${city} (AQI ${aqi} — ${category})**\n\n- **Immediate Priority:** ${
    aqi > 150
      ? 'Minimize outdoor exertion, run HEPA air filtration indoors, and use enclosed transit rather than exposed roadside walking.'
      : 'Outdoor conditions are manageable; stay mindful of peak traffic hours and maintain clean indoor ventilation.'
  }\n- **Safety Reminder:** AirWise AI provides environmental guidance, not medical diagnoses. Follow local public health advisories and seek medical care for persistent symptoms.`;
}

/**
 * Builds structured fallback recommendations tailored to current AQI.
 */
export function buildFallbackRecommendations(
  _preferences: ValidatedPreferences,
  airQuality?: ValidatedAirQuality
): Recommendation[] {
  const aqi = airQuality?.aqi ?? 145;
  const highSmog = aqi > 150;

  return [
    {
      id: uuidv4(),
      title: highSmog ? 'Shift to Enclosed Public Transit or Carpool' : 'Switch Solo Drives to Shared Commutes',
      category: 'transport',
      priority: 'high',
      action: highSmog
        ? 'Use metro, electric bus, or carpool with recirculated cabin air instead of solo driving or roadside cycling.'
        : 'Carpool with colleagues or take public transit at least 3 days this week.',
      reason: highSmog
        ? 'During high AQI, cyclists and pedestrians inhale pollutants faster, while shared transit lowers both exposure and per-person emissions.'
        : 'Sharing vehicles or using mass transit reduces per-passenger exhaust emissions and urban NO₂.',
      impact: 'Lower per-person transport emissions and reduced roadside PM2.5 inhalation',
      timeOfDay: 'Morning',
      icon: 'train',
    },
    {
      id: uuidv4(),
      title: 'Run True HEPA Air Purification in Bedrooms',
      category: 'indoor',
      priority: highSmog ? 'high' : 'medium',
      action: 'Operate a properly sized HEPA (H13) purifier on medium-high speed and seal window gaps during peak evening smog.',
      reason: 'Outdoor PM2.5 infiltrates indoors during winter inversion layers; mechanical HEPA filtration captures fine particulates.',
      impact: 'Substantially lowers indoor fine particulate concentration while sleeping',
      timeOfDay: 'Evening',
      icon: 'home',
    },
    {
      id: uuidv4(),
      title: highSmog ? 'Move Exercise Indoors Today' : 'Time Outdoor Activity for Lower-Traffic Windows',
      category: 'outdoor',
      priority: highSmog ? 'high' : 'low',
      action: highSmog
        ? 'Replace outdoor jogging with indoor mobility, yoga, or strength training.'
        : 'Schedule outdoor walks or runs in green parks away from arterial roads.',
      reason: 'Vigorous outdoor exercise increases breathing volume, multiplying inhaled particulate dose when AQI is elevated.',
      impact: 'Avoids peak respiratory particulate intake during high-pollution hours',
      timeOfDay: 'Morning',
      icon: 'activity',
    },
    {
      id: uuidv4(),
      title: 'Eliminate Indoor Combustion & Aerosol Sprays',
      category: 'indoor',
      priority: 'medium',
      action: 'Use range hoods when cooking, skip incense/candles, and switch aerosol cleaners to liquid pump bottles.',
      reason: 'Indoor combustion and aerosol propellants add PM2.5 and VOCs directly into sealed winter rooms.',
      impact: 'Prevents avoidable indoor pollution spikes for all household members',
      timeOfDay: 'Afternoon',
      icon: 'wind',
    },
    {
      id: uuidv4(),
      title: 'Optimize Winter Heating & Standby Power',
      category: 'energy',
      priority: 'medium',
      action: 'Use programmable thermostats, weather-strip drafty doors, and power off idle appliances.',
      reason: 'Lower electricity and heating demand reduces peak power-plant and backup-generator emissions in urban basins.',
      impact: 'Lower household energy footprint and utility waste',
      timeOfDay: 'Evening',
      icon: 'zap',
    },
    {
      id: uuidv4(),
      title: 'Monitor Local Advisories & Share Observations',
      category: 'community',
      priority: 'low',
      action: 'Check AQI updates before school drop-offs and report localized waste burning to municipal channels.',
      reason: 'Open burning creates severe local PM2.5 plumes; community reporting speeds mitigation.',
      impact: 'Improves neighborhood awareness and helps curb localized smoke events',
      timeOfDay: 'Afternoon',
      icon: 'users',
    },
  ];
}

/**
 * Builds a structured morning/afternoon/evening schedule adapted to current AQI.
 */
export function buildFallbackRoutine(
  preferences: ValidatedPreferences,
  airQuality?: ValidatedAirQuality,
  customFocus?: string
): DailyRoutine {
  const aqi = airQuality?.aqi ?? 145;
  const highSmog = aqi > 150;
  const focusNote = customFocus ? ` (Tailored for: ${customFocus})` : '';

  return {
    morning: [
      {
        time: '07:00 AM',
        activity: 'Pre-Departure Air Quality Check',
        recommendation: `Check live AQI before leaving for ${preferences.commuteType || 'work/school'}${focusNote}. Keep bedroom windows closed if winter inversion smog is trapped near ground level.`,
        aqiConsideration: `Morning inversion layers often elevate PM2.5 (current AQI: ${aqi}).`,
        icon: 'sun',
      },
      {
        time: '08:15 AM',
        activity: highSmog ? 'Low-Exposure Commute & Indoor Warmup' : 'Eco-Conscious Morning Commute',
        recommendation: highSmog
          ? 'Opt for enclosed metro/bus or carpool with recirculated cabin air; swap outdoor jogging for a 20-minute indoor stretch.'
          : 'Use public transit, carpool, or quieter side streets away from heavy diesel traffic.',
        aqiConsideration: highSmog
          ? 'Avoid heavy outdoor breathing during severe pollution spikes.'
          : 'Reduces per-person tailpipe emissions during peak rush hour.',
        icon: 'train',
      },
    ],
    afternoon: [
      {
        time: '01:30 PM',
        activity: 'Smart Indoor Ventilation Window',
        recommendation: highSmog
          ? 'Monitor hourly AQI; only crack windows briefly if AQI dips, otherwise rely on HEPA filtration and exhaust fans.'
          : 'Open opposite windows for 15 minutes during afternoon warmth when atmospheric dispersion peaks.',
        aqiConsideration: 'Midday sun typically raises mixing height, often reducing ground-level smog.',
        icon: 'wind',
      },
      {
        time: '04:00 PM',
        activity: 'Low-Fume Household & School Pickup Prep',
        recommendation: 'Run kitchen hood ventilation while preparing snacks/dinner; avoid aerosol sprays, incense, or idling vehicle engines outside schools.',
        aqiConsideration: 'Prevents indoor PM2.5 buildup and cuts roadside exhaust near children.',
        icon: 'home',
      },
    ],
    evening: [
      {
        time: '06:30 PM',
        activity: 'Indoor Wellness & Clean Cooking',
        recommendation: 'Choose indoor exercise and use electric/induction cooking with lids on pots.',
        aqiConsideration: `Evening cooling traps pollutants again; AQI ${aqi} favors staying indoors.`,
        icon: 'activity',
      },
      {
        time: '09:30 PM',
        activity: 'Night Air Filtration & Next-Day Planning',
        recommendation: 'Set bedroom HEPA purifier to quiet night mode and check tomorrow’s pollution forecast.',
        aqiConsideration: 'Protects sleep from fine particulate infiltration.',
        icon: 'moon',
      },
    ],
    generatedAt: new Date().toISOString(),
    basedOnAqi: aqi,
  };
}

/**
 * Builds travel mode comparisons balancing tailpipe emissions against inhalation exposure.
 */
export function buildFallbackTravelOptions(
  aqi: number,
  travelTime?: string
): { options: TravelOption[]; summary: string } {
  const severePollution = aqi > 150;

  const options: TravelOption[] = [
    {
      mode: 'Public Transport (Metro / Electric Bus)',
      duration: travelTime || '25–35 min',
      emissions: 'Low (~30–50g CO₂/km per passenger)',
      exposure: severePollution ? 'Low–Moderate (enclosed & filtered)' : 'Low',
      recommendation: severePollution
        ? 'Best balance during high smog: avoids heavy physical exertion outdoors while keeping per-person emissions low.'
        : 'Top eco-efficient option with strong emissions savings and minimal roadside exposure.',
      score: severePollution ? 92 : 95,
      icon: 'train',
      isRecommended: true,
    },
    {
      mode: 'Carpooling (Shared EV / Hybrid / Sedan)',
      duration: travelTime || '20–30 min',
      emissions: 'Moderate (shared across 2–4 riders)',
      exposure: 'Low (with windows closed & cabin air recirculated)',
      recommendation: 'Strong choice during severe smog when rail transit is unavailable; set AC to recirculate.',
      score: severePollution ? 88 : 78,
      icon: 'users',
      isRecommended: false,
    },
    {
      mode: 'Walking',
      duration: '45–60 min (distance dependent)',
      emissions: 'Zero tailpipe emissions',
      exposure: severePollution ? 'High (prolonged outdoor inhalation)' : 'Low–Moderate on quiet streets',
      recommendation: severePollution
        ? 'Not recommended for long commutes at current AQI due to prolonged particle inhalation. Wear an N95 mask if walking short distances.'
        : 'Excellent zero-emission option for short trips along shaded, low-traffic streets.',
      score: severePollution ? 38 : 88,
      icon: 'footprints',
      isRecommended: false,
    },
    {
      mode: 'Cycling',
      duration: '20–30 min',
      emissions: 'Zero tailpipe emissions',
      exposure: severePollution ? 'Very High (deep breathing near traffic)' : 'Moderate on bike lanes',
      recommendation: severePollution
        ? 'Avoid during severe pollution: elevated respiratory rate increases PM2.5 intake by 2–4x near busy roadways.'
        : 'Great low-carbon option on dedicated bike paths away from heavy diesel corridors.',
      score: severePollution ? 32 : 86,
      icon: 'bike',
      isRecommended: false,
    },
    {
      mode: 'Private Vehicle (Solo Driving)',
      duration: travelTime || '20–30 min',
      emissions: 'High (~150–220g CO₂/km)',
      exposure: 'Low inside cabin (with recirculation), contributes to roadside smog',
      recommendation: 'Highest per-person emissions; reserve only for essential trips where transit or carpooling cannot serve.',
      score: 42,
      icon: 'car',
      isRecommended: false,
    },
  ];

  const summary = severePollution
    ? `At AQI ${aqi}, AirWise prioritizes enclosed low-emission transit (metro/bus or carpooling) rather than prolonged walking or cycling to protect respiratory health while keeping emissions down.`
    : `At AQI ${aqi}, public transit and active low-traffic travel both perform well with low exposure and emissions.`;

  return { options, summary };
}

export function buildIndoorTips(aqi: number): IndoorTip[] {
  return getIndoorGuidanceCatalog(aqi);
}

export function buildSustainableAlternatives(): SustainableAlternative[] {
  return SUSTAINABLE_ALTERNATIVES_CATALOG;
}
