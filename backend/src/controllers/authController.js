const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const db = require('../config/database');
const { generateToken } = require('../utils/jwt');
const { successResponse, errorResponse } = require('../utils/response');

const register = async (req, res, next) => {
  try {
    const { name, email, password, role = 'user' } = req.body;

    const existing = db.get('users').find({ email }).value();
    if (existing) return errorResponse(res, 'Email already registered.', 409);

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = {
      id: uuidv4(),
      name,
      email,
      password: hashedPassword,
      role,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    db.get('users').push(user).write();

    const token = generateToken({ id: user.id, email: user.email, role: user.role });
    return successResponse(res, {
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      token
    }, 'User registered successfully.', 201);
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = db.get('users').find({ email }).value();
    if (!user) return errorResponse(res, 'Invalid email or password.', 401);

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return errorResponse(res, 'Invalid email or password.', 401);

    const token = generateToken({ id: user.id, email: user.email, role: user.role });
    return successResponse(res, {
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      token
    }, 'Login successful.');
  } catch (err) {
    next(err);
  }
};

const getProfile = (req, res) => {
  const user = db.get('users').find({ id: req.user.id }).value();
  return successResponse(res, {
    id: user.id, name: user.name, email: user.email,
    role: user.role, createdAt: user.createdAt
  }, 'Profile fetched.');
};

const getAllUsers = (req, res) => {
  const users = db.get('users').map(u => ({
    id: u.id, name: u.name, email: u.email, role: u.role, createdAt: u.createdAt
  })).value();
  return successResponse(res, { users, total: users.length }, 'Users fetched.');
};

const deleteUser = (req, res) => {
  const { id } = req.params;
  const user = db.get('users').find({ id }).value();
  if (!user) return errorResponse(res, 'User not found.', 404);
  if (id === req.user.id) return errorResponse(res, 'Cannot delete yourself.', 400);
  db.get('users').remove({ id }).write();
  return successResponse(res, null, 'User deleted.');
};

module.exports = { register, login, getProfile, getAllUsers, deleteUser };
