const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

// Import routes
const salesRoutes = require('./routes/sales');
const analyticsRoutes = require('./routes/analytics');
const db = require('./database');
const backupScheduler = require('./backupScheduler');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Routes
app.use('/api/sales', salesRoutes);
app.use('/api/analytics', analyticsRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running', timestamp: new Date().toISOString() });
});

// Connection info endpoint
app.get('/api/connection', async (req, res) => {
  try {
    const info = await db.getConnectionInfo();
    res.json(info);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Sync latest data from external API (if configured)
app.post('/api/sync-latest', async (req, res) => {
  try {
    const result = await db.refreshSalesFromExternal();
    const latestDate = result.latestDate || db.getLatestDateFromSales(await db.getAllSales());
    res.json({ ...result, latestDate });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Backup endpoints
app.get('/api/backups', (req, res) => {
  try {
    const backupManager = require('./backupManager');
    const backups = backupManager.getAllBackups();
    res.json({ backups });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/backups/latest', (req, res) => {
  try {
    const backupManager = require('./backupManager');
    const backup = backupManager.getLatestBackup();
    if (!backup) {
      return res.status(404).json({ error: 'No backups found' });
    }
    res.json(backup);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/backups/today', (req, res) => {
  try {
    const backupManager = require('./backupManager');
    const backup = backupManager.getTodaysBackup();
    if (!backup) {
      return res.status(404).json({ error: 'No backup for today' });
    }
    res.json(backup);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/backups/date/:dateKey', (req, res) => {
  try {
    const backupManager = require('./backupManager');
    const backup = backupManager.getBackupByDate(req.params.dateKey);
    if (!backup) {
      return res.status(404).json({ error: `No backup found for date: ${req.params.dateKey}` });
    }
    res.json(backup);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/backups/manual', async (req, res) => {
  try {
    await backupScheduler.manualBackup();
    const backupManager = require('./backupManager');
    const backup = backupManager.getLatestBackup();
    res.json({ success: true, backup });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/backups/scheduler/status', (req, res) => {
  try {
    const status = backupScheduler.getSchedulerStatus();
    res.json(status);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(PORT, async () => {
  console.log(`\n🚀 Server is running on http://localhost:${PORT}`);
  console.log(`\n📊 API Documentation:`);
  console.log(`  GET  /api/sales - Get all sales`);
  console.log(`  GET  /api/sales/:id - Get a specific sale`);
  console.log(`  POST /api/sales - Create a new sale`);
  console.log(`  PUT  /api/sales/:id - Update a sale`);
  console.log(`  DELETE /api/sales/:id - Delete a sale`);
  console.log(`  GET  /api/analytics - Get all analytics`);
  console.log(`  GET  /api/analytics/summary - Get sales summary`);
  console.log(`  GET  /api/analytics/totals - Get totals by category`);
  console.log(`  GET  /api/analytics/growth - Get monthly growth`);
  console.log(`  GET  /api/connection - Get connection info`);
  console.log(`  GET  /api/health - Health check`);
  console.log(`\n📦 Backup Endpoints:`);
  console.log(`  GET  /api/backups - Get all backups list`);
  console.log(`  GET  /api/backups/latest - Get latest backup`);
  console.log(`  GET  /api/backups/today - Get today's backup`);
  console.log(`  GET  /api/backups/date/:dateKey - Get backup by date (YYYY-MM-DD)`);
  console.log(`  POST /api/backups/manual - Trigger manual backup`);
  console.log(`  GET  /api/backups/scheduler/status - Get scheduler status`);
  
  const connInfo = await db.getConnectionInfo();
  console.log(`\n🔌 Database Connection: ${connInfo.message}`);
  
  // Start backup scheduler - always enabled to protect local sales data
  console.log('\n🔄 Initializing backup system...');
  backupScheduler.startScheduler();
});

