const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Counter = require('./counter.model');

const employeeSchema = new mongoose.Schema(
  {
    employeeCode: {
      type: String,
      unique: true
    },

    employeeName: {
      type: String,
      required: true,
      trim: true,
    },

    age: {
      type: Number,
      min: 15,
      max: 80,
    },

    phoneNumber: {
      type: String,
      required: true,
      unique: true,
      match: /^0[0-9]{9}$/,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      minlength: 6,
    },

    division: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Division',
      required: true
    },

    position: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Position',
      required: true
    },

    avatar: {
      type: String,
      default: '',
    },

    startDate: {
      type: Date,
      default: Date.now,
    },

    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },

    role: {
      type: String,
      enum: ['owner', 'employee'],
      default: 'employee',
    },
  },
  { timestamps: true }
);

// hash password
employeeSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

employeeSchema.pre('save', async function (next) {
  if (this.employeeCode) return next();

  let generated = false;

  while (!generated) {
    const counter = await Counter.findOneAndUpdate(
      { name: 'employee' },
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );

    const code = 'EMP' + String(counter.seq).padStart(6, '0');

    const exists = await mongoose.models.Employee.exists({ employeeCode: code });

    if (!exists) {
      this.employeeCode = code;
      generated = true;
    }
  }

  next();
});

module.exports = mongoose.model('Employee', employeeSchema);
