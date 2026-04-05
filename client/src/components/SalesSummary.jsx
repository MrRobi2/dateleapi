import React from 'react';

export function SalesSummary({ summary }) {
  if (!summary) {
    return <div className="summary-container"><p>Se incarca...</p></div>;
  }

  return (
    <div className="summary-container">
      <div className="summary-card">
        <h4>Total Comenzi</h4>
        <p className="summary-value">{summary.totalSales}</p>
      </div>
      <div className="summary-card">
        <h4>Valoare Totala</h4>
        <p className="summary-value">{summary.totalRevenue.toFixed(2)} RON</p>
      </div>
      <div className="summary-card">
        <h4>Cantitate Produse</h4>
        <p className="summary-value">{summary.totalQuantity}</p>
      </div>
      <div className="summary-card">
        <h4>Valoare Medie</h4>
        <p className="summary-value">{summary.avgSaleValue.toFixed(2)} RON</p>
      </div>
    </div>
  );
}
