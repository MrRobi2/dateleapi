import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

export function ProductCategoryChart({ data }) {
  if (!data || data.length === 0) {
    return <div className="chart-container"><p>Fara date disponibile</p></div>;
  }

  const chartData = data.map(item => ({
    category: item.category,
    count: item.count || 0
  }));

  return (
    <div className="chart-container">
      <h3>Categorii Produse Vandute</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="category" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="count" fill="#8884d8" name="Numar Comenzi" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
