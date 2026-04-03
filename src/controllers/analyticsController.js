const analyticsService = require('../services/analyticsService');
const catchAsync = require('../utils/catchAsync');

exports.getSummary = catchAsync(async (req, res, next) => {
  const result = await analyticsService.getSummary(req.user.role, req.user._id, req.query);
  
  res.status(200).json({
    status: 'success',
    data: result
  });
});

exports.getCategoryTotals = catchAsync(async (req, res, next) => {
  const result = await analyticsService.getCategoryTotals(req.user.role, req.user._id, req.query);
  
  res.status(200).json({
    status: 'success',
    data: result
  });
});

exports.getMonthlyTrends = catchAsync(async (req, res, next) => {
  const result = await analyticsService.getMonthlyTrends(req.user.role, req.user._id);
  
  res.status(200).json({
    status: 'success',
    data: result
  });
});

exports.getInsights = catchAsync(async (req, res, next) => {
  const result = await analyticsService.getInsights(req.user.role, req.user._id);
  
  res.status(200).json({
    status: 'success',
    data: result
  });
});
