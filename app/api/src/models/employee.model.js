const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const employeeSchema = new mongoose.Schema(
  {
    employeeCode: {
      type: String,
      unique: true,
      default: function () {
        return "EMP" + Math.floor(100000 + Math.random() * 900000);
      },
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

module.exports = mongoose.model('Employee', employeeSchema);
