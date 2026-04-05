import React, { useState, useEffect } from 'react';
import axios from 'axios';

export function SalesTable({ onDelete, selectedDate, refreshVersion }) {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [sortField, setSortField] = useState('time');
  const [sortOrder, setSortOrder] = useState('desc');

  useEffect(() => {
    async function fetchSalesByDate() {
      setLoading(true);
      setError(null);
      try {
        const response = await axios.get(`http://localhost:5000/api/sales/by-date/${selectedDate}`);
        setSales(response.data);
      } catch (err) {
        setError('Eroare la încărcarea comenzilor');
        setSales([]);
      } finally {
        setLoading(false);
      }
    }
    if (selectedDate) {
      fetchSalesByDate();
    }
  }, [selectedDate, refreshVersion]);

  const getCustomerName = (sale) => {
    return `${sale.contact_firstname || ''} ${sale.contact_lastname || ''}`.trim() || 'N/A';
  };

  const getStatusColor = (status) => {
    if (!status) return '#999';
    if (status.includes('livrare')) return '#4caf50'; // Green
    if (status.includes('asteptare')) return '#ff9800'; // Orange
    if (status.includes('finalizata')) return '#2196f3'; // Blue
    return '#999'; // Gray
  };

  const sortedSales = [...sales].sort((a, b) => {
    let aVal = a[sortField];
    let bVal = b[sortField];

    if (sortField === 'value_total') {
      aVal = parseFloat(aVal) || 0;
      bVal = parseFloat(bVal) || 0;
    }

    const comparison = aVal > bVal ? 1 : -1;
    return sortOrder === 'asc' ? comparison : -comparison;
  });

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  return (
    <div className="table-container">
      <h3>Comenzi ({sales.length})</h3>
      {loading ? (
        <div style={{ padding: '20px', textAlign: 'center', color: '#999' }}>Se încarcă comenzile...</div>
      ) : error ? (
        <div style={{ padding: '20px', textAlign: 'center', color: 'red' }}>{error}</div>
      ) : sales.length === 0 ? (
        <div style={{ padding: '20px', textAlign: 'center', color: '#999' }}>
          Nu sunt comenzi pentru {selectedDate}
        </div>
      ) : (
        <table className="sales-table">
          <thead>
            <tr>
              <th onClick={() => handleSort('time')}>
                Data {sortField === 'time' && (sortOrder === 'asc' ? '↑' : '↓')}
              </th>
            <th onClick={() => handleSort('contact_firstname')}>
              Client {sortField === 'contact_firstname' && (sortOrder === 'asc' ? '↑' : '↓')}
            </th>
            <th onClick={() => handleSort('billing_city')}>
              Oras {sortField === 'billing_city' && (sortOrder === 'asc' ? '↑' : '↓')}
            </th>
            <th onClick={() => handleSort('status')}>
              Status {sortField === 'status' && (sortOrder === 'asc' ? '↑' : '↓')}
            </th>
            <th onClick={() => handleSort('value_total')}>
              Valoare RON {sortField === 'value_total' && (sortOrder === 'asc' ? '↑' : '↓')}
            </th>
            <th onClick={() => handleSort('payment_method')}>
              Plata {sortField === 'payment_method' && (sortOrder === 'asc' ? '↑' : '↓')}
            </th>
            <th>Actiuni</th>
          </tr>
        </thead>
        <tbody>
          {sortedSales.map(sale => (
            <tr key={sale.id}>
              <td>{new Date(sale.time).toLocaleDateString('ro-RO')}</td>
              <td>{getCustomerName(sale)}</td>
              <td>{sale.billing_city || 'N/A'}</td>
              <td>
                <span className="status-badge" style={{ backgroundColor: getStatusColor(sale.status) }}>
                  {sale.status || 'N/A'}
                </span>
              </td>
              <td className="price">{parseFloat(sale.value_total).toFixed(2)} RON</td>
              <td>{sale.payment_method || 'N/A'}</td>
              <td>
                <button onClick={() => onDelete(sale.id)} className="delete-btn">Sterge</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      )}
    </div>
  );
}
