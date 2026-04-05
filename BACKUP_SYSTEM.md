# Backup System Documentation

## Overview

The backup system automatically backs up API data daily at midnight to protect against data loss when the external API host changes information. It provides multiple fallback layers to ensure data availability.

## Features

- **Automatic Daily Backups**: Backs up all API data every day at midnight (00:00)
- **Manual Backups**: Trigger backups on-demand via API endpoint
- **Smart Fallback Chain**: When API fails, system automatically uses backups in order:
  1. Cache (25 seconds)
  2. Live API fetch
  3. Today's backup
  4. Latest backup
  5. Local JSON database
- **Backup Management**: Keeps last 30 days of backups, auto-deletes older ones
- **Timestamped Archives**: Each backup includes timestamp, date, and order count for tracking
- **Backup Index**: Maintains an index of all backups for quick retrieval

## File Structure

```
data/
├── sales.json                      # Local JSON database (fallback)
└── backups/
    ├── backup-2024-01-15-00-00-00.json   # Daily backups with timestamps
    ├── backup-2024-01-16-00-00-00.json
    ├── backup-2024-01-17-12-30-45.json   # Can include manual backups
    └── backup-index.json                  # Index of all backups
```

## Configuration

No configuration needed! The backup system automatically starts when:
- Your server starts
- `EXTERNAL_API_TOKEN` and `EXTERNAL_API_URL` environment variables are set

Edit `server/backupScheduler.js` to customize:
- **Backup time**: Change `getNextMidnight()` function for different backup times
- **Max backups**: Edit `MAX_BACKUPS = 30` in `backupManager.js`

## API Endpoints

### Get All Backups
```
GET /api/backups
```
Returns list of all backup files with metadata.

**Response:**
```json
{
  "backups": [
    {
      "fileName": "backup-2024-01-15-00-00-00.json",
      "timestamp": "2024-01-15T00:00:00.000Z",
      "dateKey": "2024-01-15",
      "ordersCount": 150
    }
  ]
}
```

### Get Latest Backup
```
GET /api/backups/latest
```
Returns the most recent backup file.

**Response:**
```json
{
  "timestamp": "2024-01-17T00:00:00.000Z",
  "dateKey": "2024-01-17",
  "ordersCount": 200,
  "data": [...],
  "metadata": { ... }
}
```

### Get Today's Backup
```
GET /api/backups/today
```
Returns today's backup if available.

### Get Backup by Date
```
GET /api/backups/date/:dateKey
```
Get backup for specific date. Use format `YYYY-MM-DD`.

**Example:**
```
GET /api/backups/date/2024-01-15
```

### Trigger Manual Backup
```
POST /api/backups/manual
```
Immediately creates a backup of current API data.

**Response:**
```json
{
  "success": true,
  "backup": { ... }
}
```

### Get Scheduler Status
```
GET /api/backups/scheduler/status
```
Returns backup scheduler information.

**Response:**
```json
{
  "running": true,
  "nextBackupTime": "2024-01-18T00:00:00.000Z",
  "timeUntilNextBackup": 3600000
}
```

## How It Works

### Daily Backup Process

1. **Server Startup**: Backup scheduler initializes and calculates next midnight
2. **Scheduled Execution**: At midnight, scheduler:
   - Fetches all orders from external API
   - Creates timestamped backup file
   - Updates backup index
   - Prunes backups older than 30 days
3. **Logging**: Console logs show backup status and order count

### Fallback Chain (When API Fails)

When `getAllSales()` is called and API fetch fails:

```
Cache (25 sec)
    ↓
External API
    ↓
Today's Backup ← Success! Return data
    ↓
Latest Backup ← If today's not available
    ↓
Local Database ← Final fallback
```

### Backup Creation

Backups include:
```json
{
  "timestamp": "ISO 8601 timestamp",
  "dateKey": "YYYY-MM-DD",
  "ordersCount": 150,
  "data": [...orders...],
  "metadata": {
    "source": "api_fetch | scheduled_backup",
    "trigger": "daily_midnight | manual"
  }
}
```

## Monitoring

### Console Output

**Daily backup:**
```
⏰ Backup scheduler started
   Next backup: 1/18/2024, 12:00:00 AM
   Time until next backup: 1440 minutes

📦 Starting backup task at 2024-01-18T00:00:00.000Z
✓ Backup created: backup-2024-01-18-00-00-00.json (200 orders)
📦 Backup completed successfully: 200 orders backed up
```

**API fetch with backup:**
```
📡 Fetching orders from external API...
✓ Using Cache...
```

**API failure with fallback:**
```
❌ Error fetching from external API: Connection timeout
📦 Trying today's backup...
✓ Using today's backup (200 orders)
```

### Check Status via API

```bash
# Check scheduler status
curl http://localhost:5000/api/backups/scheduler/status

# Get list of all backups
curl http://localhost:5000/api/backups

# Get latest backup
curl http://localhost:5000/api/backups/latest

# Trigger manual backup
curl -X POST http://localhost:5000/api/backups/manual
```

## Best Practices

1. **Monitor Backups**: Periodically check `/api/backups` to ensure daily backups are being created
2. **Verify Data**: Check `/api/backups/latest` to confirm backup data integrity
3. **Manual Backups**: Run `/api/backups/manual` before major operations
4. **Retention**: Last 30 days are kept. Increase `MAX_BACKUPS` if longer retention needed
5. **Disk Space**: Monitor `data/backups/` folder size (typical backup ≈ JSON file size)

## Troubleshooting

### No backups being created
- **Check**: Is external API configured? (EXTERNAL_API_TOKEN, EXTERNAL_API_URL)
- **Check**: Are environment variables set correctly?
- **Check**: Can the server reach the external API?

### Backups directory not created
- **Solution**: Server will auto-create it on first backup
- **Check**: Server has write permissions to `data/` folder

### Backup file seems old
- **Check**: Is scheduler running? (Check console logs at startup)
- **Check**: What time is server running? (Backups at midnight server time)

### Want different backup time
- Edit `server/backupScheduler.js`
- Modify `getNextMidnight()` function
- Change `0, 0, 0` (hours, minutes, seconds) to desired time

## Integration with Frontend

You can create a backup manager dashboard component:

```javascript
// Example: Fetch latest backup
const response = await fetch('/api/backups/latest');
const backup = await response.json();
console.log(`Last backup: ${backup.timestamp}`, `Orders: ${backup.data.length}`);

// Trigger manual backup
const manualResponse = await fetch('/api/backups/manual', { method: 'POST' });
const result = await manualResponse.json();
console.log('Backup created:', result.success);

// Monitor scheduler
const statusResponse = await fetch('/api/backups/scheduler/status');
const status = await statusResponse.json();
console.log('Next backup:', new Date(status.nextBackupTime).toLocaleString());
```

## Storage Examples

For 200 orders per day:
- **Single backup file**: ~50-100 KB (depending on data size)
- **30 daily backups**: ~1.5-3 MB
- **Disk impact**: Minimal (in `data/backups/` folder)

## Recovery Scenarios

### Scenario 1: API Down for 24 Hours
- ✓ System will use today's backup automatically
- ✓ Data available via `/api/sales` endpoint
- ✓ No manual intervention needed

### Scenario 2: API Changes Data Structure
- ✓ Old backups preserve original format
- ✓ Get specific date backup: `GET /api/backups/date/YYYY-MM-DD`
- ✓ Compare versions to understand changes

### Scenario 3: Need Data from Previous Days
- Use `/api/backups/date/YYYY-MM-DD` endpoint
- Can retrieve any backup from last 30 days
- Perfect for trend analysis or auditing

## Files Modified/Created

- **New**: `server/backupManager.js` - Backup creation and retrieval
- **New**: `server/backupScheduler.js` - Scheduled backup execution
- **Modified**: `server/database.js` - Integrated backup fallback chain
- **Modified**: `server/server.js` - Added backup endpoints and scheduler init
