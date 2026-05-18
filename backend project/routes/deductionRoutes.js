const express = require('express');
const router = express.Router();
const { getDeductions, getDeduction, createDeduction, updateDeduction, deleteDeduction } = require('../controllers/deductionController');
const { protect } = require('../middlewares/authMiddleware');
const { validateDeduction } = require('../middlewares/validateMiddleware');

router.get('/', protect, getDeductions);
router.get('/:id', protect, getDeduction);
router.post('/', protect, validateDeduction, createDeduction);
router.put('/:id', protect, validateDeduction, updateDeduction);
router.delete('/:id', protect, deleteDeduction);

module.exports = router;