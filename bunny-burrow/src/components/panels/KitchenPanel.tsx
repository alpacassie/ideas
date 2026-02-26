import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import type { Energy, Food } from '../../lib/supabase';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

export default function KitchenPanel() {
  const [energyData, setEnergyData] = useState<Energy[]>([]);
  const [foods, setFoods] = useState<Food[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      const [energyRes, foodsRes] = await Promise.all([
        supabase.from('energy').select('*').order('date', { ascending: false }).limit(7),
        supabase.from('foods').select('*').limit(50),
      ]);
      setEnergyData(energyRes.data || []);
      setFoods(foodsRes.data || []);
      setLoading(false);
    }
    fetchData();
  }, []);

  if (loading) {
    return <div className="text-center py-8 text-gray-500">Loading...</div>;
  }

  const today = energyData[0];
  const todayIntake = today?.intake as Record<string, number> | undefined;

  // Calculate today's macros from intake
  let totalCalories = 0;
  let totalProtein = 0;
  let totalCarbs = 0;
  let totalFat = 0;

  if (todayIntake) {
    Object.entries(todayIntake).forEach(([foodId, quantity]) => {
      const food = foods.find((f) => f.id === Number(foodId));
      if (food && quantity) {
        totalCalories += food.calories * quantity;
        totalProtein += food.protein * quantity;
        totalCarbs += food.carbs * quantity;
        totalFat += food.fat * quantity;
      }
    });
  }

  const macroData = [
    { name: 'Protein', value: totalProtein, color: '#ff6b6b' },
    { name: 'Carbs', value: totalCarbs, color: '#87ceeb' },
    { name: 'Fat', value: totalFat, color: '#ffd700' },
  ];

  // Get food names from intake
  const todayFoods = todayIntake
    ? Object.entries(todayIntake).map(([foodId, qty]) => {
        const food = foods.find((f) => f.id === Number(foodId));
        return { name: food?.name || 'Unknown', qty, calories: (food?.calories || 0) * qty };
      })
    : [];

  return (
    <div className="space-y-6">
      {/* Today's Summary */}
      <div className="bg-white rounded-xl p-4 border-2 border-[#98d8c8]/30">
        <h3 className="font-semibold text-gray-700 mb-2">Today's Intake</h3>
        <p className="text-3xl font-bold text-[#98d8c8]">{Math.round(totalCalories)} cal</p>
      </div>

      {/* Macro Breakdown */}
      <div className="bg-white rounded-xl p-4 border-2 border-[#98d8c8]/30">
        <h3 className="font-semibold text-gray-700 mb-3">Macros</h3>
        <div className="flex items-center gap-4">
          <div className="w-32 h-32">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={macroData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={30}
                  outerRadius={50}
                >
                  {macroData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex-1 space-y-2">
            {macroData.map((m) => (
              <div key={m.name} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: m.color }} />
                <span className="text-sm text-gray-600">{m.name}</span>
                <span className="text-sm font-medium text-gray-800 ml-auto">{Math.round(m.value)}g</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* What I Ate Today */}
      <div className="bg-white rounded-xl p-4 border-2 border-[#98d8c8]/30">
        <h3 className="font-semibold text-gray-700 mb-3">Food Log</h3>
        {todayFoods.length > 0 ? (
          <div className="space-y-2">
            {todayFoods.map((food, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                <div className="flex items-center gap-2">
                  <span>🍽️</span>
                  <span className="text-sm text-gray-700">{food.name}</span>
                  {food.qty > 1 && <span className="text-xs text-gray-400">×{food.qty}</span>}
                </div>
                <span className="text-sm text-gray-500">{Math.round(food.calories)} cal</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-400 text-center py-4">No food logged today</p>
        )}
      </div>

      {/* Recent Foods Database */}
      <div className="bg-white rounded-xl p-4 border-2 border-[#98d8c8]/30">
        <h3 className="font-semibold text-gray-700 mb-3">Food Database</h3>
        <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto">
          {foods.slice(0, 12).map((f) => (
            <div key={f.id} className="text-xs bg-[#98d8c8]/10 rounded-lg p-2">
              <p className="font-medium text-gray-700 truncate">{f.name}</p>
              <p className="text-gray-400">{f.calories} cal</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
