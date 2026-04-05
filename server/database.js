const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Load backup manager for fallback and backup creation
const backupManager = require('./backupManager');

const DATA_FILE = path.join(__dirname, '../data/sales.json');

// ============ CACHING MECHANISM ============
const CACHE_DURATION = 25000; // 25 seconds - refresh before frontend's 30 second interval
let cachedOrders = null;
let cacheTimestamp = 0;
let dataFileMtime = 0;

function isCacheValid() {
  return cachedOrders && (Date.now() - cacheTimestamp < CACHE_DURATION);
}

function setCacheOrders(orders) {
  cachedOrders = orders;
  cacheTimestamp = Date.now();
}

function getCachedOrders() {
  if (isCacheValid()) {
    return cachedOrders;
  }
  return null;
}

// ============ LOCAL DATABASE FUNCTIONS ============
function getAllSalesLocal() {
  try {
    const stats = fs.statSync(DATA_FILE);
    const data = fs.readFileSync(DATA_FILE, 'utf-8');
    dataFileMtime = stats.mtimeMs;
    return JSON.parse(data).sales || [];
  } catch (error) {
    console.error('Error reading sales data:', error);
    return [];
  }
}

function saveSalesLocal(sales) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify({ sales }, null, 2), 'utf-8');
    const stats = fs.statSync(DATA_FILE);
    dataFileMtime = stats.mtimeMs;
    return true;
  } catch (error) {
    console.error('Error saving sales data:', error);
    return false;
  }
}

function getSaleByIdLocal(id) {
  const sales = getAllSalesLocal();
  return sales.find(sale => sale.id === parseInt(id) || sale.id === String(id));
}

function createSaleLocal(saleData) {
  const sales = getAllSalesLocal();
  const newId = sales.length > 0 ? Math.max(...sales.map(s => parseInt(s.id) || 0)) + 1 : 1;
  const newSale = {
    id: newId,
    ...saleData,
    date: new Date().toISOString().split('T')[0]
  };
  sales.push(newSale);
  saveSalesLocal(sales);
  return newSale;
}

function updateSaleLocal(id, saleData) {
  const sales = getAllSalesLocal();
  const index = sales.findIndex(sale => sale.id === parseInt(id) || sale.id === String(id));
  if (index === -1) return null;
  sales[index] = { ...sales[index], ...saleData };
  saveSalesLocal(sales);
  return sales[index];
}

function deleteSaleLocal(id) {
  const sales = getAllSalesLocal();
  const filteredSales = sales.filter(sale => sale.id !== parseInt(id) && sale.id !== String(id));
  if (filteredSales.length === sales.length) return false;
  saveSalesLocal(filteredSales);
  return true;
}

// ============ UNIFIED DATABASE INTERFACE ============
// These functions automatically use external API or local database with caching

async function getAllSales(refreshExternal = false) {
  if (refreshExternal) {
    await refreshSalesFromExternal();
  }

  // Invalidate cache when file changed externally
  try {
    const stats = fs.statSync(DATA_FILE);
    if (stats.mtimeMs !== dataFileMtime) {
      cachedOrders = null;
      cacheTimestamp = 0;
    }
  } catch (error) {
    console.error('Error checking sales file mtime:', error.message);
  }

  // Check cache first
  const cached = getCachedOrders();
  if (cached) {
    return cached;
  }

  const orders = getAllSalesLocal();
  setCacheOrders(orders);
  return orders;
}

const externalApi = require('./externalApi');

function getLatestDateFromSales(sales) {
  if (!Array.isArray(sales) || sales.length === 0) return null;
  const allDates = sales
    .map(sale => sale.time && sale.time.substring(0, 10))
    .filter(Boolean)
    .sort((a, b) => (a > b ? 1 : -1));
  return allDates.length ? allDates[allDates.length - 1] : null;
}

async function refreshSalesFromExternal() {
  // If no API token is configured, keep local data
  if (!process.env.EXTERNAL_API_TOKEN || process.env.EXTERNAL_API_TOKEN.trim() === '') {
    return {
      success: false,
      message: 'External API token not configured',
      latestDate: getLatestDateFromSales(getAllSalesLocal())
    };
  }

  try {
    const apiOrders = await externalApi.getAllOrders();
    const currentSales = getAllSalesLocal();
    const mergedById = {};

    currentSales.forEach(sale => {
      mergedById[String(sale.id)] = sale;
    });

    apiOrders.forEach(order => {
      mergedById[String(order.id)] = {
        ...mergedById[String(order.id)] || {},
        ...order
      };
    });

    const mergedSales = Object.values(mergedById)
      .sort((a, b) => {
        if (!a.time || !b.time) return 0;
        return new Date(a.time) - new Date(b.time);
      })
      .map((sale, index) => ({ ...sale, _index: index }));

    saveSalesLocal(mergedSales);
    setCacheOrders(mergedSales);

    return {
      success: true,
      mergedCount: mergedSales.length,
      latestDate: getLatestDateFromSales(mergedSales)
    };
  } catch (error) {
    console.error('Error refreshing from external API:', error.message);
    return {
      success: false,
      error: error.message,
      latestDate: getLatestDateFromSales(getAllSalesLocal())
    };
  }
}

async function getSaleById(id) {
  return getSaleByIdLocal(id);
}

async function createSale(saleData) {
  const result = createSaleLocal(saleData);
  cachedOrders = null; // Invalidate cache
  return result;
}

async function updateSale(id, saleData) {
  const result = updateSaleLocal(id, saleData);
  cachedOrders = null; // Invalidate cache
  return result;
}

async function deleteSale(id) {
  const result = deleteSaleLocal(id);
  cachedOrders = null; // Invalidate cache
  return result;
}

// ============ PRODUCT EXTRACTION FUNCTION ============
function extractProductsFromString(productsString) {
  // Format: |Nr. 1|Cat: clasa2|Cod unic: F10546|Cantitate: 36|Pret total: 171.72|
  // Can have multiple products separated by |Nr. N|
  const products = [];
  
  if (!productsString) return products;

  // Split by |Nr. and process each product block
  const productBlocks = productsString.split('|Nr. ').filter(block => block.trim());
  
  productBlocks.forEach(block => {
    const lines = block.split('|').filter(line => line.trim());
    const product = {};
    
    lines.forEach(line => {
      const [key, value] = line.split(':').map(s => s.trim());
      if (key && value) {
        product[key] = value;
      }
    });
    
    // Normalize field names
    const normalized = {
      numero: product['Nr'] || product['numero'] || '',
      categoria: product['Cat'] || product['categoria'] || '',
      cod_unic: product['Cod unic'] || product['cod_unic'] || '',
      cod_producator: product['Cod producator'] || product['cod_producator'] || '',
      pret_unitar: parseFloat(product['Pret unitar'] || 0) || 0,
      cantitate: parseInt(product['Cantitate'] || 1) || 1,
      pret_total: parseFloat(product['Pret total'] || 0) || 0
    };
    
    if (normalized.cod_unic) {
      products.push(normalized);
    }
  });
  
  return products;
}

function aggregateProductsSold(sales) {
  const productsMap = {};
  
  sales.forEach(sale => {
    const extractedProducts = extractProductsFromString(sale.products);
    extractedProducts.forEach(product => {
      const key = product.cod_unic;
      if (!productsMap[key]) {
        productsMap[key] = {
          cod_unic: product.cod_unic,
          cod_producator: product.cod_producator,
          categoria: product.categoria,
          pret_unitar: product.pret_unitar,
          cantitate_totala: 0,
          vanzari: 0,
          valoare_totala: 0
        };
      }
      productsMap[key].cantitate_totala += product.cantitate;
      productsMap[key].vanzari += 1;
      productsMap[key].valoare_totala += product.pret_total;
    });
  });
  
  return Object.values(productsMap).sort((a, b) => b.cantitate_totala - a.cantitate_totala);
}

async function getProductsSold() {
  const sales = await getAllSales();
  return aggregateProductsSold(sales);
}

// ============ ANALYTICS FUNCTIONS ============
function getAnalyticsFromSales(sales) {
  const summary = {
    totalSales: sales.length,
    totalRevenue: sales.reduce((sum, s) => sum + (parseFloat(s.value_total) || 0), 0),
    totalQuantity: sales.reduce((sum, s) => sum + (s.quantity || 1), 0),
    avgSaleValue: sales.length > 0 ? sales.reduce((sum, s) => sum + (parseFloat(s.value_total) || 0), 0) / sales.length : 0
  };

  const byCategory = {};
  sales.forEach(sale => {
    const category = sale.category || 'Other';
    if (!byCategory[category]) {
      byCategory[category] = { count: 0, revenue: 0 };
    }
    byCategory[category].count += 1;
    byCategory[category].revenue += parseFloat(sale.value_total) || 0;
  });

  const byCity = {};
  sales.forEach(sale => {
    const city = sale.billing_city || 'Necunoscut';
    if (!byCity[city]) {
      byCity[city] = { count: 0, revenue: 0 };
    }
    byCity[city].count += 1;
    byCity[city].revenue += parseFloat(sale.value_total) || 0;
  });

  const byMonth = {};
  sales.forEach(sale => {
    const month = sale.time ? sale.time.substring(0, 7) : new Date().toISOString().substring(0, 7);
    if (!byMonth[month]) {
      byMonth[month] = { count: 0, revenue: 0 };
    }
    byMonth[month].count += 1;
    byMonth[month].revenue += parseFloat(sale.value_total) || 0;
  });

  const byPaymentMethod = {};
  sales.forEach(sale => {
    const paymentMethod = sale.payment_method || 'Necunoscut';
    if (!byPaymentMethod[paymentMethod]) {
      byPaymentMethod[paymentMethod] = { count: 0, revenue: 0 };
    }
    byPaymentMethod[paymentMethod].count += 1;
    byPaymentMethod[paymentMethod].revenue += parseFloat(sale.value_total) || 0;
  });

  return { summary, byCategory, byCity, byMonth, byPaymentMethod };
}

async function getAnalytics() {
  const sales = await getAllSales();
  return getAnalyticsFromSales(sales);
}

async function getConnectionInfo() {
  return {
    source: 'local-json',
    message: 'Using Local JSON Database'
  };
}

module.exports = {
  getAllSales,
  getSaleById,
  createSale,
  updateSale,
  deleteSale,
  getAnalytics,
  getAnalyticsFromSales,
  getProductsSold,
  getConnectionInfo,
  refreshSalesFromExternal,
  getLatestDateFromSales,
  // Local versions available if needed
  getAllSalesLocal,
  saveSalesLocal,
  getSaleByIdLocal,
  createSaleLocal,
  updateSaleLocal,
  deleteSaleLocal
};
