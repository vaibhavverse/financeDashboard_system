const FinancialRecord = require('../models/FinancialRecord');
const AppError = require('../utils/appError');
const { smartCategorize } = require('../utils/categorizer');

exports.createRecord = async (user, data) => {
  if (!data.category) {
    data.category = smartCategorize(data.note, data.type);
  }

  const newRecord = await FinancialRecord.create({
    user: user._id,
    amount: data.amount,
    type: data.type,
    category: data.category,
    date: data.date || Date.now(),
    note: data.note,
  });

  let alertMessage = null;
  if (data.type === 'expense') {
    const currentMonthStart = new Date();
    currentMonthStart.setDate(1);
    currentMonthStart.setHours(0, 0, 0, 0);

    const matchStage = {
      user: user._id,
      date: { $gte: currentMonthStart },
      isDeleted: { $ne: true }
    };

    const monthTotals = await FinancialRecord.aggregate([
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

    monthTotals.forEach(item => {
      if (item._id === 'income') income = item.total;
      if (item._id === 'expense') expense = item.total;
    });

    if (expense > income) {
      alertMessage = 'Warning: Your expenses exceed your income this month!';
    }
  }

  return { record: newRecord, alert: alertMessage };
};

exports.getAllRecords = async (queryObj, userRole, userId) => {
  const filter = {};
  
  if (userRole !== 'Admin') {
    filter.user = userId;
  } else if (queryObj.user) {
    filter.user = queryObj.user;
  }

  if (queryObj.type) filter.type = queryObj.type;
  if (queryObj.category) filter.category = queryObj.category;

  if (queryObj.startDate || queryObj.endDate) {
    filter.date = {};
    if (queryObj.startDate) filter.date.$gte = new Date(queryObj.startDate);
    if (queryObj.endDate) filter.date.$lte = new Date(queryObj.endDate);
  }

  if (queryObj.search) {
    filter.note = { $regex: queryObj.search, $options: 'i' };
  }

  const page = parseInt(queryObj.page, 10) || 1;
  const limit = parseInt(queryObj.limit, 10) || 10;
  const skip = (page - 1) * limit;

  const records = await FinancialRecord.find(filter)
    .populate('user', 'name email role')
    .sort('-date')
    .skip(skip)
    .limit(limit);

  const total = await FinancialRecord.countDocuments(filter);

  return {
    records,
    total,
    page,
    totalPages: Math.ceil(total / limit)
  };
};

exports.updateRecord = async (id, data, userRole, userId) => {
  const record = await FinancialRecord.findById(id);
  if (!record) throw new AppError('Record not found', 404);

  if (userRole !== 'Admin' && record.user.toString() !== userId.toString()) {
    throw new AppError('You do not have permission to update this record', 403);
  }

  Object.assign(record, data);
  await record.save();

  return record;
};

exports.deleteRecord = async (id) => {
  const record = await FinancialRecord.findById(id);
  if (!record) throw new AppError('Record not found', 404);

  record.isDeleted = true;
  await record.save();

  return null;
};
