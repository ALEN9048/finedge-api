const userService = require('../services/userService');
const catchAsync = require('../utils/catchAsync');

const register = catchAsync(async (req, res) => {
  const { name, email, password, preferences } = req.body;
  const result = await userService.registerUser({ name, email, password, preferences });
  res.status(201).json({ success: true, data: result });
});

const login = catchAsync(async (req, res) => {
  const { email, password } = req.body;
  const result = await userService.loginUser({ email, password });
  res.status(200).json({ success: true, data: result });
});

const getMe = catchAsync(async (req, res) => {
  const user = await userService.getUserById(req.user.sub);
  res.status(200).json({ success: true, data: user });
});

const listUsers = catchAsync(async (req, res) => {
  const users = await userService.listUsers();
  res.status(200).json({ success: true, data: users });
});

module.exports = { register, login, getMe, listUsers };
