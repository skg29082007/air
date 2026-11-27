import { v4 as uuidv4 } from 'uuid';
import {
  DailyRoutine,
  IndoorTip,
  Recommendation,
  SustainableAlternative,
  TravelOption,
} from '../types';
import { ValidatedAirQuality, ValidatedPreferences } from '../utils/validation';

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
      return `**Outdoor Safety Assessment for ${city} (AQI ${aqi} — ${category})**\n\n- **Recommendation:** Light outdoor errands are generally manageable for healthy adults, but sensitive groups (children, older adults, and people with respiratory sensitivities) should limit prolonged outdoor exertion.\n- **Practical Steps:** Keep outdoor exercise shorter and less intense, and avoid busy traffic corridors where PM2.5 and NO₂ concentrate.\n- **Safety Note:** Monitor local AQI updates and seek medical help for any persistent symptoms.`;
    }
    return `**Outdoor Safety Assessment for ${city} (AQI ${aqi} — ${category})**\n\n- **Recommendation:** Current air quality is favorable for outdoor activities. It is a good window for walking, exercise, and briefly ventilating indoor rooms.\n- **Practical Steps:** Prefer parks or quieter streets away from heavy traffic to minimize localized exhaust exposure.`;
  }

  if (lower.includes('commut') || lower.includes('travel')) {
    return `**Pollution-Aware Commute Guidance (AQI ${aqi} in ${city})**\n\n- **For Your ${commute}:** ${
      aqi > 150
        ? 'High pollution levels make cycling or walking along main roads risky due to deeper inhalation of PM2.5. Prefer enclosed public transit (metro/electric bus) or carpooling with recirculated cabin air.'
        : 'Public transit, carpooling, or off-peak active travel on low-traffic side streets are strong choices today.'
    }\n- **Exposure Reduction:** Keep vehicle windows closed and set HVAC to **recirculate** in congested traffic.\n- **Emission Benefit:** Switching a solo car trip to metro or carpooling lowers per-passenger tailpipe emissions and reduces roadside NO₂ buildup.`;
  }

  if (lower.includes('indoor') || lower.includes('home') || lower.includes('purifier')) {
    return `**Improving Indoor Air Quality in ${city}**\n\n- **Smart Ventilation:** ${
      aqi > 150
        ? 'Keep exterior doors and windows sealed during peak smog hours (early morning and late evening). Ventilate briefly only if outdoor AQI drops below 100.'
        : 'Cross-ventilate for 15–20 minutes when outdoor AQI is low and traffic is light.'
    }\n- **Filtration:** Run a **True HEPA (H13)** air purifier sized for your room's CADR, especially in bedrooms.\n- **Source Control:** Use kitchen exhaust hoods while cooking, avoid burning incense, candles, or indoor smoke, and damp-mop floors instead of dry sweeping.\n- *Note:* Houseplants alone cannot meaningfully purify the air in an entire room—mechanical HEPA filtration and source control are far more effective.`;
  }

  if (lower.includes('carbon') || lower.includes('emission') || lower.includes('eco') || lower.includes('routine')) {
    return `**Low-Emission Household & Daily Actions (Household Size: ${preferences?.householdSize ?? 2})**\n\n- **Transport:** Consolidate errands into one trip and use carpooling or public transit where practical to cut per-person tailpipe emissions.\n- **Energy & Cooking:** Cook with induction or clean electric appliances under an exhaust fan, and power down standby electronics.\n- **Heating & Waste:** Seal window drafts to cut winter heating demand and never burn garden or household waste—compost or use municipal collection instead.\n- *Label:* AI-generated guidance (offline fallback mode; add \`OPENAI_API_KEY\` for live conversational synthesis).`;
  }

  return `**AirWise AI Guidance for ${city} (AQI ${aqi} — ${category})**\n\n- **Immediate Priority:** ${
    aqi > 150
      ? 'Minimize outdoor exertion, run HEPA air filtration indoors, and use enclosed transit rather than exposed roadside walking.'
      : 'Outdoor conditions are manageable; stay mindful of peak traffic hours and maintain clean indoor ventilation.'
  }\n- **Why It Helps:** Fine particles (PM2.5) penetrate deep into the airways; reducing time near heavy traffic and eliminating indoor smoke sources lowers total daily exposure.\n- **Safety Reminder:** AirWise AI provides environmental guidance, not medical diagnoses. Follow local public health advisories and seek medical care for persistent or severe symptoms.`;
}

/**
 * Builds structured fallback recommendations tailored to current AQI and user preferences.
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
        ? 'During high AQI, cyclists and pedestrians inhale pollutants more rapidly, while shared transit reduces both exposure and per-person tailpipe emissions.'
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
      reason: 'Outdoor PM2.5 infiltrates indoors during winter inversion layers; mechanical HEPA filtration captures fine particulates effectively.',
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
      title: 'Monitor Local Advisories & Share Verified Observations',
      category: 'community',
      priority: 'low',
      action: 'Check AQI updates before school drop-offs and report localized waste burning to municipal channels.',
      reason: 'Open burning of leaves and trash creates severe local PM2.5 plumes; community reporting speeds mitigation.',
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
        recommendation: 'Choose indoor exercise (yoga, stationary cycling, bodyweight routines) and use electric/induction cooking with lids on pots.',
        aqiConsideration: `Evening cooling traps pollutants again; AQI ${aqi} favors staying indoors.`,
        icon: 'activity',
      },
      {
        time: '09:30 PM',
        activity: 'Night Air Filtration & Next-Day Planning',
        recommendation: 'Set bedroom HEPA purifier to quiet night mode, check tomorrow’s pollution forecast, and coordinate carpools or remote work if severe smog is predicted.',
        aqiConsideration: 'Protects 7–8 hours of sleep from fine particulate infiltration.',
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
      recommendation: 'Strong choice during severe smog when rail transit is unavailable; set AC to recirculate to filter incoming PM2.5.',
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
      recommendation: 'Highest per-person emissions; reserve only for essential trips where transit or carpooling cannot serve the route.',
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

/**
 * Evidence-based indoor air quality guidance tailored to ambient AQI.
 */
export function buildIndoorTips(aqi: number): IndoorTip[] {
  const highSmog = aqi > 150;
  return [
    {
      id: 'indoor-1',
      title: 'Time Cross-Ventilation to Clean Outdoor Windows',
      description: highSmog
        ? 'Keep windows closed during morning/evening smog peaks. Open windows briefly only when local AQI drops below 100.'
        : 'Open windows on opposite sides of your home for 15–20 minutes during midday to flush stale indoor CO₂ and VOCs.',
      benefit: 'Prevents outdoor PM2.5 infiltration during smog while refreshing indoor oxygen when air is cleaner.',
      priority: 'high',
      category: 'Ventilation',
      icon: 'wind',
    },
    {
      id: 'indoor-2',
      title: 'Size Air Purifiers Correctly by CADR & Room Area',
      description: 'Match your purifier’s Clean Air Delivery Rate (CADR) to room square footage so it delivers 4–5 air changes per hour (ACH).',
      benefit: 'An undersized purifier cannot keep up with leaky windows; proper sizing actively lowers fine dust and smoke.',
      priority: 'high',
      category: 'Purification',
      icon: 'shield',
    },
    {
      id: 'indoor-3',
      title: 'Select True HEPA (H13/H14) + Activated Carbon Filters',
      description: 'Use mechanical True HEPA filters (avoid ozone-generating ionizers) paired with activated carbon if traffic fumes or odors are present.',
      benefit: 'True HEPA captures 99.97% of 0.3-micron particulates (PM2.5/smoke) without creating harmful indoor ozone.',
      priority: 'high',
      category: 'Purification',
      icon: 'filter',
    },
    {
      id: 'indoor-4',
      title: 'Eliminate Indoor Smoke, Incense & Scented Candles',
      description: 'Pause incense sticks, dhoop, mosquito coils, and paraffin candles, especially in winter when windows remain shut.',
      benefit: 'Indoor burning is a leading preventable source of ultrafine particles and carbon monoxide inside homes.',
      priority: 'high',
      category: 'Reduction',
      icon: 'flame',
    },
    {
      id: 'indoor-5',
      title: 'Avoid Unnecessary Aerosol Sprays & Harsh Sprays',
      description: 'Replace aerosol air fresheners, spray deodorants, and misting cleaners with solid, roll-on, or liquid pump alternatives.',
      benefit: 'Reduces volatile organic compounds (VOCs) and inhalable micro-droplets that irritate airways.',
      priority: 'medium',
      category: 'Reduction',
      icon: 'spray-can',
    },
    {
      id: 'indoor-6',
      title: 'Wet-Mop & Microfiber Dust Control',
      description: 'Wipe surfaces with a damp microfiber cloth and wet-mop hard floors instead of dry-sweeping or feather-dusting.',
      benefit: 'Traps settled PM10, pollen, and heavy dust particles instead of resuspending them into breathing height.',
      priority: 'medium',
      category: 'Maintenance',
      icon: 'sparkles',
    },
    {
      id: 'indoor-7',
      title: 'Upgrade & Maintain HVAC / AC Filters (MERV 11–13)',
      description: 'Inspect central HVAC or split AC pre-filters every 30 days during winter smog and replace clogged filters on schedule.',
      benefit: 'Improves airflow efficiency, lowers electricity draw, and prevents trapped dust from recirculating.',
      priority: 'medium',
      category: 'Maintenance',
      icon: 'wrench',
    },
    {
      id: 'indoor-8',
      title: 'Use Kitchen Range Hoods & Seal Door Drafts',
      description: 'Switch on vented exhaust hoods before lighting gas burners and apply weather-stripping around exterior door frames.',
      benefit: 'Exhausts cooking NO₂ and oil smoke outdoors while blocking smog seepage through gaps. (Note: houseplants alone cannot meaningfully purify an entire room.)',
      priority: 'medium',
      category: 'Ventilation',
      icon: 'home',
    },
  ];
}

/**
 * Sustainable alternatives with transparent environmental reasoning.
 */
export function buildSustainableAlternatives(): SustainableAlternative[] {
  return [
    {
      id: 'alt-1',
      currentActivity: 'Solo Commuting by Private Car',
      alternative: 'Carpooling with 2–3 Colleagues or Neighbors',
      category: 'Transport',
      emissionReduction: 'Up to 50–75% lower per-person trip emissions',
      difficulty: 'easy',
      reason: 'Dividing one vehicle across multiple commuters immediately cuts tailpipe CO₂, NO₂, and brake/tire particulate wear per person.',
      icon: 'users',
    },
    {
      id: 'alt-2',
      currentActivity: 'Short & Medium Urban Car Trips',
      alternative: 'Electric Metro, Bus Rapid Transit, or Rail',
      category: 'Transport',
      emissionReduction: 'Significantly lower per-passenger energy & NOₓ footprint',
      difficulty: 'easy',
      reason: 'High-occupancy electric transit moves dozens of commuters per trip while shifting energy generation away from street-level exhaust.',
      icon: 'train',
    },
    {
      id: 'alt-3',
      currentActivity: 'Older Resistive Space Heaters & Geysers',
      alternative: '5-Star Inverter / Heat-Pump Appliances & Smart Timers',
      category: 'Energy',
      emissionReduction: 'Noticeable reduction in winter peak grid load',
      difficulty: 'moderate',
      reason: 'Higher-efficiency heating and inverter appliances draw less electricity during winter demand peaks, reducing fossil backup generation.',
      icon: 'zap',
    },
    {
      id: 'alt-4',
      currentActivity: 'Always-On Standby Electronics & Over-Lit Rooms',
      alternative: 'Smart Power Strips & LED Task Lighting',
      category: 'Energy',
      emissionReduction: '5–10% typical household electricity savings',
      difficulty: 'easy',
      reason: 'Eliminating vampire standby loads and switching to LEDs lowers continuous baseline power demand with zero comfort loss.',
      icon: 'lightbulb',
    },
    {
      id: 'alt-5',
      currentActivity: 'Open-Flame or Unvented Stovetop Cooking',
      alternative: 'Induction / Electric Cooking + Pressure Cookers + Exhaust Fan',
      category: 'Home',
      emissionReduction: 'Eliminates indoor NO₂ & cuts cooking energy use',
      difficulty: 'moderate',
      reason: 'Induction heats cookware directly with high thermal efficiency and produces zero indoor combustion gases.',
      icon: 'flame',
    },
    {
      id: 'alt-6',
      currentActivity: 'Burning Dry Leaves or Mixed Household Waste',
      alternative: 'Composting Organics & Municipal Recycling Separation',
      category: 'Home',
      emissionReduction: 'Prevents acute local PM2.5 and toxic dioxin plumes',
      difficulty: 'easy',
      reason: 'Open waste burning releases dense fine smoke and hazardous chemicals directly at breathing height; composting turns biomass into soil nutrients.',
      icon: 'recycle',
    },
    {
      id: 'alt-7',
      currentActivity: 'Frequent Single-Item Same-Day Deliveries',
      alternative: 'Consolidated Weekly Orders & Local Pickup',
      category: 'Food',
      emissionReduction: 'Fewer urban delivery van miles and packaging waste',
      difficulty: 'easy',
      reason: 'Bundling groceries and household deliveries reduces stop-and-go diesel van traffic through residential neighborhoods.',
      icon: 'package',
    },
  ];
}
