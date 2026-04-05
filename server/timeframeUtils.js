// Utility functions for filtering sales data by timeframe

function getDateKey(date) {
  return date.toISOString().split('T')[0]; // YYYY-MM-DD
}

function getWeekKey(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  const dayNum = d.getDay() === 0 ? 6 : d.getDay() - 1;
  d.setDate(d.getDate() - dayNum);
  return d.toISOString().split('T')[0]; // Monday of the week
}

function getMonthKey(date) {
  const d = new Date(date);
  return d.toISOString().substring(0, 7); // YYYY-MM
}

function getQuarterKey(date) {
  const d = new Date(date);
  const quarter = Math.floor(d.getMonth() / 3) + 1;
  return `${d.getFullYear()}-Q${quarter}`;
}

function getYearKey(date) {
  return new Date(date).getFullYear().toString();
}

// Get date from ISO string
function parseDate(dateString) {
  if (!dateString) return new Date();
  
  // Try parsing as-is first (ISO format or already valid)
  let date = new Date(dateString);
  
  // If invalid, try replacing space with T for ISO format (e.g., "2026-03-31 10:04:59" → "2026-03-31T10:04:59")
  if (isNaN(date.getTime())) {
    const isoString = String(dateString).replace(' ', 'T');
    date = new Date(isoString);
  }
  
  return isNaN(date.getTime()) ? new Date() : date;
}

// Filter sales by specific date
function filterByDay(sales, dateString) {
  const targetDate = getDateKey(parseDate(dateString));
  return sales.filter(sale => {
    const saleDate = getDateKey(parseDate(sale.time));
    return saleDate === targetDate;
  });
}

// Filter sales by week
function filterByWeek(sales, dateString) {
  const targetWeek = getWeekKey(parseDate(dateString));
  return sales.filter(sale => {
    const saleWeek = getWeekKey(parseDate(sale.time));
    return saleWeek === targetWeek;
  });
}

// Filter sales by month
function filterByMonth(sales, monthString) {
  // monthString format: YYYY-MM
  const targetMonth = monthString.substring(0, 7);
  return sales.filter(sale => {
    const saleMonth = getMonthKey(parseDate(sale.time));
    return saleMonth === targetMonth;
  });
}

// Filter sales by quarter
function filterByQuarter(sales, quarterString) {
  const targetQuarter = quarterString;
  return sales.filter(sale => {
    const saleQuarter = getQuarterKey(parseDate(sale.time));
    return saleQuarter === targetQuarter;
  });
}

// Filter sales by year
function filterByYear(sales, yearString) {
  const targetYear = yearString;
  return sales.filter(sale => {
    const saleYear = getYearKey(parseDate(sale.time));
    return saleYear === targetYear;
  });
}

// Filter sales by date range
function filterByDateRange(sales, startDate, endDate) {
  const start = parseDate(startDate).getTime();
  const end = parseDate(endDate).getTime();
  return sales.filter(sale => {
    const saleTime = parseDate(sale.time).getTime();
    return saleTime >= start && saleTime <= end;
  });
}

// Get all unique days in sales data
function getUniqueDays(sales) {
  const days = new Set();
  sales.forEach(sale => {
    days.add(getDateKey(parseDate(sale.time)));
  });
  return Array.from(days).sort();
}

// Get all unique weeks in sales data
function getUniqueWeeks(sales) {
  const weeks = new Set();
  sales.forEach(sale => {
    weeks.add(getWeekKey(parseDate(sale.time)));
  });
  return Array.from(weeks).sort();
}

// Get all unique months in sales data
function getUniqueMonths(sales) {
  const months = new Set();
  sales.forEach(sale => {
    months.add(getMonthKey(parseDate(sale.time)));
  });
  return Array.from(months).sort();
}

// Get all unique quarters in sales data
function getUniqueQuarters(sales) {
  const quarters = new Set();
  sales.forEach(sale => {
    quarters.add(getQuarterKey(parseDate(sale.time)));
  });
  return Array.from(quarters).sort();
}

// Get all unique years in sales data
function getUniqueYears(sales) {
  const years = new Set();
  sales.forEach(sale => {
    years.add(getYearKey(parseDate(sale.time)));
  });
  return Array.from(years).sort();
}

// Calculate analytics for filtered sales
function calculateAnalytics(sales) {
  const summary = {
    totalSales: sales.length,
    totalRevenue: sales.reduce((sum, s) => sum + (parseFloat(s.value_total) || 0), 0),
    totalQuantity: sales.reduce((sum, s) => sum + (s.quantity || 1), 0),
    avgSaleValue: sales.length > 0 ? sales.reduce((sum, s) => sum + (parseFloat(s.value_total) || 0), 0) / sales.length : 0
  };

  const byCategory = {};
  sales.forEach(sale => {
    const category = sale.category || 'Necunoscut';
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

  const byPaymentMethod = {};
  sales.forEach(sale => {
    const paymentMethod = sale.payment_method || 'Necunoscut';
    if (!byPaymentMethod[paymentMethod]) {
      byPaymentMethod[paymentMethod] = { count: 0, revenue: 0 };
    }
    byPaymentMethod[paymentMethod].count += 1;
    byPaymentMethod[paymentMethod].revenue += parseFloat(sale.value_total) || 0;
  });

  return { summary, byCategory, byCity, byPaymentMethod };
}

module.exports = {
  // Date key functions
  getDateKey,
  getWeekKey,
  getMonthKey,
  getQuarterKey,
  getYearKey,
  parseDate,
  
  // Filter functions
  filterByDay,
  filterByWeek,
  filterByMonth,
  filterByQuarter,
  filterByYear,
  filterByDateRange,
  
  // Get unique timeframes
  getUniqueDays,
  getUniqueWeeks,
  getUniqueMonths,
  getUniqueQuarters,
  getUniqueYears,
  
  // Analytics calculation
  calculateAnalytics
};
