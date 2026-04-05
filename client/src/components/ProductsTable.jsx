import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

export function ProductsTable({ selectedDate = '2026-04-01', refreshVersion }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [sortField, setSortField] = useState('cantitate_totala');
  const [sortOrder, setSortOrder] = useState('desc');

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const response = await axios.get(`${API_BASE_URL}/analytics/by-day/${selectedDate}`);
        setProducts(response.data.products || []);
        setError(null);
      } catch (err) {
        setError(err.message);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [selectedDate, refreshVersion]);

  const sortedProducts = [...products].sort((a, b) => {
    let aVal = a[sortField];
    let bVal = b[sortField];

    if (typeof aVal === 'number' && typeof bVal === 'number') {
      return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
    }

    const comparison = aVal > bVal ? 1 : -1;
    return sortOrder === 'asc' ? comparison : -comparison;
  });

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  if (loading) {
    return <div className="loading">Se incarca produsele...</div>;
  }

  if (error) {
    return <div className="error">Eroare: {error}</div>;
  }

  if (products.length === 0) {
    return <div className="loading">Nu sunt produse vandute in {selectedDate}</div>;
  }

  return (
    <div className="table-container">
      <h3>Produse Vandute ({products.length})</h3>
      <table className="sales-table">
        <thead>
          <tr>
            <th onClick={() => handleSort('cod_unic')}>
              Cod Produs {sortField === 'cod_unic' && (sortOrder === 'asc' ? '↑' : '↓')}
            </th>
            <th onClick={() => handleSort('cod_producator')}>
              Producator {sortField === 'cod_producator' && (sortOrder === 'asc' ? '↑' : '↓')}
            </th>
            <th onClick={() => handleSort('categoria')}>
              Categorie {sortField === 'categoria' && (sortOrder === 'asc' ? '↑' : '↓')}
            </th>
            <th onClick={() => handleSort('pret_unitar')}>
              Pret Unitar {sortField === 'pret_unitar' && (sortOrder === 'asc' ? '↑' : '↓')}
            </th>
            <th onClick={() => handleSort('cantitate_totala')}>
              Cantitate Totala {sortField === 'cantitate_totala' && (sortOrder === 'asc' ? '↑' : '↓')}
            </th>
            <th onClick={() => handleSort('vanzari')}>
              Numar Vanzari {sortField === 'vanzari' && (sortOrder === 'asc' ? '↑' : '↓')}
            </th>
            <th onClick={() => handleSort('valoare_totala')}>
              Valoare Totala {sortField === 'valoare_totala' && (sortOrder === 'asc' ? '↑' : '↓')}
            </th>
          </tr>
        </thead>
        <tbody>
          {sortedProducts.map(product => (
            <tr key={product.cod_unic}>
              <td>{product.cod_unic}</td>
              <td>{product.cod_producator || 'N/A'}</td>
              <td>{product.categoria}</td>
              <td className="price">{parseFloat(product.pret_unitar).toFixed(2)} RON</td>
              <td>{product.cantitate_totala}</td>
              <td>{product.vanzari}</td>
              <td className="price">{parseFloat(product.valoare_totala).toFixed(2)} RON</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
