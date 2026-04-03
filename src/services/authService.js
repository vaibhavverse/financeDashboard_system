const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/appError');

const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
};

exports.register = async (userData) => {
  const newUser = await User.create({
    name: userData.name,
    email: userData.email,
    password: userData.password,
    role: userData.role, 
  });

  const token = signToken(newUser._id);
  newUser.password = undefined; 

  return { user: newUser, token };
};

exports.login = async (email, password) => {
  if (!email || !password) {
    throw new AppError('Please provide email and password!', 400);
  }

  const user = await User.findOne({ email }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Incorrect email or password', 401);
  }

  if (user.status === 'inactive') {
    throw new AppError('User account is inactive.', 403);
  }

  const token = signToken(user._id);
  user.password = undefined;

  return { user, token };
};

exports.getAllUsers = async (page = 1, limit = 10) => {
  const skip = (page - 1) * limit;

  const users = await User.find()
    .skip(skip)
    .limit(limit)
    .sort('-createdAt');
    
  const total = await User.countDocuments();
  
  return { users, total, page, totalPages: Math.ceil(total / limit) };
};
