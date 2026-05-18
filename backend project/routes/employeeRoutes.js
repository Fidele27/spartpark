const express = require('express');
const router = express.Router();
const { getEmployees, getEmployee, createEmployee, updateEmployee, deleteEmployee } = require('../controllers/employeeController');
const { protect } = require('../middlewares/authMiddleware');
const { validateEmployee } = require('../middlewares/validateMiddleware');

router.get('/', protect, getEmployees);
router.get('/:id', protect, getEmployee);
router.post('/', protect, validateEmployee, createEmployee);
router.put('/:id', protect, validateEmployee, updateEmployee);
router.delete('/:id', protect, deleteEmployee);

module.exports = router;