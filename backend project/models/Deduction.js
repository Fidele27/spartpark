const mongoose = require('mongoose');

const deductionSchema = new mongoose.Schema({
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: [true, 'Employee is required'],
  },
  department: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department',
    required: [true, 'Department is required'],
  },
  // Deduction categories
  tax: {
    type: Number,
    default: 0,
    min: 0,
  },
  insurance: {
    type: Number,
    default: 0,
    min: 0,
  },
  pension: {
    type: Number,
    default: 0,
    min: 0,
  },
  loan: {
    type: Number,
    default: 0,
    min: 0,
  },
  other: {
    type: Number,
    default: 0,
    min: 0,
  },
  totalDeduction: {
    type: Number,
    default: 0,
    min: 0,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required'],
  },
}, { timestamps: true });

// Ensure one deduction record per employee
deductionSchema.index({ employee: 1, user: 1 }, { unique: true });

// Calculate total deduction before saving
deductionSchema.pre('save', function () {
  this.totalDeduction = (this.tax || 0) + (this.insurance || 0) + (this.pension || 0) + (this.loan || 0) + (this.other || 0);
});

// Calculate total deduction before updating
deductionSchema.pre('findOneAndUpdate', function () {
  const update = this.getUpdate();
  if (update.tax !== undefined || update.insurance !== undefined || update.pension !== undefined || 
      update.loan !== undefined || update.other !== undefined) {
    const tax = update.tax || 0;
    const insurance = update.insurance || 0;
    const pension = update.pension || 0;
    const loan = update.loan || 0;
    const other = update.other || 0;
    update.totalDeduction = tax + insurance + pension + loan + other;
  }
});

module.exports = mongoose.model('Deduction', deductionSchema);