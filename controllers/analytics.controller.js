const asyncHandler = require('express-async-handler');
const Record = require('../models/Record');

// @desc    Get dashboard summary statistics
// @route   GET /api/analytics/summary
// @access  Private (Analyst, Admin)
const getSummary = asyncHandler(async (req, res) => {
  // 1. Total Income & Total Expenses
  const totals = await Record.aggregate([
    { $match: { isDeleted: false } },
    {
      $group: {
        _id: '$type',
        totalAmount: { $sum: '$amount' },
      },
    },
  ]);

  let totalIncome = 0;
  let totalExpense = 0;

  totals.forEach((item) => {
    if (item._id === 'income') totalIncome = item.totalAmount;
    if (item._id === 'expense') totalExpense = item.totalAmount;
  });

  const netBalance = totalIncome - totalExpense;

  // 2. Category-wise breakdown
  const categoryTotals = await Record.aggregate([
    { $match: { isDeleted: false } },
    {
      $group: {
        _id: { type: '$type', category: '$category' },
        totalAmount: { $sum: '$amount' },
      },
    },
    {
      $group: {
        _id: '$_id.type',
        categories: {
          $push: { category: '$_id.category', total: '$totalAmount' },
        },
      },
    },
  ]);

  // 3. Monthly Trends (last 12 months)
  const twelveMonthsAgo = new Date();
  twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);

  const monthlyTrends = await Record.aggregate([
    {
      $match: {
        isDeleted: false,
        date: { $gte: twelveMonthsAgo },
      },
    },
    {
      $group: {
        _id: {
          month: { $month: '$date' },
          year: { $year: '$date' },
          type: '$type',
        },
        total: { $sum: '$amount' },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  // 4. Recent Transactions (last 10)
  const recentTransactions = await Record.find()
    .sort({ date: -1 })
    .limit(10)
    .populate('createdBy', 'name email');

  res.status(200).json({
    success: true,
    data: {
      overview: {
        totalIncome,
        totalExpense,
        netBalance,
      },
      categoryTotals,
      monthlyTrends,
      recentTransactions,
    },
  });
});

module.exports = {
  getSummary,
};
