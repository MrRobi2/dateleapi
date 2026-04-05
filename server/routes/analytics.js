const express = require('express');
const router = express.Router();
const db = require('../database');
const timeframeUtils = require('../timeframeUtils');
const backupManager = require('../backupManager');

// Helper to extract products from string
function extractProductsFromString(productsString) {
  const products = [];
  if (!productsString) return products;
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

// Helper to aggregate products sold in filtered data
function aggregateProductsSold(sales) {
  const productsMap = {};
  sales.forEach(sale => {
    const products = extractProductsFromString(sale.products);
    products.forEach(product => {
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

// Get sales summary
router.get('/summary', async (req, res) => {
  try {
    const { summary } = await db.getAnalytics();
    res.json(summary);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get totals by category
router.get('/totals', async (req, res) => {
  try {
    const { byCategory } = await db.getAnalytics();
    const formatted = Object.entries(byCategory).map(([category, data]) => ({
      category,
      ...data
    }));
    res.json(formatted);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get monthly growth data
router.get('/growth', async (req, res) => {
  try {
    const { byMonth } = await db.getAnalytics();
    const formatted = Object.entries(byMonth).map(([month, data]) => ({
      month,
      ...data
    })).sort((a, b) => a.month.localeCompare(b.month));
    res.json(formatted);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all analytics
router.get('/', async (req, res) => {
  try {
    const analytics = await db.getAnalytics();
    res.json(analytics);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============ TIMEFRAME FILTERING ENDPOINTS ============

// Get data by specific day
router.get('/by-day/:date', async (req, res) => {
  try {
    const requestedDate = req.params.date;
    const currentSales = await db.getAllSales();
    const backup = backupManager.getBackupByDate(requestedDate);
    const backupSales = backup?.data || [];
    const filteredBackupSales = timeframeUtils.filterByDay(backupSales, requestedDate);

    let filteredSales;

    if (filteredBackupSales.length > 0) {
      console.log(`✓ Using backup for ${requestedDate} (${filteredBackupSales.length} orders)`);
      filteredSales = filteredBackupSales;
    } else {
      console.log(`📡 No matching backup data for ${requestedDate}, using current data`);
      filteredSales = timeframeUtils.filterByDay(currentSales, requestedDate);
    }

    const analytics = timeframeUtils.calculateAnalytics(filteredSales);
    const products = aggregateProductsSold(filteredSales);
    res.json({ ...analytics, products, filteredCount: filteredSales.length });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get data by specific week
router.get('/by-week/:date', async (req, res) => {
  try {
    const sales = await db.getAllSales();
    const filteredSales = timeframeUtils.filterByWeek(sales, req.params.date);
    const analytics = timeframeUtils.calculateAnalytics(filteredSales);
    const products = aggregateProductsSold(filteredSales);
    res.json({ ...analytics, products, filteredCount: filteredSales.length });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get data by specific month
router.get('/by-month/:month', async (req, res) => {
  try {
    const sales = await db.getAllSales();
    const filteredSales = timeframeUtils.filterByMonth(sales, req.params.month);
    const analytics = timeframeUtils.calculateAnalytics(filteredSales);
    const products = aggregateProductsSold(filteredSales);
    res.json({ ...analytics, products, filteredCount: filteredSales.length });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get data by specific quarter
router.get('/by-quarter/:quarter', async (req, res) => {
  try {
    const sales = await db.getAllSales();
    const filteredSales = timeframeUtils.filterByQuarter(sales, req.params.quarter);
    const analytics = timeframeUtils.calculateAnalytics(filteredSales);
    const products = aggregateProductsSold(filteredSales);
    res.json({ ...analytics, products, filteredCount: filteredSales.length });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get data by specific year
router.get('/by-year/:year', async (req, res) => {
  try {
    const sales = await db.getAllSales();
    const filteredSales = timeframeUtils.filterByYear(sales, req.params.year);
    const analytics = timeframeUtils.calculateAnalytics(filteredSales);
    const products = aggregateProductsSold(filteredSales);
    res.json({ ...analytics, products, filteredCount: filteredSales.length });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get data by date range
router.get('/by-range/:startDate/:endDate', async (req, res) => {
  try {
    const sales = await db.getAllSales();
    const filteredSales = timeframeUtils.filterByDateRange(sales, req.params.startDate, req.params.endDate);
    const analytics = timeframeUtils.calculateAnalytics(filteredSales);
    const products = aggregateProductsSold(filteredSales);
    res.json({ ...analytics, products, filteredCount: filteredSales.length });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all available timeframes
router.get('/timeframes/available', async (req, res) => {
  try {
    const sales = await db.getAllSales();
    res.json({
      days: timeframeUtils.getUniqueDays(sales),
      weeks: timeframeUtils.getUniqueWeeks(sales),
      months: timeframeUtils.getUniqueMonths(sales),
      quarters: timeframeUtils.getUniqueQuarters(sales),
      years: timeframeUtils.getUniqueYears(sales)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============ PRODUCT-SPECIFIC TIMEFRAME ENDPOINTS ============

// Get product performance by day
router.get('/product/:productId/by-day/:date', async (req, res) => {
  try {
    const sales = await db.getAllSales();
    const filteredSales = timeframeUtils.filterByDay(sales, req.params.date);
    const products = aggregateProductsSold(filteredSales);
    const product = products.find(p => p.cod_unic === req.params.productId);
    
    if (!product) {
      return res.status(404).json({ error: 'Product not found for this date' });
    }
    
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get product performance by week
router.get('/product/:productId/by-week/:date', async (req, res) => {
  try {
    const sales = await db.getAllSales();
    const filteredSales = timeframeUtils.filterByWeek(sales, req.params.date);
    const products = aggregateProductsSold(filteredSales);
    const product = products.find(p => p.cod_unic === req.params.productId);
    
    if (!product) {
      return res.status(404).json({ error: 'Product not found for this week' });
    }
    
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get product performance by month
router.get('/product/:productId/by-month/:month', async (req, res) => {
  try {
    const sales = await db.getAllSales();
    const filteredSales = timeframeUtils.filterByMonth(sales, req.params.month);
    const products = aggregateProductsSold(filteredSales);
    const product = products.find(p => p.cod_unic === req.params.productId);
    
    if (!product) {
      return res.status(404).json({ error: 'Product not found for this month' });
    }
    
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get product timeline (performance across all timeframes)
router.get('/product/:productId/timeline/:timeframe', async (req, res) => {
  try {
    const sales = await db.getAllSales();
    const { timeframe } = req.params;
    const { productId } = req.params;
    
    let timeline = [];
    
    if (timeframe === 'daily') {
      const days = timeframeUtils.getUniqueDays(sales);
      timeline = days.map(day => {
        const filtered = timeframeUtils.filterByDay(sales, day);
        const products = aggregateProductsSold(filtered);
        const product = products.find(p => p.cod_unic === productId);
        return {
          period: day,
          ...product || { cantitate_totala: 0, vanzari: 0, valoare_totala: 0 }
        };
      });
    } else if (timeframe === 'weekly') {
      const weeks = timeframeUtils.getUniqueWeeks(sales);
      timeline = weeks.map(week => {
        const filtered = timeframeUtils.filterByWeek(sales, week);
        const products = aggregateProductsSold(filtered);
        const product = products.find(p => p.cod_unic === productId);
        return {
          period: week,
          ...product || { cantitate_totala: 0, vanzari: 0, valoare_totala: 0 }
        };
      });
    } else if (timeframe === 'monthly') {
      const months = timeframeUtils.getUniqueMonths(sales);
      timeline = months.map(month => {
        const filtered = timeframeUtils.filterByMonth(sales, month);
        const products = aggregateProductsSold(filtered);
        const product = products.find(p => p.cod_unic === productId);
        return {
          period: month,
          ...product || { cantitatea_totala: 0, vanzari: 0, valoare_totala: 0 }
        };
      });
    }
    
    res.json({ productId, timeframe, timeline });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Compare multiple timeframes
router.post('/compare-timeframes', async (req, res) => {
  try {
    const { timeframes } = req.body; // Array of {type: 'day'|'week'|'month', value: '2024-01-15'}
    const sales = await db.getAllSales();
    
    const comparison = timeframes.map(tf => {
      let filtered;
      if (tf.type === 'day') {
        filtered = timeframeUtils.filterByDay(sales, tf.value);
      } else if (tf.type === 'week') {
        filtered = timeframeUtils.filterByWeek(sales, tf.value);
      } else if (tf.type === 'month') {
        filtered = timeframeUtils.filterByMonth(sales, tf.value);
      } else if (tf.type === 'quarter') {
        filtered = timeframeUtils.filterByQuarter(sales, tf.value);
      } else if (tf.type === 'year') {
        filtered = timeframeUtils.filterByYear(sales, tf.value);
      }
      
      const analytics = timeframeUtils.calculateAnalytics(filtered || []);
      return {
        ...tf,
        analytics
      };
    });
    
    res.json(comparison);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get API versions for date range
router.get('/versions', (req, res) => {
  try {
    const backupManager = require('../backupManager');
    const allBackups = backupManager.getAllBackups();
    
    // Group backups by date
    const versionsByDate = {};
    allBackups.forEach(backup => {
      if (!versionsByDate[backup.dateKey]) {
        versionsByDate[backup.dateKey] = [];
      }
      versionsByDate[backup.dateKey].push(backup);
    });
    
    res.json({
      versionsByDate,
      uniqueDates: Object.keys(versionsByDate).sort().reverse()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Compare two API versions
router.get('/versions/compare', (req, res) => {
  try {
    const backupManager = require('../backupManager');
    const { date1, date2 } = req.query;
    
    // If no dates specified, use today and yesterday
    let today = date1;
    let yesterday = date2;
    
    if (!today || !yesterday) {
      const now = new Date();
      today = now.toISOString().split('T')[0];
      
      const prevDay = new Date(now);
      prevDay.setDate(prevDay.getDate() - 1);
      yesterday = prevDay.toISOString().split('T')[0];
    }
    
    const backup1 = backupManager.getBackupByDate(today);
    const backup2 = backupManager.getBackupByDate(yesterday);
    
    if (!backup1 || !backup2) {
      return res.status(404).json({
        error: 'One or both date backups not found',
        today: backup1 ? 'Found' : 'Not found',
        yesterday: backup2 ? 'Found' : 'Not found'
      });
    }
    
    // Calculate comparison metrics
    const data1 = backup1.data || [];
    const data2 = backup2.data || [];
    
    const metrics1 = {
      date: today,
      count: data1.length,
      revenue: data1.reduce((sum, sale) => sum + (parseFloat(sale.value_total) || 0), 0),
      avgOrderValue: data1.length > 0 ? data1.reduce((sum, sale) => sum + (parseFloat(sale.value_total) || 0), 0) / data1.length : 0
    };
    
    const metrics2 = {
      date: yesterday,
      count: data2.length,
      revenue: data2.reduce((sum, sale) => sum + (parseFloat(sale.value_total) || 0), 0),
      avgOrderValue: data2.length > 0 ? data2.reduce((sum, sale) => sum + (parseFloat(sale.value_total) || 0), 0) / data2.length : 0
    };
    
    // Calculate differences
    const comparison = {
      current: metrics1,
      previous: metrics2,
      changes: {
        orderCountChange: metrics1.count - metrics2.count,
        orderCountChangePercent: metrics2.count > 0 ? ((metrics1.count - metrics2.count) / metrics2.count * 100).toFixed(2) : 100,
        revenueChange: (metrics1.revenue - metrics2.revenue).toFixed(2),
        revenueChangePercent: metrics2.revenue > 0 ? ((metrics1.revenue - metrics2.revenue) / metrics2.revenue * 100).toFixed(2) : 100,
        avgOrderValueChange: (metrics1.avgOrderValue - metrics2.avgOrderValue).toFixed(2)
      },
      details: {
        newOrders: data1.filter(order => !data2.find(o => o.id === order.id)),
        removedOrders: data2.filter(order => !data1.find(o => o.id === order.id)),
        commonOrders: data1.filter(order => data2.find(o => o.id === order.id))
      }
    };
    
    res.json(comparison);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get daily progress - revenue by day
router.get('/daily-progress', async (req, res) => {
  try {
    const sales = await db.getAllSales();
    
    // Group sales by day
    const dailyData = {};
    sales.forEach(sale => {
      const dateStr = sale.time.substring(0, 10); // Extract YYYY-MM-DD
      if (!dailyData[dateStr]) {
        dailyData[dateStr] = {
          date: dateStr,
          orders: 0,
          revenue: 0,
          revenue_total: 0
        };
      }
      dailyData[dateStr].orders += 1;
      dailyData[dateStr].revenue_total += parseFloat(sale.value_total || 0);
    });
    
    // Convert to array and sort by date
    const progress = Object.values(dailyData)
      .map(day => ({
        ...day,
        revenue_total: parseFloat(day.revenue_total.toFixed(2))
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
    
    res.json(progress);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
