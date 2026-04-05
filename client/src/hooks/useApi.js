import axios from 'axios';
import { useState, useEffect, useCallback } from 'react';

const API_BASE_URL = 'http://localhost:5000/api';

export function useSales() {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [dataDate, setDataDate] = useState(null);

  const fetchSales = useCallback(async (refresh = false) => {
    setLoading(true);
    try {
      const url = `${API_BASE_URL}/sales${refresh ? '?refresh=true' : ''}`;
      const response = await axios.get(url);
      setSales(response.data);
      setDataDate(new Date());
      setError(null);
      return response.data;
    } catch (err) {
      setError(err.message);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const addSale = useCallback(async (saleData) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/sales`, saleData);
      setSales((currentSales) => [...currentSales, response.data]);
      return response.data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  const updateSale = useCallback(async (id, saleData) => {
    try {
      const response = await axios.put(`${API_BASE_URL}/sales/${id}`, saleData);
      setSales((currentSales) => currentSales.map((sale) => sale.id === id ? response.data : sale));
      return response.data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  const deleteSale = useCallback(async (id) => {
    try {
      await axios.delete(`${API_BASE_URL}/sales/${id}`);
      setSales((currentSales) => currentSales.filter((sale) => sale.id !== id));
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  useEffect(() => {
    // Initial fetch only - no continuous refresh
    fetchSales();
  }, [fetchSales]);

  return { 
    sales, 
    loading, 
    error, 
    fetchSales, 
    addSale, 
    updateSale, 
    deleteSale,
    dataDate
  };
}

export function useAnalytics() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [dataDate, setDataDate] = useState(null);

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/analytics`);
      setAnalytics(response.data);
      setDataDate(new Date());
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Initial fetch only - no continuous refresh
    fetchAnalytics();
  }, [fetchAnalytics]);

  return { 
    analytics, 
    loading, 
    error, 
    refetch: fetchAnalytics,
    dataDate
  };
}

export function useConnectionStatus() {
  const [connectionStatus, setConnectionStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  const checkConnection = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/connection`);
      setConnectionStatus(response.data);
    } catch (err) {
      setConnectionStatus({
        source: 'unknown',
        message: 'Failed to check connection',
        error: err.message
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkConnection();
  }, [checkConnection]);

  return { connectionStatus, loading, refetch: checkConnection };
}

export function useApi() {
  const getData = useCallback(async (endpoint) => {
    try {
      const response = await axios.get(`${API_BASE_URL}${endpoint}`);
      return response.data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }, []);

  const postData = useCallback(async (endpoint, data) => {
    try {
      const response = await axios.post(`${API_BASE_URL}${endpoint}`, data);
      return response.data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }, []);

  const putData = useCallback(async (endpoint, data) => {
    try {
      const response = await axios.put(`${API_BASE_URL}${endpoint}`, data);
      return response.data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }, []);

  const deleteData = useCallback(async (endpoint) => {
    try {
      const response = await axios.delete(`${API_BASE_URL}${endpoint}`);
      return response.data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }, []);

  return {
    getData,
    postData,
    putData,
    deleteData
  };
}
