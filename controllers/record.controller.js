const asyncHandler = require('express-async-handler');
const Record = require('../models/Record');
const { recordValidation } = require('../utils/validation');

// @desc    Get all records (with filtering, pagination, search)
// @route   GET /api/records
// @access  Private (All Roles)
const getRecords = asyncHandler(async (req, res) => {
  const { type, category, startDate, endDate, page = 1, limit = 10, search } = req.query;

  const query = {};

  if (type) query.type = type;
  if (category) query.category = { $regex: new RegExp(category, 'i') };

  if (startDate || endDate) {
    query.date = {};
    if (startDate) query.date.$gte = new Date(startDate);
    if (endDate) query.date.$lte = new Date(endDate);
  }

  if (search) {
    query.$or = [
      { notes: { $regex: search, $options: 'i' } },
      { category: { $regex: search, $options: 'i' } },
    ];
  }

  const pageNum = Math.max(1, parseInt(page, 10));
  const limitNum = Math.max(1, parseInt(limit, 10));
  const skip = (pageNum - 1) * limitNum;

  const total = await Record.countDocuments(query);

  const records = await Record.find(query)
    .populate('createdBy', 'name email')
    .sort({ date: -1 })
    .skip(skip)
    .limit(limitNum);

  res.status(200).json({
    success: true,
    count: records.length,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum),
    },
    data: records,
  });
});

// @desc    Get single record
// @route   GET /api/records/:id
// @access  Private (All Roles)
const getRecord = asyncHandler(async (req, res) => {
  const record = await Record.findById(req.params.id)
    .populate('createdBy', 'name email');

  if (!record) {
    res.status(404);
    throw new Error('Record not found');
  }

  res.status(200).json({ success: true, data: record });
});

// @desc    Create new record
// @route   POST /api/records
// @access  Private (Admin Only)
const createRecord = asyncHandler(async (req, res) => {
  const { error } = recordValidation(req.body);
  if (error) {
    res.status(400);
    throw new Error(error.details[0].message);
  }

  req.body.createdBy = req.user.id;
  const record = await Record.create(req.body);

  res.status(201).json({
    success: true,
    data: record,
  });
});

// @desc    Update record
// @route   PUT /api/records/:id
// @access  Private (Admin Only)
const updateRecord = asyncHandler(async (req, res) => {
  const record = await Record.findById(req.params.id);

  if (!record) {
    res.status(404);
    throw new Error('Record not found');
  }

  // Merge existing fields with incoming updates for validation
  const merged = {
    amount: req.body.amount ?? record.amount,
    type: req.body.type ?? record.type,
    category: req.body.category ?? record.category,
    date: req.body.date ?? record.date,
    notes: req.body.notes ?? record.notes,
  };

  const { error } = recordValidation(merged);
  if (error) {
    res.status(400);
    throw new Error(error.details[0].message);
  }

  const updatedRecord = await Record.findByIdAndUpdate(
    req.params.id,
    req.body,
    { returnDocument: 'after', runValidators: true }
  );

  res.status(200).json({
    success: true,
    data: updatedRecord,
  });
});

// @desc    Soft-delete record
// @route   DELETE /api/records/:id
// @access  Private (Admin Only)
const deleteRecord = asyncHandler(async (req, res) => {
  const record = await Record.findById(req.params.id);

  if (!record) {
    res.status(404);
    throw new Error('Record not found');
  }

  record.isDeleted = true;
  await record.save();

  res.status(200).json({
    success: true,
    data: {},
    message: 'Record deleted successfully',
  });
});

module.exports = {
  getRecords,
  getRecord,
  createRecord,
  updateRecord,
  deleteRecord,
};
