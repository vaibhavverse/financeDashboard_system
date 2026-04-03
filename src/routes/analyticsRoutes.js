const express = require('express');
const analyticsController = require('../controllers/analyticsController');
const { authenticate, authorizeRoles } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(authenticate);

router.get('/summary', analyticsController.getSummary);
router.get('/category-totals', analyticsController.getCategoryTotals);
router.get('/monthly-trends', analyticsController.getMonthlyTrends);
router.get('/insights', analyticsController.getInsights);

module.exports = router;
