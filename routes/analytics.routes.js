const express = require('express');
const router = express.Router();
const { getSummary } = require('../controllers/analytics.controller');
const { protect, authorize } = require('../middlewares/auth.middleware');

// Apply protection and RBAC
router.use(protect);
router.use(authorize('Analyst', 'Admin')); // Reject Viewers

router.get('/summary', getSummary);

module.exports = router;
