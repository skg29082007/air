import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { v4 as uuidv4 } from 'uuid';
import { CommunityReport, Recommendation, ReportCategory, UserPreferences } from '../types';

interface CommunityReportRow {
  id: string;
  category: ReportCategory;
  location: string;
  description: string;
  image_url: string | null;
  created_at: string;
  verified: boolean | null;
  user_id: string | null;
  upvotes: number | null;
}

let supabaseClient: SupabaseClient | null = null;

function getSupabase(): SupabaseClient | null {
  if (supabaseClient) return supabaseClient;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;

  if (!url || !key || url === 'your_supabase_url_here' || key === 'your_supabase_anon_key_here') {
    return null;
  }

  supabaseClient = createClient(url, key);
  return supabaseClient;
}

// In-memory store for session continuity when Supabase isn't configured
const inMemoryReports: CommunityReport[] = [
  {
    id: 'rep-1',
    category: 'smog',
    location: 'Ring Road Junction, Sector 14',
    description: 'Dense gray morning haze reducing visibility below 250m along the arterial corridor.',
    timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    verified: false,
    upvotes: 14,
  },
  {
    id: 'rep-2',
    category: 'burning',
    location: 'Greenbelt Park Perimeter',
    description: 'Dry leaves and garden waste burning near the south boundary fence; heavy woodsmoke odor.',
    timestamp: new Date(Date.now() - 1000 * 60 * 130).toISOString(),
    verified: false,
    upvotes: 22,
  },
  {
    id: 'rep-3',
    category: 'dust',
    location: 'Metro Extension Construction Site',
    description: 'Uncovered sand piles and heavy truck movement kicking up coarse dust clouds.',
    timestamp: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
    verified: false,
    upvotes: 9,
  },
  {
    id: 'rep-4',
    category: 'traffic',
    location: 'Central Bus Terminal Approach',
    description: 'Extended gridlock with idling diesel buses during evening rush hour.',
    timestamp: new Date(Date.now() - 1000 * 60 * 360).toISOString(),
    verified: false,
    upvotes: 17,
  },
];

const inMemoryPreferences = new Map<string, UserPreferences>();
const inMemorySavedRecs = new Map<string, Recommendation[]>();

export async function savePreferences(userId: string, prefs: UserPreferences): Promise<UserPreferences> {
  inMemoryPreferences.set(userId, prefs);
  const sb = getSupabase();
  if (!sb) return prefs;

  try {
    await sb.from('user_preferences').upsert(
      {
        user_id: userId,
        city: prefs.city,
        household_size: prefs.householdSize,
        commute_type: prefs.commuteType,
        outdoor_preferences: prefs.outdoorPreferences,
        indoor_concerns: prefs.indoorConcerns,
        lifestyle: prefs.lifestyle,
        notifications: prefs.notifications,
        theme: prefs.theme,
      },
      { onConflict: 'user_id' }
    );
  } catch (err) {
    console.warn('[Supabase] savePreferences fallback:', (err as Error).message);
  }
  return prefs;
}

export async function getPreferences(userId: string): Promise<UserPreferences | null> {
  const sb = getSupabase();
  if (sb) {
    try {
      const { data, error } = await sb
        .from('user_preferences')
        .select('*')
        .eq('user_id', userId)
        .single();
      if (!error && data) {
        return {
          city: data.city,
          householdSize: data.household_size,
          commuteType: data.commute_type,
          outdoorPreferences: data.outdoor_preferences || [],
          indoorConcerns: data.indoor_concerns || [],
          lifestyle: data.lifestyle,
          notifications: data.notifications,
          theme: data.theme,
        };
      }
    } catch (err) {
      console.warn('[Supabase] getPreferences fallback:', (err as Error).message);
    }
  }
  return inMemoryPreferences.get(userId) || null;
}

export async function getCommunityReports(): Promise<CommunityReport[]> {
  const sb = getSupabase();
  if (sb) {
    try {
      const { data, error } = await sb
        .from('community_reports')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (!error && data && data.length > 0) {
        return (data as CommunityReportRow[]).map((row) => ({
          id: row.id,
          category: row.category,
          location: row.location,
          description: row.description,
          imageUrl: row.image_url || undefined,
          timestamp: row.created_at,
          verified: Boolean(row.verified),
          userId: row.user_id || undefined,
          upvotes: row.upvotes || 0,
        }));
      }
    } catch (err) {
      console.warn('[Supabase] getCommunityReports fallback:', (err as Error).message);
    }
  }
  return [...inMemoryReports].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
}

export async function saveCommunityReport(
  report: Omit<CommunityReport, 'id' | 'timestamp' | 'verified' | 'upvotes'>
): Promise<CommunityReport> {
  const created: CommunityReport = {
    id: uuidv4(),
    category: report.category,
    location: report.location,
    description: report.description,
    imageUrl: report.imageUrl || undefined,
    timestamp: new Date().toISOString(),
    verified: false, // Community reports are always distinguished from verified measurements
    userId: report.userId,
    upvotes: 1,
  };

  inMemoryReports.unshift(created);

  const sb = getSupabase();
  if (sb) {
    try {
      const { data, error } = await sb
        .from('community_reports')
        .insert({
          category: created.category,
          location: created.location,
          description: created.description,
          image_url: created.imageUrl || null,
          user_id: created.userId || null,
          verified: false,
          upvotes: 1,
        })
        .select()
        .single();

      if (!error && data) {
        created.id = data.id;
        created.timestamp = data.created_at;
      }
    } catch (err) {
      console.warn('[Supabase] saveCommunityReport fallback:', (err as Error).message);
    }
  }

  return created;
}

export async function saveRecommendation(userId: string, rec: Recommendation): Promise<Recommendation> {
  const list = inMemorySavedRecs.get(userId) || [];
  if (!list.some((r) => r.id === rec.id)) {
    list.unshift(rec);
    inMemorySavedRecs.set(userId, list);
  }

  const sb = getSupabase();
  if (sb) {
    try {
      await sb.from('saved_recommendations').insert({
        user_id: userId,
        title: rec.title,
        category: rec.category,
        priority: rec.priority,
        action: rec.action,
        reason: rec.reason,
        impact: rec.impact,
        time_of_day: rec.timeOfDay,
        icon: rec.icon,
      });
    } catch (err) {
      console.warn('[Supabase] saveRecommendation fallback:', (err as Error).message);
    }
  }
  return rec;
}
