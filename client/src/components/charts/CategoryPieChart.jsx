import React from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Legend,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82ca9d'];

export function CategoryPieChart({ data }) {
  if (!data || data.length === 0) {
    return <div className="chart-container"><p>Fara date disponibile</p></div>;
  }

  const chartData = data.map(item => ({
    name: item.category,
    value: parseFloat(item.revenue) || 0
  })).filter(item => item.value > 0);

  return (
    <div className="chart-container">
      <h3>Distributie Valoare</h3>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, value }) => `${name}: ${value.toFixed(2)} RON`}
            outerRadius={100}
            fill="#8884d8"
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip formatter={(value) => `${value.toFixed(2)} RON`} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
