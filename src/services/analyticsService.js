const FinancialRecord = require('../models/FinancialRecord');

const buildBaseMatch = (userRole, userId, query) => {
  const match = { isDeleted: { $ne: true } };
  
  if (userRole !== 'Admin') {
    match.user = userId;
  } else if (query.user) {
    const mongoose = require('mongoose');
    match.user = new mongoose.Types.ObjectId(query.user);
  }

  if (query.startDate || query.endDate) {
    match.date = {};
    if (query.startDate) match.date.$gte = new Date(query.startDate);
    if (query.endDate) match.date.$lte = new Date(query.endDate);
  }
  
  return match;
};

exports.getSummary = async (userRole, userId, query) => {
  const matchStage = buildBaseMatch(userRole, userId, query);

  const stats = await FinancialRecord.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: '$type',
        total: { $sum: '$amount' }
      }
    }
  ]);

  let income = 0;
  let expense = 0;
  
  stats.forEach(stat => {
    if (stat._id === 'income') income = stat.total;
    if (stat._id === 'expense') expense = stat.total;
  });

  return {
    totalIncome: income,
    totalExpense: expense,
    netBalance: income - expense
  };
};

exports.getCategoryTotals = async (userRole, userId, query) => {
  const matchStage = buildBaseMatch(userRole, userId, query);

  const categoryTotals = await FinancialRecord.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: { type: '$type', category: '$category' },
        total: { $sum: '$amount' }
      }
    },
    {
      $project: {
        _id: 0,
        type: '$_id.type',
        category: '$_id.category',
        total: 1
      }
    },
    { $sort: { total: -1 } }
  ]);

  return categoryTotals;
};

exports.getMonthlyTrends = async (userRole, userId) => {
  const matchStage = buildBaseMatch(userRole, userId, {});

  const trends = await FinancialRecord.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: {
          year: { $year: '$date' },
          month: { $month: '$date' },
          type: '$type'
        },
        total: { $sum: '$amount' }
      }
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } }
  ]);

  const formattedTrends = {};
  trends.forEach(item => {
    const key = `${item._id.year}-${String(item._id.month).padStart(2, '0')}`;
    if (!formattedTrends[key]) {
      formattedTrends[key] = { income: 0, expense: 0 };
    }
    formattedTrends[key][item._id.type] = item.total;
  });

  return Object.keys(formattedTrends).map(month => ({
    month,
    income: formattedTrends[month].income,
    expense: formattedTrends[month].expense
  }));
};

exports.getInsights = async (userRole, userId) => {
  const matchStage = buildBaseMatch(userRole, userId, {});
  matchStage.type = 'expense';

  const [highestCategory] = await FinancialRecord.aggregate([
    { $match: matchStage },
    { $group: { _id: '$category', total: { $sum: '$amount' } } },
    { $sort: { total: -1 } },
    { $limit: 1 }
  ]);

  const [avgExpense] = await FinancialRecord.aggregate([
    { $match: matchStage },
    { $group: { _id: null, avgAmount: { $avg: '$amount' }, count: { $sum: 1 } } }
  ]);

  const summary = await this.getSummary(userRole, userId, {});

  let message = 'Your finances are stable.';
  if (summary.totalExpense > summary.totalIncome) {
    message = 'Warning! Your spending is higher than your earnings.';
  } else if (summary.totalIncome > 0 && summary.totalExpense / summary.totalIncome > 0.8) {
    message = 'You are spending more than 80% of your income. Consider saving more.';
  } else if (summary.totalIncome > 0 && summary.totalExpense / summary.totalIncome < 0.5) {
    message = 'Great job! You are saving over 50% of your income.';
  }

  return {
    highestSpendingCategory: highestCategory ? highestCategory._id : null,
    highestCategoryTotal: highestCategory ? highestCategory.total : 0,
    averageExpensePerTransaction: avgExpense ? avgExpense.avgAmount : 0,
    totalExpenseTransactions: avgExpense ? avgExpense.count : 0,
    message
  };
};
