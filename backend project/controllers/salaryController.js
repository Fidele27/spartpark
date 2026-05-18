const salaryService = require('../services/salaryService');

const getSalaries = async (req, res, next) => {
  try {
    const salaries = await salaryService.getAllSalaries(req.user.id);
    res.json(salaries);
  } catch (error) { next(error); }
};

const getSalary = async (req, res, next) => {
  try {
    const sal = await salaryService.getSalaryById(req.params.id, req.user.id);
    res.json(sal);
  } catch (error) { res.status(404); next(error); }
};

const createSalary = async (req, res, next) => {
  try {
    const sal = await salaryService.createSalary(req.body, req.user.id);
    res.status(201).json({ message: 'Salary record created successfully', salary: sal });
  } catch (error) { res.status(400); next(error); }
};

const updateSalary = async (req, res, next) => {
  try {
    const sal = await salaryService.updateSalary(req.params.id, req.body, req.user.id);
    res.json({ message: 'Salary updated successfully', salary: sal });
  } catch (error) { res.status(400); next(error); }
};

const deleteSalary = async (req, res, next) => {
  try {
    await salaryService.deleteSalary(req.params.id, req.user.id);
    res.json({ message: 'Salary deleted successfully' });
  } catch (error) { res.status(404); next(error); }
};

const getPayroll = async (req, res, next) => {
  try {
    const { month } = req.query;
    const report = await salaryService.getPayrollReport(month, req.user.id);
    res.json(report);
  } catch (error) { next(error); }
};

module.exports = { getSalaries, getSalary, createSalary, updateSalary, deleteSalary, getPayroll };
