import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import type { Energy, Food, Workout } from '../../lib/supabase';

export default function HomePanel() {
  const [energy, setEnergy] = useState<Energy | null>(null);
  const [foods, setFoods] = useState<Food[]>([]);
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [todaySpend, setTodaySpend] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      const today = new Date().toISOString().split('T')[0];

      const [energyRes, foodsRes, workoutRes, transRes] = await Promise.all([
        supabase.from('energy').select('*').eq('date', today).single(),
        supabase.from('foods').select('*'),
        supabase.from('workouts').select('*').eq('date', today).limit(1),
        supabase.from('transactions').select('amount').eq('date', today),
      ]);

      setEnergy(energyRes.data);
      setFoods(foodsRes.data || []);
      setWorkout(workoutRes.data?.[0] || null);
      setTodaySpend((transRes.data || []).reduce((s, t) => s + Math.abs(t.amount), 0));
      setLoading(false);
    }
    fetchData();
  }, []);

  if (loading) {
    return <div className="text-center py-8 text-gray-500">Loading...</div>;
  }

  const moodEmojis: Record<string, string> = {
    happy: '😊', calm: '😌', energetic: '⚡', tired: '😴', stressed: '😰',
    focused: '🎯', anxious: '😟', relaxed: '😎', motivated: '💪', grateful: '🙏',
  };

  const intake = energy?.intake as Record<string, number> | undefined;
  let totalCalories = 0;
  if (intake) {
    Object.entries(intake).forEach(([foodId, qty]) => {
      const food = foods.find((f) => f.id === Number(foodId));
      if (food) totalCalories += food.calories * qty;
    });
  }

  const formatCurrency = (n: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div className="text-center py-4">
        <p className="text-2xl font-bold text-gray-800">{greeting()}, Cassie! 🐰</p>
        <p className="text-sm text-gray-500 mt-1">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Today's Vibe */}
      <div className="bg-gradient-to-r from-[#ffb6c1]/20 to-[#dda0dd]/20 rounded-xl p-4 border-2 border-[#ffb6c1]/30">
        <h3 className="font-semibold text-gray-700 mb-3">Today's Vibe</h3>
        <div className="flex flex-wrap gap-2">
          {(energy?.mood || []).map((m: string) => (
            <span key={m} className="flex items-center gap-1 bg-white px-3 py-1.5 rounded-full text-sm">
              {moodEmojis[m] || '😐'} {m}
            </span>
          ))}
          {(!energy?.mood || energy.mood.length === 0) && (
            <span className="text-gray-400 text-sm">No mood logged yet</span>
          )}
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-xl p-4 border-2 border-[#dda0dd]/30">
          <div className="flex items-center gap-2 mb-1">
            <span>💪</span>
            <span className="text-xs text-gray-500">Readiness</span>
          </div>
          <p className="text-2xl font-bold text-[#dda0dd]">{energy?.readiness || '--'}</p>
        </div>

        <div className="bg-white rounded-xl p-4 border-2 border-[#98d8c8]/30">
          <div className="flex items-center gap-2 mb-1">
            <span>❤️</span>
            <span className="text-xs text-gray-500">HRV</span>
          </div>
          <p className="text-2xl font-bold text-[#98d8c8]">{energy?.hrv || '--'}</p>
        </div>

        <div className="bg-white rounded-xl p-4 border-2 border-[#ff6b6b]/30">
          <div className="flex items-center gap-2 mb-1">
            <span>🏋️</span>
            <span className="text-xs text-gray-500">Workout</span>
          </div>
          <p className="text-lg font-bold text-[#ff6b6b]">
            {workout ? `${workout.name}` : 'Rest day'}
          </p>
        </div>

        <div className="bg-white rounded-xl p-4 border-2 border-[#ffd700]/30">
          <div className="flex items-center gap-2 mb-1">
            <span>💰</span>
            <span className="text-xs text-gray-500">Spent Today</span>
          </div>
          <p className="text-lg font-bold text-[#daa520]">{formatCurrency(todaySpend)}</p>
        </div>
      </div>

      {/* Food Today */}
      <div className="bg-white rounded-xl p-4 border-2 border-[#98d8c8]/30">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-semibold text-gray-700">Calories Today</h3>
          <span className="text-2xl font-bold text-[#98d8c8]">{Math.round(totalCalories)}</span>
        </div>
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#98d8c8] rounded-full transition-all"
            style={{ width: `${Math.min((totalCalories / 2000) * 100, 100)}%` }}
          />
        </div>
        <p className="text-xs text-gray-400 mt-1 text-right">Goal: 2000 cal</p>
      </div>

      {/* Notes */}
      {energy?.notes && (
        <div className="bg-[#fef9e7] rounded-xl p-4 border-2 border-[#d4b896]">
          <div className="flex items-center gap-2 mb-2">
            <span>📝</span>
            <h3 className="font-semibold text-gray-700">Notes</h3>
          </div>
          <p className="text-sm text-gray-600">{energy.notes}</p>
        </div>
      )}

      {/* Cute message */}
      <div className="text-center py-4">
        <p className="text-sm text-gray-400 italic">
          "Every day is a fresh carrot!" 🥕
        </p>
      </div>
    </div>
  );
}
