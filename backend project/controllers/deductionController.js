const deductionService = require('../services/deductionService');

const getDeductions = async (req, res, next) => {
  try {
    const deductions = await deductionService.getAllDeductions(req.user.id);
    res.json(deductions);
  } catch (error) { next(error); }
};

const getDeduction = async (req, res, next) => {
  try {
    const deduction = await deductionService.getDeductionById(req.params.id, req.user.id);
    res.json(deduction);
  } catch (error) { res.status(404); next(error); }
};

const createDeduction = async (req, res, next) => {
  try {
    const deduction = await deductionService.createDeduction(req.body, req.user.id);
    res.status(201).json({ message: 'Deduction record created successfully', deduction });
  } catch (error) { res.status(400); next(error); }
};

const updateDeduction = async (req, res, next) => {
  try {
    const deduction = await deductionService.updateDeduction(req.params.id, req.body, req.user.id);
    res.json({ message: 'Deduction updated successfully', deduction });
  } catch (error) { res.status(400); next(error); }
};

const deleteDeduction = async (req, res, next) => {
  try {
    await deductionService.deleteDeduction(req.params.id, req.user.id);
    res.json({ message: 'Deduction deleted successfully' });
  } catch (error) { res.status(404); next(error); }
};

module.exports = { getDeductions, getDeduction, createDeduction, updateDeduction, deleteDeduction };