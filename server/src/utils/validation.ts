import { z } from 'zod';
import { AQICategory } from '../types';

export const userIdSchema = z
  .string()
  .trim()
  .regex(/^[a-zA-Z0-9_-]{1,64}$/, 'Invalid user identifier')
  .default('guest');

export const preferencesSchema = z.object({
  city: z.string().trim().min(1).max(100).default('New Delhi'),
  householdSize: z.number().int().min(1).max(20).default(2),
  commuteType: z.string().trim().min(1).max(50).default('public-transport'),
  outdoorPreferences: z.array(z.string().max(50)).default([]),
  indoorConcerns: z.array(z.string().max(50)).default([]),
  lifestyle: z.string().trim().min(1).max(50).default('moderate'),
  notifications: z.boolean().default(true),
  theme: z.enum(['dark', 'light']).default('dark'),
});

const aqiCategories: [AQICategory, ...AQICategory[]] = [
  'Good',
  'Moderate',
  'Unhealthy for Sensitive Groups',
  'Unhealthy',
  'Very Unhealthy',
  'Hazardous',
];

export const airQualityOptionalSchema = z
  .object({
    aqi: z.number().min(0).max(1000),
    category: z.enum(aqiCategories),
    dominantPollutant: z.string().optional(),
    pollutants: z
      .object({
        pm25: z.number(),
        pm10: z.number(),
        o3: z.number(),
        no2: z.number(),
        so2: z.number(),
        co: z.number(),
      })
      .optional(),
    weather: z
      .object({
        temperature: z.number(),
        humidity: z.number(),
        windSpeed: z.number(),
        windDirection: z.string(),
      })
      .optional(),
    city: z.string().optional(),
    isSimulated: z.boolean().optional(),
  })
  .optional();

export const chatRequestSchema = z.object({
  message: z.string().trim().min(1, 'Message cannot be empty').max(2000),
  context: z
    .object({
      preferences: preferencesSchema.partial().optional(),
      airQuality: airQualityOptionalSchema,
    })
    .optional(),
});

export const recommendationRequestSchema = z.object({
  preferences: preferencesSchema.partial().default({}),
  airQuality: airQualityOptionalSchema,
});

export const routineRequestSchema = z.object({
  preferences: preferencesSchema.partial().default({}),
  airQuality: airQualityOptionalSchema,
  customFocus: z.string().trim().max(200).optional(),
});

export const travelRequestSchema = z.object({
  from: z.string().trim().min(1, 'Starting location is required').max(150),
  to: z.string().trim().min(1, 'Destination is required').max(150),
  mode: z.string().trim().max(50).optional(),
  travelTime: z.string().trim().max(50).optional(),
  preferences: preferencesSchema.partial().default({}),
  airQuality: airQualityOptionalSchema,
});

export const communityReportSchema = z.object({
  category: z.enum(['smog', 'burning', 'dust', 'industrial', 'traffic', 'other']),
  location: z.string().trim().min(2, 'Location is required').max(150),
  description: z.string().trim().min(5, 'Description must be at least 5 characters').max(1000),
  imageUrl: z
    .string()
    .trim()
    .url('Image URL must be a valid URL')
    .refine((val) => /^https?:\/\//i.test(val), 'Only http:// or https:// image URLs are allowed')
    .optional()
    .or(z.literal('')),
  userId: z.string().trim().max(100).optional(),
});

export const aiRecommendationItemSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(1),
  category: z.enum(['transport', 'indoor', 'outdoor', 'energy', 'health', 'community']),
  priority: z.enum(['high', 'medium', 'low']),
  action: z.string().min(1),
  reason: z.string().min(1),
  impact: z.string().min(1),
  timeOfDay: z.string().min(1),
  icon: z.string().optional(),
});

export const aiRecommendationListSchema = z.array(aiRecommendationItemSchema).min(1);

const routineItemSchema = z.object({
  time: z.string().min(1),
  activity: z.string().min(1),
  recommendation: z.string().min(1),
  aqiConsideration: z.string().min(1),
  icon: z.string().min(1),
});

export const aiRoutineResponseSchema = z.object({
  morning: z.array(routineItemSchema).min(1),
  afternoon: z.array(routineItemSchema).min(1),
  evening: z.array(routineItemSchema).min(1),
});

export const aiTravelResponseSchema = z.object({
  summary: z.string().min(1),
  options: z
    .array(
      z.object({
        mode: z.string().min(1),
        duration: z.string().min(1),
        emissions: z.string().min(1),
        exposure: z.string().min(1),
        recommendation: z.string().min(1),
        score: z.number().min(0).max(100),
        icon: z.string().min(1),
        isRecommended: z.boolean(),
      })
    )
    .min(1),
});

export type ValidatedPreferences = Partial<z.infer<typeof preferencesSchema>>;
export type ValidatedAirQuality = z.infer<typeof airQualityOptionalSchema>;
