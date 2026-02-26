import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import type { Energy } from '../../lib/supabase';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';

export default function ClinicPanel() {
  const [energyData, setEnergyData] = useState<Energy[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      const { data } = await supabase
        .from('energy')
        .select('*')
        .order('date', { ascending: false })
        .limit(14);
      setEnergyData(data || []);
      setLoading(false);
    }
    fetchData();
  }, []);

  if (loading) {
    return <div className="text-center py-8 text-gray-500">Loading...</div>;
  }

  const today = energyData[0];
  const chartData = energyData
    .slice(0, 7)
    .reverse()
    .map((e) => ({
      day: new Date(e.date).toLocaleDateString('en-US', { weekday: 'short' }),
      readiness: e.readiness || 0,
      hrv: e.hrv || 0,
      activity: e.activity || 0,
    }));

  const avgReadiness = energyData.length
    ? Math.round(energyData.reduce((s, e) => s + (e.readiness || 0), 0) / energyData.length)
    : 0;

  const avgHrv = energyData.length
    ? Math.round(energyData.reduce((s, e) => s + (e.hrv || 0), 0) / energyData.length)
    : 0;

  // Mood frequency
  const moodCounts = energyData.reduce((acc, e) => {
    (e.mood || []).forEach((m: string) => {
      acc[m] = (acc[m] || 0) + 1;
    });
    return acc;
  }, {} as Record<string, number>);

  const topMoods = Object.entries(moodCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  const moodEmojis: Record<string, string> = {
    happy: '😊',
    calm: '😌',
    energetic: '⚡',
    tired: '😴',
    stressed: '😰',
    focused: '🎯',
    anxious: '😟',
    relaxed: '😎',
    motivated: '💪',
    grateful: '🙏',
  };

  const formatSleep = (start: string, end: string) => {
    if (!start || !end) return 'N/A';
    const startTime = new Date(`2000-01-01T${start}`);
    const endTime = new Date(`2000-01-01T${end}`);
    let hours = (endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60);
    if (hours < 0) hours += 24;
    return `${hours.toFixed(1)}h`;
  };

  return (
    <div className="space-y-6">
      {/* Today's Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-xl p-4 border-2 border-[#dda0dd]/30 text-center">
          <p className="text-3xl font-bold text-[#dda0dd]">{today?.readiness || '--'}</p>
          <p className="text-xs text-gray-500">Readiness</p>
        </div>
        <div className="bg-white rounded-xl p-4 border-2 border-[#dda0dd]/30 text-center">
          <p className="text-3xl font-bold text-[#dda0dd]">{today?.hrv || '--'}</p>
          <p className="text-xs text-gray-500">HRV</p>
        </div>
        <div className="bg-white rounded-xl p-4 border-2 border-[#dda0dd]/30 text-center">
          <p className="text-3xl font-bold text-[#dda0dd]">{formatSleep(today?.sleep_start, today?.sleep_end)}</p>
          <p className="text-xs text-gray-500">Sleep</p>
        </div>
        <div className="bg-white rounded-xl p-4 border-2 border-[#dda0dd]/30 text-center">
          <p className="text-3xl font-bold text-[#dda0dd]">{today?.activity || '--'}</p>
          <p className="text-xs text-gray-500">Activity</p>
        </div>
      </div>

      {/* Readiness Trend */}
      <div className="bg-white rounded-xl p-4 border-2 border-[#dda0dd]/30">
        <h3 className="font-semibold text-gray-700 mb-3">Readiness Trend</h3>
        <div className="h-32">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <XAxis dataKey="day" tick={{ fontSize: 10 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
              <Tooltip
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
              />
              <Line type="monotone" dataKey="readiness" stroke="#dda0dd" strokeWidth={2} dot={{ fill: '#dda0dd' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <p className="text-xs text-gray-400 text-center mt-2">14-day avg: {avgReadiness}</p>
      </div>

      {/* HRV Trend */}
      <div className="bg-white rounded-xl p-4 border-2 border-[#dda0dd]/30">
        <h3 className="font-semibold text-gray-700 mb-3">HRV Trend</h3>
        <div className="h-32">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <XAxis dataKey="day" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
              />
              <Line type="monotone" dataKey="hrv" stroke="#98d8c8" strokeWidth={2} dot={{ fill: '#98d8c8' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <p className="text-xs text-gray-400 text-center mt-2">14-day avg: {avgHrv}</p>
      </div>

      {/* Mood Trends */}
      <div className="bg-white rounded-xl p-4 border-2 border-[#dda0dd]/30">
        <h3 className="font-semibold text-gray-700 mb-3">Top Moods</h3>
        <div className="flex flex-wrap gap-2">
          {topMoods.map(([mood, count]) => (
            <div key={mood} className="flex items-center gap-1 bg-[#dda0dd]/10 px-3 py-1.5 rounded-full">
              <span>{moodEmojis[mood] || '😐'}</span>
              <span className="text-sm text-gray-700">{mood}</span>
              <span className="text-xs text-gray-400">({count})</span>
            </div>
          ))}
        </div>
      </div>

      {/* Today's Notes */}
      {today?.notes && (
        <div className="bg-white rounded-xl p-4 border-2 border-[#dda0dd]/30">
          <h3 className="font-semibold text-gray-700 mb-2">Today's Notes</h3>
          <p className="text-sm text-gray-600">{today.notes}</p>
        </div>
      )}
    </div>
  );
}
