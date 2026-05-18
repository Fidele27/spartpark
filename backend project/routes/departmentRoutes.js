const express = require('express');
const router = express.Router();
const { getDepartments, getDepartment, createDepartment, updateDepartment, deleteDepartment } = require('../controllers/departmentController');
const { protect } = require('../middlewares/authMiddleware');
const { validateDepartment } = require('../middlewares/validateMiddleware');

router.get('/', protect, getDepartments);
router.get('/:id', protect, getDepartment);
router.post('/', protect, validateDepartment, createDepartment);
router.put('/:id', protect, validateDepartment, updateDepartment);
router.delete('/:id', protect, deleteDepartment);

module.exports = router;