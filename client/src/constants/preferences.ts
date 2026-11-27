import { CommuteType, LifestyleType } from '../types';

export const OUTDOOR_ACTIVITY_OPTIONS = [
  'walking',
  'running',
  'cycling',
  'sports',
  'gardening',
] as const;

export const INDOOR_CONCERN_OPTIONS = [
  'ventilation',
  'dust',
  'smoke',
  'allergens',
  'humidity',
] as const;

export const LIFESTYLE_OPTIONS: readonly LifestyleType[] = [
  'active',
  'moderate',
  'sedentary',
];

export const COMMUTE_OPTIONS: ReadonlyArray<{ value: CommuteType; label: string }> = [
  { value: 'public-transport', label: 'Public Transport (Metro / Bus)' },
  { value: 'car', label: 'Private Car / Carpool' },
  { value: 'bicycle', label: 'Bicycle' },
  { value: 'walk', label: 'Walking' },
  { value: 'motorcycle', label: 'Motorcycle / Scooter' },
  { value: 'remote', label: 'Work / Study from Home' },
];

export function toggleSelection(list: string[], value: string): string[] {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}
