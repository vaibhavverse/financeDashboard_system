const express = require('express');
const recordController = require('../controllers/recordController');
const { authenticate, authorizeRoles } = require('../middlewares/authMiddleware');
const validate = require('../middlewares/validateMiddleware');
const { createRecordSchema, updateRecordSchema } = require('../utils/validators');

const router = express.Router();

router.use(authenticate);

router
  .route('/')
  .get(recordController.getAllRecords) 
  .post(
    authorizeRoles('Admin', 'Analyst'), 
    validate(createRecordSchema),
    recordController.createRecord
  );

router
  .route('/:id')
  .put(
    authorizeRoles('Admin', 'Analyst'),
    validate(updateRecordSchema),
    recordController.updateRecord
  )
  .delete(
    authorizeRoles('Admin'), 
    recordController.deleteRecord
  );

module.exports = router;
