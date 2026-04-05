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

export function CategoryBarChart({ data, title = 'Comenzi pe Oras' }) {
  if (!data || data.length === 0) {
    return <div className="chart-container"><p>Fara date disponibile</p></div>;
  }

  return (
    <div className="chart-container">
      <h3>{title}</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="category" />
          <YAxis />
          <Tooltip formatter={(value) => `${value} RON`} />
          <Legend />
          <Bar dataKey="revenue" fill="#8884d8" name="Valoare (RON)" />
          <Bar dataKey="count" fill="#82ca9d" name="Nr. comenzi" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
