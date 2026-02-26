import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseKey);

export interface Transaction {
  id: number;
  date: string;
  merchant: string;
  amount: number;
  category: string;
  account: string;
  recurring: string;
}

export interface Energy {
  id: number;
  date: string;
  readiness: number;
  sleep_start: string;
  sleep_end: string;
  hrv: number;
  mood: string[];
  intake: Record<string, unknown>;
  workout: string;
  activity: number;
  notes: string;
}

export interface Workout {
  id: number;
  date: string;
  name: string;
  minutes: number;
  calories_burned: number;
}

export interface Food {
  id: number;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}
