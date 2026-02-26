import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import type { Workout } from '../../lib/supabase';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';

export default function GymPanel() {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      const { data } = await supabase
        .from('workouts')
        .select('*')
        .order('date', { ascending: false })
        .limit(30);
      setWorkouts(data || []);
      setLoading(false);
    }
    fetchData();
  }, []);

  if (loading) {
    return <div className="text-center py-8 text-gray-500">Loading...</div>;
  }

  const totalCalories = workouts.reduce((sum, w) => sum + (w.calories_burned || 0), 0);
  const totalMinutes = workouts.reduce((sum, w) => sum + (w.minutes || 0), 0);

  // Weekly data for chart
  const weeklyData = workouts
    .slice(0, 7)
    .reverse()
    .map((w) => ({
      day: new Date(w.date).toLocaleDateString('en-US', { weekday: 'short' }),
      calories: w.calories_burned || 0,
      minutes: w.minutes || 0,
    }));

  // Calculate streak
  const today = new Date();
  let streak = 0;
  const sortedDates = [...new Set(workouts.map((w) => w.date))].sort().reverse();
  for (let i = 0; i < sortedDates.length; i++) {
    const date = new Date(sortedDates[i]);
    const expected = new Date(today);
    expected.setDate(expected.getDate() - i);
    if (date.toDateString() === expected.toDateString()) {
      streak++;
    } else {
      break;
    }
  }

  return (
    <div className="space-y-6">
      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white rounded-xl p-3 border-2 border-[#ff6b6b]/30 text-center">
          <p className="text-2xl font-bold text-[#ff6b6b]">{streak}</p>
          <p className="text-xs text-gray-500">Day Streak</p>
        </div>
        <div className="bg-white rounded-xl p-3 border-2 border-[#ff6b6b]/30 text-center">
          <p className="text-2xl font-bold text-[#ff6b6b]">{totalCalories}</p>
          <p className="text-xs text-gray-500">Cal Burned</p>
        </div>
        <div className="bg-white rounded-xl p-3 border-2 border-[#ff6b6b]/30 text-center">
          <p className="text-2xl font-bold text-[#ff6b6b]">{totalMinutes}</p>
          <p className="text-xs text-gray-500">Minutes</p>
        </div>
      </div>

      {/* Weekly Chart */}
      <div className="bg-white rounded-xl p-4 border-2 border-[#ff6b6b]/30">
        <h3 className="font-semibold text-gray-700 mb-3">This Week</h3>
        <div className="h-40">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklyData}>
              <XAxis dataKey="day" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
              />
              <Bar dataKey="calories" fill="#ff6b6b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Workouts */}
      <div className="bg-white rounded-xl p-4 border-2 border-[#ff6b6b]/30">
        <h3 className="font-semibold text-gray-700 mb-3">Recent Workouts</h3>
        <div className="space-y-3">
          {workouts.slice(0, 8).map((w) => (
            <div key={w.id} className="flex items-center gap-3 p-2 bg-[#ff6b6b]/5 rounded-lg">
              <span className="text-xl">🏋️</span>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-700">{w.name}</p>
                <p className="text-xs text-gray-400">{new Date(w.date).toLocaleDateString()}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-[#ff6b6b]">{w.calories_burned} cal</p>
                <p className="text-xs text-gray-400">{w.minutes} min</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
