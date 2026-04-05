const express = require('express');
const router = express.Router();
const db = require('../database');

const timeframeUtils = require('../timeframeUtils');
const backupManager = require('../backupManager');

// Get all sales (optional refresh from external API)
router.get('/', async (req, res) => {
  try {
    const refresh = req.query.refresh === 'true';
    if (refresh) {
      await db.refreshSalesFromExternal();
    }
    const sales = await db.getAllSales();
    res.json(sales);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get sales by specific date (filtered)
router.get('/by-date/:date', async (req, res) => {
  try {
    const requestedDate = req.params.date;
    const currentSales = await db.getAllSales();
    const backup = backupManager.getBackupByDate(requestedDate);
    const backupSales = backup?.data || [];
    const filteredBackupSales = timeframeUtils.filterByDay(backupSales, requestedDate);

    if (filteredBackupSales.length > 0) {
      console.log(`✓ Using backup for ${requestedDate} (${filteredBackupSales.length} orders)`);
      return res.json(filteredBackupSales);
    } else {
      console.log(`📡 No matching backup data for ${requestedDate}, using current data`);
    }

    const filteredSales = timeframeUtils.filterByDay(currentSales, requestedDate);
    res.json(filteredSales);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single sale
router.get('/:id', async (req, res) => {
  try {
    const sale = await db.getSaleById(req.params.id);
    if (!sale) {
      return res.status(404).json({ error: 'Sale not found' });
    }
    res.json(sale);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create new sale
router.post('/', async (req, res) => {
  try {
    const { category, product, amount, quantity } = req.body;
    
    if (!category || !product || !amount || quantity === undefined) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const newSale = await db.createSale({
      category,
      product,
      amount,
      quantity
    });
    res.status(201).json(newSale);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update sale
router.put('/:id', async (req, res) => {
  try {
    const { category, product, amount, quantity } = req.body;
    
    if (!category || !product || !amount || quantity === undefined) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const updatedSale = await db.updateSale(req.params.id, {
      category,
      product,
      amount,
      quantity
    });
    if (!updatedSale) {
      return res.status(404).json({ error: 'Sale not found' });
    }
    res.json(updatedSale);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete sale
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await db.deleteSale(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Sale not found' });
    }
    res.json({ message: 'Sale deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
