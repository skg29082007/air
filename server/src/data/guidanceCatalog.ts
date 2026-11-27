import { IndoorTip, SustainableAlternative } from '../types';

/**
 * Evidence-based indoor air quality guidance tailored to ambient AQI.
 */
export function getIndoorGuidanceCatalog(aqi: number): IndoorTip[] {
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
 * Curated sustainable alternatives explaining direct emission and exposure impact.
 */
export const SUSTAINABLE_ALTERNATIVES_CATALOG: SustainableAlternative[] = [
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
