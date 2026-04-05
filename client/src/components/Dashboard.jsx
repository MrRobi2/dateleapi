import React, { useState, useEffect } from 'react';
import { CategoryBarChart } from './charts/CategoryBarChart';
import { CategoryPieChart } from './charts/CategoryPieChart';
import { ProductCategoryChart } from './charts/ProductCategoryChart';
import { PaymentMethodChart } from './charts/PaymentMethodChart';
import { DailyProgressChart } from './charts/DailyProgressChart';
import { SalesSummary } from './SalesSummary';
import { useApi } from '../hooks/useApi';

export function Dashboard({ analytics, selectedDate, refreshVersion, onDateChange }) {
  const [dateAnalytics, setDateAnalytics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { getData } = useApi();

  // Load analytics for selected date
  useEffect(() => {
    if (!selectedDate) {
      return;
    }

    let isMounted = true;

    const loadDateAnalytics = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getData(`/analytics/by-day/${selectedDate}`);
        if (isMounted) {
          setDateAnalytics(data);
        }
      } catch (error) {
        if (isMounted) {
          setDateAnalytics(null);
          if (error.response?.status === 404) {
            setError(`No data found for ${selectedDate}. Try 2026-04-01 or 2026-04-02`);
          } else {
            setError(`Error: ${error.message}`);
          }
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadDateAnalytics();
    
    return () => {
      isMounted = false; // Cleanup
    };
  }, [selectedDate, getData, refreshVersion]);

  if (!analytics) {
    return <div className="dashboard"><p>Se incarca tabloul...</p></div>;
  }

  // Use date analytics if available, otherwise use full analytics
  const displayAnalytics = dateAnalytics || analytics;

  const categoryData = Object.entries(displayAnalytics.byCategory || {}).map(([category, data]) => ({
    category: category || 'Necunoscut',
    ...data
  }));

  const cityData = Object.entries(displayAnalytics.byCity || {}).map(([city, data]) => ({
    category: city || 'Necunoscut',
    ...data
  }));

  const paymentMethodData = Object.entries(displayAnalytics.byPaymentMethod || {}).map(([paymentMethod, data]) => ({
    payment_method: paymentMethod,
    ...data
  }));

  return (
    <div className="dashboard">
      <div className="date-picker-section" style={{ marginBottom: '20px', textAlign: 'center' }}>
        <label style={{ marginRight: '10px', fontWeight: '500' }}>Selecteaza Data:</label>
        <input 
          type="date" 
          value={selectedDate}
          onChange={(e) => onDateChange(e.target.value)}
          style={{ padding: '8px 12px', borderRadius: '4px', border: '1px solid #ccc' }}
        />
      </div>

      {loading ? (
        <div className="loading-message">Se încarcă datele...</div>
      ) : error ? (
        <div style={{ padding: '20px', background: '#ffebee', border: '1px solid #f44336', borderRadius: '4px', color: '#c62828', marginBottom: '20px' }}>
          ⚠️ {error}
        </div>
      ) : (
        <>
          <SalesSummary summary={displayAnalytics.summary || analytics.summary} />

          <div className="charts-grid">
            <DailyProgressChart selectedDate={selectedDate} refreshVersion={refreshVersion} />
            <CategoryBarChart 
              data={cityData} 
              title="Comenzi pe Oras"
            />
            <ProductCategoryChart 
              data={categoryData}
            />
            <PaymentMethodChart data={paymentMethodData} />
            <CategoryPieChart data={categoryData} />
          </div>
        </>
      )}
    </div>
  );
}
