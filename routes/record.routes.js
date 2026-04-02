const express = require('express');
const router = express.Router();
const {
  getRecords,
  getRecord,
  createRecord,
  updateRecord,
  deleteRecord,
} = require('../controllers/record.controller');

const { protect, authorize } = require('../middlewares/auth.middleware');

// Apply protection to all record routes
router.use(protect);

router
  .route('/')
  .get(getRecords) // Viewer, Analyst, Admin can get
  .post(authorize('Admin'), createRecord); // Only Admin can create

router
  .route('/:id')
  .get(getRecord) // Viewer, Analyst, Admin can get single
  .put(authorize('Admin'), updateRecord) // Only Admin can update
  .delete(authorize('Admin'), deleteRecord); // Only Admin can delete

module.exports = router;
