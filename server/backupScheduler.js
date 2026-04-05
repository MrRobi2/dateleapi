const backupManager = require('./backupManager');
const db = require('./database');

// Track if scheduler is running
let schedulerRunning = false;
let nextBackupTime = null;

// Calculate next backup time (midnight)
function getNextMidnight() {
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);
  return tomorrow;
}

// Get time until next backup in milliseconds
function getTimeUntilNextBackup() {
  const next = getNextMidnight();
  const now = new Date();
  return next.getTime() - now.getTime();
}

// Execute backup task
async function executeBackup() {
  try {
    console.log(`\n📦 Starting backup task at ${new Date().toISOString()}`);
    
    // Get orders from local database
    const sales = await db.getAllSales();
    const result = backupManager.createBackup(sales, {
      source: 'local_database',
      trigger: 'daily_midnight'
    });
    
    if (result.success) {
      console.log(`📦 Backup completed successfully: ${result.ordersCount} orders backed up`);
    } else {
      console.error(`❌ Backup failed: ${result.error}`);
    }
  } catch (error) {
    console.error(`❌ Backup task error: ${error.message}`);
  }
}

// Initialize the scheduler
function startScheduler() {
  if (schedulerRunning) {
    console.log('⏰ Backup scheduler is already running');
    return;
  }
  
  schedulerRunning = true;
  nextBackupTime = getNextMidnight();
  
  console.log(`\n⏰ Backup scheduler started`);
  console.log(`   Next backup: ${nextBackupTime.toLocaleString()}`);
  
  scheduleNextBackup();
}

// Schedule the next backup
function scheduleNextBackup() {
  const timeUntilBackup = getTimeUntilNextBackup();
  
  // Clear any existing timeout
  if (global.backupScheduleTimeout) {
    clearTimeout(global.backupScheduleTimeout);
  }
  
  global.backupScheduleTimeout = setTimeout(async () => {
    await executeBackup();
    nextBackupTime = getNextMidnight();
    console.log(`   Next backup: ${nextBackupTime.toLocaleString()}`);
    scheduleNextBackup();
  }, timeUntilBackup);
  
  console.log(`   Time until next backup: ${Math.round(timeUntilBackup / 1000 / 60)} minutes`);
}

// Stop the scheduler
function stopScheduler() {
  if (global.backupScheduleTimeout) {
    clearTimeout(global.backupScheduleTimeout);
    global.backupScheduleTimeout = null;
  }
  schedulerRunning = false;
  console.log('⏰ Backup scheduler stopped');
}

// Get scheduler status
function getSchedulerStatus() {
  return {
    running: schedulerRunning,
    nextBackupTime: nextBackupTime ? nextBackupTime.toISOString() : null,
    timeUntilNextBackup: schedulerRunning ? getTimeUntilNextBackup() : null
  };
}

// Manual backup trigger
async function manualBackup() {
  console.log(`\n📦 Manual backup triggered at ${new Date().toISOString()}`);
  await executeBackup();
}

module.exports = {
  startScheduler,
  stopScheduler,
  manualBackup,
  getSchedulerStatus,
  executeBackup
};
