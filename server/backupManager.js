const fs = require('fs');
const path = require('path');

const BACKUPS_DIR = path.join(__dirname, '../data/backups');
const BACKUP_INDEX_FILE = path.join(BACKUPS_DIR, 'backup-index.json');
const MAX_BACKUPS = 30; // Keep last 30 days of backups

// Ensure backups directory exists
function ensureBackupsDir() {
  if (!fs.existsSync(BACKUPS_DIR)) {
    fs.mkdirSync(BACKUPS_DIR, { recursive: true });
  }
}

// Get timestamp in YYYY-MM-DD-HH-mm-ss format
function getTimestamp() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  return `${year}-${month}-${day}-${hours}-${minutes}-${seconds}`;
}

// Get date key in YYYY-MM-DD format
function getDateKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Load backup index
function loadBackupIndex() {
  ensureBackupsDir();
  try {
    if (fs.existsSync(BACKUP_INDEX_FILE)) {
      const data = fs.readFileSync(BACKUP_INDEX_FILE, 'utf-8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error loading backup index:', error.message);
  }
  return { backups: [] };
}

// Save backup index
function saveBackupIndex(index) {
  try {
    fs.writeFileSync(BACKUP_INDEX_FILE, JSON.stringify(index, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error saving backup index:', error.message);
  }
}

// Create a backup of API data
function createBackup(orders, metadata = {}) {
  ensureBackupsDir();
  
  const timestamp = getTimestamp();
  const dateKey = getDateKey();
  const backupFileName = `backup-${timestamp}.json`;
  const backupFilePath = path.join(BACKUPS_DIR, backupFileName);
  
  const backupData = {
    timestamp: new Date().toISOString(),
    dateKey,
    ordersCount: orders.length,
    data: orders,
    metadata
  };
  
  try {
    fs.writeFileSync(backupFilePath, JSON.stringify(backupData, null, 2), 'utf-8');
    
    // Update backup index
    const index = loadBackupIndex();
    index.backups.push({
      fileName: backupFileName,
      timestamp: backupData.timestamp,
      dateKey,
      ordersCount: orders.length
    });
    
    // Keep only the latest MAX_BACKUPS entries
    if (index.backups.length > MAX_BACKUPS) {
      const backupsToDelete = index.backups.slice(0, index.backups.length - MAX_BACKUPS);
      backupsToDelete.forEach(backup => {
        const filePath = path.join(BACKUPS_DIR, backup.fileName);
        try {
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
          }
        } catch (error) {
          console.error(`Error deleting old backup ${backup.fileName}:`, error.message);
        }
      });
      index.backups = index.backups.slice(-MAX_BACKUPS);
    }
    
    saveBackupIndex(index);
    
    console.log(`✓ Backup created: ${backupFileName} (${orders.length} orders)`);
    return {
      success: true,
      fileName: backupFileName,
      timestamp: backupData.timestamp,
      ordersCount: orders.length
    };
  } catch (error) {
    console.error('Error creating backup:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
}

// Get the latest backup
function getLatestBackup() {
  ensureBackupsDir();
  const index = loadBackupIndex();
  
  if (index.backups.length === 0) {
    return null;
  }
  
  const latestBackup = index.backups[index.backups.length - 1];
  const backupFilePath = path.join(BACKUPS_DIR, latestBackup.fileName);
  
  try {
    if (fs.existsSync(backupFilePath)) {
      const data = fs.readFileSync(backupFilePath, 'utf-8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error reading latest backup:', error.message);
  }
  
  return null;
}

// Get today's backup (if exists)
function getTodaysBackup() {
  ensureBackupsDir();
  const index = loadBackupIndex();
  const today = getDateKey();
  
  // Get all backups from today, return the latest one
  const todaysBackups = index.backups.filter(b => b.dateKey === today);
  if (todaysBackups.length === 0) {
    return null;
  }
  
  const latestTodayBackup = todaysBackups[todaysBackups.length - 1];
  const backupFilePath = path.join(BACKUPS_DIR, latestTodayBackup.fileName);
  
  try {
    if (fs.existsSync(backupFilePath)) {
      const data = fs.readFileSync(backupFilePath, 'utf-8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error reading today\'s backup:', error.message);
  }
  
  return null;
}

// Get backup by date (YYYY-MM-DD format)
function getBackupByDate(dateKey) {
  ensureBackupsDir();
  const index = loadBackupIndex();
  
  const backups = index.backups.filter(b => b.dateKey === dateKey);
  if (backups.length === 0) {
    return null;
  }
  
  const latestBackup = backups[backups.length - 1];
  const backupFilePath = path.join(BACKUPS_DIR, latestBackup.fileName);
  
  try {
    if (fs.existsSync(backupFilePath)) {
      const data = fs.readFileSync(backupFilePath, 'utf-8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error(`Error reading backup for date ${dateKey}:`, error.message);
  }
  
  return null;
}

// Get all backups list
function getAllBackups() {
  ensureBackupsDir();
  const index = loadBackupIndex();
  return index.backups;
}

module.exports = {
  createBackup,
  getLatestBackup,
  getTodaysBackup,
  getBackupByDate,
  getAllBackups,
  getDateKey,
  getTimestamp
};
