const express = require('express');
const router = express.Router();
const { getSalaries, getSalary, createSalary, updateSalary, deleteSalary, getPayroll } = require('../controllers/salaryController');
const { protect } = require('../middlewares/authMiddleware');
const { validateSalary } = require('../middlewares/validateMiddleware');

router.get('/payroll', protect, getPayroll);
router.get('/', protect, getSalaries);
router.get('/:id', protect, getSalary);
router.post('/', protect, validateSalary, createSalary);
router.put('/:id', protect, validateSalary, updateSalary);
router.delete('/:id', protect, deleteSalary);

module.exports = router;