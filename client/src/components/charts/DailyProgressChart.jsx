import React, { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

export function DailyProgressChart({ selectedDate, refreshVersion }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDailyProgress();
  }, [selectedDate, refreshVersion]);

  const fetchDailyProgress = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/analytics/daily-progress`);
      const progressData = Array.isArray(response.data) ? response.data : [];
      const filteredData = selectedDate
        ? progressData.filter((entry) => entry.date <= selectedDate)
        : progressData;

      setData(filteredData);

      setError(null);
    } catch (err) {
      console.error('❌ Error fetching daily progress:', err.message);
      setError('Failed to load daily progress data');
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="chart-container">Loading...</div>;
  }

  if (error) {
    return <div className="chart-container error">{error}</div>;
  }

  if (!data || data.length === 0) {
    return <div className="chart-container">No data available</div>;
  }

  return (
    <div className="chart-container">
      <h3>Progres zilnic</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis 
            dataKey="date" 
            style={{ fontSize: '12px' }}
          />
          <YAxis 
            label={{ value: 'Revenue (RON)', angle: -90, position: 'insideLeft' }}
          />
          <Tooltip 
            formatter={(value) => `${typeof value === 'number' ? value.toFixed(2) : value} RON`}
            labelFormatter={(label) => `Date: ${label}`}
          />
          <Legend />
          <Line 
            type="monotone" 
            dataKey="revenue_total" 
            stroke="#8884d8" 
            strokeWidth={2}
            name="Daily Revenue"
            connectNulls
            dot={{ fill: '#8884d8', r: 4 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
