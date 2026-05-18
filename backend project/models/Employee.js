const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema({
  employeeNumber: {
    type: String,
    unique: true,
    trim: true,
  },
  firstName: {
    type: String,
    required: [true, 'First name is required'],
    trim: true,
  },
  lastName: {
    type: String,
    required: [true, 'Last name is required'],
    trim: true,
  },
  position: {
    type: String,
    required: [true, 'Position is required'],
    trim: true,
  },
  address: {
    type: String,
    trim: true,
  },
  telephone: {
    type: String,
    trim: true,
    validate: {
      validator: function(v) {
        // Rwandan phone format: +250 followed by 9 digits (e.g., +250788123456 or 0788123456)
        if (!v) return true; // Optional field
        return /^(\+250|0)[7][0-9]{8}$/.test(v);
      },
      message: 'Please enter a valid Rwandan phone number (e.g., +250788123456 or 0788123456)'
    }
  },
  gender: {
    type: String,
    required: [true, 'Gender is required'],
    enum: ['Male', 'Female'],
  },
  hiredDate: {
    type: Date,
    required: [true, 'Hired date is required'],
  },
  department: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department',
    required: [true, 'Department is required'],
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required'],
  },
}, { timestamps: true });

employeeSchema.pre('save', async function () {
  if (this.employeeNumber) return;

  const count = await mongoose.model('Employee').countDocuments();
  this.employeeNumber = `EMP${String(count + 1).padStart(4, '0')}`;
});

module.exports = mongoose.model('Employee', employeeSchema);
