const recordService = require('../services/recordService');
const catchAsync = require('../utils/catchAsync');

exports.createRecord = catchAsync(async (req, res, next) => {
  const { record, alert } = await recordService.createRecord(req.user, req.body);

  const responsePayload = {
    status: 'success',
    data: { record }
  };

  // Attach alert if exists
  if (alert) responsePayload.alert = alert;

  res.status(201).json(responsePayload);
});

exports.getAllRecords = catchAsync(async (req, res, next) => {
  const result = await recordService.getAllRecords(req.query, req.user.role, req.user._id);

  res.status(200).json({
    status: 'success',
    results: result.records.length,
    ...result
  });
});

exports.updateRecord = catchAsync(async (req, res, next) => {
  const record = await recordService.updateRecord(req.params.id, req.body, req.user.role, req.user._id);

  res.status(200).json({
    status: 'success',
    data: { record }
  });
});

exports.deleteRecord = catchAsync(async (req, res, next) => {
  await recordService.deleteRecord(req.params.id);

  res.status(204).json({
    status: 'success',
    data: null
  });
});
