# Timeframe Analysis & Product Comparison Guide

## Overview

The application now includes comprehensive timeframe filtering and product comparison features that allow you to:
- **View data by timeframe**: Filter sales data by day, week, month, quarter, or year
- **Compare multiple periods**: Compare analytics between different timeframes
- **Track product performance**: See when products sold the most and the least (daily, weekly, or monthly timeline)

## Features

### 1. Timeframe Selector

The **Timeframe Selector** component appears at the top of the dashboard and lets you view all data filtered by a specific timeframe.

**How to use:**
1. Click one of the timeframe buttons: 📅 Ziua, 📊 Săptămână, 📈 Lună, 📉 Trimestru, 🎯 An
2. Select a specific period from the dropdown (e.g., January 2024)
3. All charts and analytics will automatically update to show data for that period

**Available views:**
- **Day (Ziua)**: View sales for a specific day
- **Week (Săptămână)**: View sales for a full week (Monday-Sunday)
- **Month (Lună)**: View sales for a specific month
- **Quarter (Trimestru)**: View sales for a quarter (Q1, Q2, Q3, Q4)
- **Year (An)**: View sales for a full year

**What updates:**
- Sales summary (total sales, revenue, quantity, average)
- All charts and visualizations
- Category breakdown
- Products sold

### 2. Comparison View

The **Comparison View** lets you compare multiple timeframes side-by-side to identify trends and growth patterns.

**How to use:**
1. Scroll to the "📊 Compară Perioade" section
2. Select the first timeframe type (day, week, month, quarter, year) and its value
3. Select the second timeframe (and optionally more by clicking "+ Adaugă o perioadă")
4. Click "Compară" button
5. View the comparison table with metrics and percentage changes

**What it shows:**
- Side-by-side comparison of:
  - Total sales count
  - Total revenue (RON)
  - Quantity sold
  - Average sale value
  - Percentage change between periods
- Category-by-category breakdown for each period
- Highlighted growth or decline percentages

**Example comparisons:**
- Compare last month vs. this month: See month-over-month growth
- Compare Q1 vs. Q2: See quarterly trends
- Compare specific days: Identify best/worst sales days
- Compare year-over-year: See annual growth (use full years)

### 3. Product Timeline

The **Product Timeline** feature shows when individual products were sold the most and the least.

**How to use:**
1. Scroll to "📈 Chronologie Produs" section
2. Select a product from the "Selectează Produs" dropdown
3. Choose timeline view: Zilnic (daily), Săptămânal (weekly), or Lunar (monthly)
4. Click "🔄 Încarcă Timeline" to load the data

**What it shows:**
- **Chart**: Line graph showing quantity and value over time
- **Timeline cards**: Click through each period to see:
  - Quantity sold
  - Number of sales
  - Total value (RON)
- **Summary stats**: Total quantity, total sales, total value, and average per period
- **Product info**: Code, category, unit price

**Finding best/worst performers:**
- High peaks in the chart = Best selling periods
- Low/zero values = Periods with no sales
- Identify seasonal patterns and trends

## API Endpoints

All timeframe filtering is powered by these backend endpoints:

### Single Timeframe Endpoints

**Get data by day:**
```
GET /api/analytics/by-day/YYYY-MM-DD
```

**Get data by week:**
```
GET /api/analytics/by-week/YYYY-MM-DD
```
(Use Monday of the week)

**Get data by month:**
```
GET /api/analytics/by-month/YYYY-MM
```

**Get data by quarter:**
```
GET /api/analytics/by-quarter/YYYY-Q1
```

**Get data by year:**
```
GET /api/analytics/by-year/YYYY
```

**Get data by date range:**
```
GET /api/analytics/by-range/START-DATE/END-DATE
```

### Available Timeframes

Get all available timeframes in your data:
```
GET /api/analytics/timeframes/available
```

Returns:
```json
{
  "days": ["2024-01-15", "2024-01-16", ...],
  "weeks": ["2024-01-15", "2024-01-22", ...],
  "months": ["2024-01", "2024-02", ...],
  "quarters": ["2024-Q1", "2024-Q2", ...],
  "years": ["2023", "2024", ...]
}
```

### Product-Specific Endpoints

**Product performance on specific day:**
```
GET /api/analytics/product/{productId}/by-day/YYYY-MM-DD
```

**Product performance in specific week:**
```
GET /api/analytics/product/{productId}/by-week/YYYY-MM-DD
```

**Product performance in specific month:**
```
GET /api/analytics/product/{productId}/by-month/YYYY-MM
```

**Product timeline (daily, weekly, or monthly):**
```
GET /api/analytics/product/{productId}/timeline/{daily|weekly|monthly}
```

### Comparison Endpoint

**Compare multiple timeframes:**
```
POST /api/analytics/compare-timeframes
```

Request body:
```json
{
  "timeframes": [
    { "type": "month", "value": "2024-01" },
    { "type": "month", "value": "2024-02" }
  ]
}
```

## Use Cases

### 1. Monthly Performance Review
- Use **Timeframe Selector** to view each month
- Check sales trends
- Identify best and worst months

### 2. Week-over-Week Analysis
- Use **Comparison View**
- Select two consecutive weeks
- Identify which week performed better

### 3. Product Sales Strategy
- Use **Product Timeline** with monthly view
- See which products had seasonal peaks
- Determine reorder quantities based on monthly patterns

### 4. Year-over-Year Growth
- Use **Comparison View**
- Compare same months from different years
- Calculate annual growth rates
- Identify improving/declining trends

### 5. Best/Worst Sales Day
- Use **Comparison View**
- Compare specific days
- Find your best and worst sales days
- Plan promotions around peak days

### 6. Product Launch Tracking
- Use **Product Timeline** with weekly view
- Track how new products perform in first weeks
- Compare to other similar products
- Adjust inventory based on real performance

## Keyboard Shortcuts

- **Timeframe buttons**: Click with mouse or keyboard navigation
- **Dropdown selections**: Use arrow keys to navigate
- **Load buttons**: Press Enter or click

## Performance Tips

1. **Limit comparisons**: Comparing more than 4 timeframes may be slow
2. **Use appropriate timeframes**: 
   - Daily for recent data (last month)
   - Monthly for longer periods
   - Quarterly/yearly for annual reviews
3. **Filter before comparing**: Use timeframe selector first to focus area
4. **Export data**: If you need offline analysis, use browser's save feature

## Data Interpretation

### Understanding Metrics

- **Total Sales (Vânzări)**: Count of sales transactions
- **Revenue (Venituri)**: Total money from sales in RON
- **Quantity (Cantitate)**: Total items sold
- **Avg Sale Value (Vânzare Medie)**: Average money per transaction
- **Change %**: Percentage increase/decrease vs. previous period

### Color Indicators

- **Green ↑**: Positive growth/improvement
- **Red ↓**: Negative growth/decline
- **Purple/Blue**: Default data display

### Reading Timelines

- **Peak hours**: Tallest points = highest sales volume
- **Zero days**: Products not sold during this period
- **Trend line**: Visual slope shows overall direction

## Troubleshooting

### Data Not Appearing
1. Check if the timeframe has sales data
2. Verify product exists and was sold in selected period
3. Try a different timeframe that might have data

### Comparison Not Loading
1. Ensure both periods are selected with values
2. Check that values are in correct format (YYYY-MM-DD, YYYY-MM, etc.)
3. Try comparing with a different timeframe type

### Timeline Shows Empty
1. Product may not have been sold in any period with chosen timeframe
2. Try switching to a broader timeframe (daily → weekly → monthly)
3. Select a different product to test

## Frontend Components

The feature is built with these React components:

- **TimeframeSelector.jsx**: Handles timeframe selection
- **ComparisonView.jsx**: Compare multiple timeframes
- **ProductTimeline.jsx**: Product performance timeline
- **Dashboard.jsx**: Updated to include all features

CSS files:
- **TimeframeSelector.css**: Timeframe button styling
- **ComparisonView.css**: Comparison table styling
- **ProductTimeline.css**: Timeline chart styling

## Backend Components

- **timeframeUtils.js**: Core filtering and calculation logic
- **analytics.js** (routes): API endpoints for all features
- **database.js**: Data retrieval and analysis

All utilities support:
- Flexible date parsing
- Multiple timeframe types
- Product aggregation
- Comparative analytics

## Future Enhancements

Potential features to add:
- Export comparison to CSV/PDF
- Automated alerts for performance drops
- Predictive analysis based on trends
- Custom date range selection
- Product category timeline comparison
- Geographic sales analysis (if data available)
- Forecasting based on historical data
