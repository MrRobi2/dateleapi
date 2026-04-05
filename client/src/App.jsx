import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Dashboard } from './components/Dashboard';
import { SalesTable } from './components/SalesTable';
import { ProductsTable } from './components/ProductsTable';
import { ConnectionStatus } from './components/ConnectionStatus';
import { useSales, useAnalytics } from './hooks/useApi';
import { exportToExcel } from './utils/excelExport';
import './App.css';

const API_BASE_URL = 'http://localhost:5000/api';

const getYesterdayDate = () => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().split('T')[0];
};

function App() {
  const { sales, loading: salesLoading, deleteSale, fetchSales, dataDate: salesDataDate } = useSales();
  const { analytics, loading: analyticsLoading, refetch: refetchAnalytics, dataDate: analyticsDataDate } = useAnalytics();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedDate, setSelectedDate] = useState(''); // Shared date state
  const [isAutoDate, setIsAutoDate] = useState(true);
  const [refreshVersion, setRefreshVersion] = useState(0);

  const getLatestDateFromSales = (salesData) => {
    const availableDates = [...new Set((salesData || []).map((sale) => sale.time && sale.time.substring(0, 10)).filter(Boolean))]
      .sort((a, b) => (a > b ? 1 : -1));

    return availableDates.length > 0 ? availableDates[availableDates.length - 1] : '';
  };

  useEffect(() => {
    let isMounted = true;

    const syncData = async () => {
      let latestAvailableDate = '';

      try {
        const syncResp = await axios.post(`${API_BASE_URL}/sync-latest`);
        latestAvailableDate = syncResp.data?.latestDate || '';
      } catch (error) {
        console.warn('Sync latest failed:', error.message);
      }

      try {
        const refreshedSales = await fetchSales(false);
        await refetchAnalytics();

        if (!isMounted) {
          return;
        }

        const resolvedDate = latestAvailableDate || getLatestDateFromSales(refreshedSales);

        if (!selectedDate) {
          setSelectedDate(resolvedDate || getYesterdayDate());
        } else if (isAutoDate && resolvedDate) {
          setSelectedDate(resolvedDate);
        }

        setRefreshVersion((current) => current + 1);
      } catch (error) {
        console.warn('Local refresh failed:', error.message);
      }
    };

    setSelectedDate((currentDate) => currentDate || getYesterdayDate());
    setIsAutoDate(true);

    syncData();

    return () => {
      isMounted = false;
    };
  }, [fetchSales, refetchAnalytics]);

  useEffect(() => {
    if (!isAutoDate || !sales || sales.length === 0) return;

    const targetDate = getLatestDateFromSales(sales) || getYesterdayDate();

    if (targetDate && targetDate !== selectedDate) {
      setSelectedDate(targetDate);
    }
  }, [sales, selectedDate, isAutoDate]);

  const handleDeleteSale = async (id) => {
    await deleteSale(id);
    refetchAnalytics();
  };

  const handleExportExcel = () => {
    if (!sales || sales.length === 0) {
      alert('Nu sunt date disponibile pentru export');
      return;
    }
    exportToExcel(sales, analytics);
  };

  const formatDataDate = (date) => {
    if (!date) return 'Data necunoscuta';
    
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    const dataDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const yesterdayDay = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate());
    
    if (dataDay.getTime() === yesterdayDay.getTime()) {
      return 'ieri';
    } else {
      return date.toLocaleDateString('ro-RO', { year: 'numeric', month: 'long', day: 'numeric' });
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <div>
            <h1>Baza de date API - Sistem Comenzi</h1>
            <p>Baza de date interactiva</p>
          </div>
          <ConnectionStatus />
        </div>
      </header>

      <nav className="app-nav">
        <button
          className={`nav-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          📊 Tablou
        </button>
        <button
          className={`nav-btn ${activeTab === 'sales' ? 'active' : ''}`}
          onClick={() => setActiveTab('sales')}
        >
          📋 Comenzi
        </button>
        <button
          className={`nav-btn ${activeTab === 'products' ? 'active' : ''}`}
          onClick={() => setActiveTab('products')}
        >
          📦 Produse
        </button>
        <button
          className="nav-btn export-btn"
          onClick={handleExportExcel}
          title="Exporta toate datele in format Excel"
        >
          ⬇ Exporta in EXCEL
        </button>
      </nav>

      <main className="app-main">
        {activeTab === 'dashboard' && (
          <>
            <div className="update-info">
              Baza de date actualizată: {formatDataDate(analyticsDataDate)}
            </div>
            {analyticsLoading ? <div className="loading">Se incarca tabloul...</div> : <Dashboard analytics={analytics} selectedDate={selectedDate} refreshVersion={refreshVersion} onDateChange={(value) => { setSelectedDate(value); setIsAutoDate(false); }} />}
          </>
        )}
        
        {activeTab === 'sales' && (
          <div className="sales-section">
            <div className="update-info">
              Baza de date actualizată: {formatDataDate(salesDataDate)}
            </div>
            <div className="date-picker-section" style={{ marginBottom: '20px', textAlign: 'center' }}>
              <label style={{ marginRight: '10px', fontWeight: '500' }}>Selecteaza Data:</label>
              <input 
                type="date" 
                value={selectedDate}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  setIsAutoDate(false);
                }}
                style={{ padding: '8px 12px', borderRadius: '4px', border: '1px solid #ccc' }}
              />
            </div>
            <h2>Comenzi</h2>
            {salesLoading ? (
              <div className="loading">Se incarca comenzile...</div>
            ) : (
              <SalesTable onDelete={handleDeleteSale} selectedDate={selectedDate} refreshVersion={refreshVersion} />
            )}
          </div>
        )}
        
        {activeTab === 'products' && (
          <div className="products-section">
            <div className="date-picker-section" style={{ marginBottom: '20px', textAlign: 'center' }}>
              <label style={{ marginRight: '10px', fontWeight: '500' }}>Selecteaza Data:</label>
              <input 
                type="date" 
                value={selectedDate}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  setIsAutoDate(false);
                }}
                style={{ padding: '8px 12px', borderRadius: '4px', border: '1px solid #ccc' }}
              />
            </div>
            <h2>Produse</h2>
            <ProductsTable selectedDate={selectedDate} refreshVersion={refreshVersion} />
          </div>
        )}
      </main>

      <footer className="app-footer">
        <p>© 2026 NumLit Education. Toate drepturile rezervate.</p>
      </footer>
    </div>
  );
}

export default App;
