const mongoose = require('mongoose');

const salarySchema = new mongoose.Schema({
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
  grossSalary: {
    type: Number,
    required: [true, 'Gross salary is required'],
    min: 0,
  },
  totalDeduction: {
    type: Number,
    required: [true, 'Total deduction is required'],
    min: 0,
  },
  netSalary: {
    type: Number,
  },
  month: {
    type: String,
    required: [true, 'Month is required'],
    trim: true,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required'],
  },
}, { timestamps: true });

// Ensure unique salary record per employee per month
salarySchema.index({ employee: 1, month: 1, user: 1 }, { unique: true });

// Pre-save hook (for .create() and .save())
salarySchema.pre('save', function () {
  this.netSalary = this.grossSalary - this.totalDeduction;
});

// Pre-update hook (for findOneAndUpdate)
salarySchema.pre('findOneAndUpdate', async function () {
  const update = this.getUpdate();
  
  // Check if either field is being updated
  if (update.grossSalary !== undefined || update.totalDeduction !== undefined) {
    // If one is missing from the update, we fetch the current document 
    //  to ensure the calculation is accurate.
    const docToUpdate = await this.model.findOne(this.getQuery());
    
    const gross = update.grossSalary ?? docToUpdate.grossSalary;
    const deduction = update.totalDeduction ?? docToUpdate.totalDeduction;
    
    update.netSalary = gross - deduction;
  }
});

module.exports = mongoose.model('Salary', salarySchema);